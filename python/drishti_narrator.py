"""
Drishti — Hands-Free Python Companion for Blind & Low-Vision Surroundings Narration
Control the entire app purely by voice (no buttons needed!) in English (en),
Hindi (hi), Kannada (kn), and Tamil (ta), with Online Gemini Vision and an
Offline-First local fallback (YOLOv8 / OpenCV brightness + pyttsx3 offline TTS).

Usage:
  export GEMINI_API_KEY="your_api_key"
  python drishti_narrator.py --lang en          # en | hi | kn | ta
  python drishti_narrator.py --lang kn --offline
"""

from __future__ import annotations

import argparse
import json
import os
import queue
import socket
import threading
import time
from typing import Any

import cv2
import numpy as np
import pyttsx3

LANGUAGES: dict[str, dict[str, str]] = {
    "en": {
        "name": "English",
        "bcp47": "en-IN",
        "announce": "Hands-free voice control is active in English. Just say describe, safety, read text, offline, Hindi, Kannada, Tamil, or ask any question.",
        "offline_prefix": "Offline scan detects",
        "clear": "No prominent objects detected ahead.",
    },
    "hi": {
        "name": "Hindi (Devanagari script)",
        "bcp47": "hi-IN",
        "announce": "हिन्दी में हैंड्स-फ़्री वॉयस कंट्रोल चालू है। बस बोलें: सामने क्या है, सुरक्षा, पढ़ो, ऑफ़लाइन, या कोई भी सवाल पूछें।",
        "offline_prefix": "ऑफ़लाइन पहचान में मिला",
        "clear": "सामने कोई बड़ी वस्तु नहीं दिख रही है।",
    },
    "kn": {
        "name": "Kannada (Kannada script)",
        "bcp47": "kn-IN",
        "announce": "ಕನ್ನಡದಲ್ಲಿ ಹ್ಯಾಂಡ್ಸ್-ಫ್ರೀ ಧ್ವನಿ ನಿಯಂತ್ರಣ ಸಕ್ರಿಯವಾಗಿದೆ. ಮುಂದೆ ಏನಿದೆ, ಸುರಕ್ಷತೆ, ಪಠ್ಯ ಓದು ಅಥವಾ ಆಫ್‌ಲೈನ್ ಎಂದು ಹೇಳಿ.",
        "offline_prefix": "ಆಫ್‌ಲೈನ್ ಸ್ಕ್ಯಾನ್‌ನಲ್ಲಿ ಕಂಡುಬಂದದ್ದು",
        "clear": "ಮುಂದೆ ಯಾವುದೇ ದೊಡ್ಡ ವಸ್ತು ಕಾಣಿಸುತ್ತಿಲ್ಲ.",
    },
    "ta": {
        "name": "Tamil (Tamil script)",
        "bcp47": "ta-IN",
        "announce": "தமிழில் கைகளற்ற குரல் கட்டுப்பாடு செயல்பாட்டில் உள்ளது. விவரி, பாதுகாப்பு, எழுத்தைப் படி அல்லது ஆஃப்லைன் என்று சொல்லுங்கள்.",
        "offline_prefix": "ஆஃப்லைன் ஆய்வில் கண்டறியப்பட்டவை",
        "clear": "முன்னால் பெரிய பொருட்கள் எதுவும் இல்லை.",
    },
}

SPEAKING_LOCK = threading.Lock()
IS_SPEAKING = threading.Event()


def has_internet(timeout: float = 2.0) -> bool:
    try:
        socket.create_connection(("8.8.8.8", 53), timeout=timeout).close()
        return True
    except OSError:
        return False


def speak_offline(text: str, rate: int = 165) -> None:
    """Speaks narration aloud locally using pyttsx3 (works completely offline)."""
    with SPEAKING_LOCK:
        IS_SPEAKING.set()
        try:
            engine = pyttsx3.init()
            engine.setProperty("rate", rate)
            engine.say(text)
            engine.runAndWait()
        finally:
            IS_SPEAKING.clear()


def describe_online_gemini(
    frame_bgr: np.ndarray, lang_code: str, mode: str = "everything", question: str = ""
) -> str:
    """Uses the official google-genai Python SDK with gemini-4-hydrogen."""
    from google import genai
    from google.genai import types

    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY environment variable is not set.")

    ok, encoded = cv2.imencode(".jpg", frame_bgr, [int(cv2.IMWRITE_JPEG_QUALITY), 85])
    if not ok:
        raise RuntimeError("Failed to encode camera frame.")

    lang_name = LANGUAGES[lang_code]["name"]
    client = genai.Client(api_key=api_key)

    if mode == "ask" and question:
        task = f'Answer this spoken question directly and warmly: "{question}".'
    elif mode == "safety":
        task = "Focus urgently on obstacles, vehicles, steps, traffic lights, and whether the walking path is clear."
    elif mode == "text":
        task = "Read all visible signs, menus, labels, and text clearly aloud."
    else:
        task = (
            "Describe everything around the user in 3 to 5 clear spoken sentences: "
            "lead with any safety hazard, then describe people, objects with clock-face directions "
            "(9 o'clock left, 12 o'clock ahead, 3 o'clock right), colors, lighting, and visible text."
        )

    prompt = (
        f"You are Drishti, an ultra-fast hands-free sighted guide for a blind person. "
        f"Speak directly in second person in 1 to 2 crisp sentences. {task} Respond strictly in {lang_name}."
    )

    for model_name, level in (("gemini-3.1-flash-lite", "MINIMAL"), ("gemini-4-hydrogen", "LOW")):
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=[
                    types.Part.from_bytes(data=encoded.tobytes(), mime_type="image/jpeg"),
                    prompt,
                ],
                config=types.GenerateContentConfig(
                    thinking_config=types.ThinkingConfig(thinking_level=level)
                ),
            )
            if response.text and response.text.strip():
                return response.text.strip()
        except Exception:
            continue
    return ""


def describe_offline_local(frame_bgr: np.ndarray, lang_code: str) -> str:
    """Offline-first fallback using local YOLOv8n (if installed) + ambient brightness."""
    gray = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2GRAY)
    avg_lum = float(np.mean(gray))
    light_desc = (
        "Dark lighting"
        if avg_lum < 45
        else "Dim lighting"
        if avg_lum < 100
        else "Well-lit surroundings"
    )

    detected_phrases: list[str] = []
    try:
        from ultralytics import YOLO

        model = YOLO("yolov8n.pt")
        results: Any = model(frame_bgr, verbose=False)[0]
        img_w = frame_bgr.shape[1] or 1
        for box in results.boxes[:5]:
            cls_id = int(box.cls[0])
            label = results.names[cls_id]
            x1, _, x2, _ = box.xyxy[0].tolist()
            cx = ((x1 + x2) / 2.0) / img_w
            direction = "left" if cx < 0.35 else "right" if cx > 0.65 else "straight ahead"
            detected_phrases.append(f"{label} {direction}")
    except ImportError:
        pass

    meta = LANGUAGES[lang_code]
    if not detected_phrases:
        return f"{light_desc}. {meta['clear']}"
    return f"{light_desc}. {meta['offline_prefix']}: {', '.join(detected_phrases)}."


def start_voice_listener(
    cmd_queue: "queue.Queue[str]",
    lang_getter: Any,
    stop_event: threading.Event,
) -> None:
    """Background hands-free microphone listener (pauses automatically while speaking)."""
    try:
        import speech_recognition as sr
    except ImportError:
        print("Tip: Install SpeechRecognition and PyAudio for hands-free voice commands.")
        return

    recognizer = sr.Recognizer()
    mic = sr.Microphone()
    with mic as source:
        recognizer.adjust_for_ambient_noise(source, duration=0.8)

    while not stop_event.is_set():
        if IS_SPEAKING.is_set():
            time.sleep(0.15)
            continue
        try:
            with mic as source:
                audio = recognizer.listen(source, timeout=3, phrase_time_limit=6)
            if IS_SPEAKING.is_set():
                continue
            bcp47 = LANGUAGES[lang_getter()]["bcp47"]
            transcript = recognizer.recognize_google(audio, language=bcp47)
            if transcript and transcript.strip():
                cmd_queue.put(transcript.strip())
        except Exception:
            continue


def main() -> None:
    parser = argparse.ArgumentParser(description="Drishti Hands-Free Python Narrator")
    parser.add_argument("--lang", choices=["en", "hi", "kn", "ta"], default="en")
    parser.add_argument("--offline", action="store_true", help="Force offline-first mode")
    parser.add_argument("--auto", type=float, default=0.0, help="Auto-narrate interval in seconds")
    args = parser.parse_args()

    state = {"lang": args.lang, "offline": args.offline, "last_text": ""}
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        raise SystemExit("Could not open webcam.")

    cmd_queue: "queue.Queue[str]" = queue.Queue()
    stop_event = threading.Event()
    listener_thread = threading.Thread(
        target=start_voice_listener,
        args=(cmd_queue, lambda: state["lang"], stop_event),
        daemon=True,
    )
    listener_thread.start()

    print(f"Drishti Hands-Free Python ready ({LANGUAGES[state['lang']]['name']}). Speak anytime!")
    speak_offline(LANGUAGES[state["lang"]]["announce"])

    last_auto = 0.0

    try:
        while True:
            ret, frame = cap.read()
            if not ret:
                break

            cv2.imshow("Drishti — Hands-Free AI Vision Companion (Python)", frame)
            key = cv2.waitKey(30) & 0xFF
            if key in (ord("q"), ord("Q")):
                break

            trigger_mode: str | None = None
            question = ""

            if not cmd_queue.empty():
                heard = cmd_queue.get()
                low = heard.lower()
                print(f"[Voice Heard] {heard}")
                if any(w in low for w in ("hindi", "हिन्दी", "हिंदी")):
                    state["lang"] = "hi"
                    speak_offline(LANGUAGES["hi"]["announce"])
                elif any(w in low for w in ("kannada", "ಕನ್ನಡ")):
                    state["lang"] = "kn"
                    speak_offline(LANGUAGES["kn"]["announce"])
                elif any(w in low for w in ("tamil", "தமிழ்")):
                    state["lang"] = "ta"
                    speak_offline(LANGUAGES["ta"]["announce"])
                elif any(w in low for w in ("english", "अंग्रेज़ी")):
                    state["lang"] = "en"
                    speak_offline(LANGUAGES["en"]["announce"])
                elif any(w in low for w in ("offline", "ऑफ़लाइन", "ಆಫ್‌ಲೈನ್", "ஆஃப்லைன்")):
                    state["offline"] = True
                    speak_offline("Offline mode enabled.")
                elif any(w in low for w in ("online", "cloud")):
                    state["offline"] = False
                    speak_offline("Online cloud mode enabled.")
                elif any(w in low for w in ("repeat", "दोहरा", "ಮತ್ತೆ", "மீண்டும்")):
                    if state["last_text"]:
                        speak_offline(state["last_text"])
                elif any(w in low for w in ("safety", "obstacle", "सुरक्षा", "ಸುರಕ್ಷತೆ", "பாதுகாப்பு")):
                    trigger_mode = "safety"
                elif any(w in low for w in ("read", "पढ़ो", "ಓದು", "படி")):
                    trigger_mode = "text"
                elif any(w in low for w in ("describe", "surroundings", "सामने", "ಮುಂದೆ", "விவரி")):
                    trigger_mode = "everything"
                elif any(w in low for w in ("quit", "exit", "goodbye")):
                    break
                else:
                    trigger_mode = "ask"
                    question = heard

            elif key == ord(" ") or (args.auto > 0 and (time.time() - last_auto) >= args.auto):
                trigger_mode = "everything"
                last_auto = time.time()

            if trigger_mode:
                use_offline = state["offline"] or not has_internet()
                try:
                    text = (
                        describe_offline_local(frame, state["lang"])
                        if use_offline
                        else describe_online_gemini(frame, state["lang"], trigger_mode, question)
                    )
                except Exception as exc:
                    print(f"Cloud error ({exc}), switching to offline...")
                    text = describe_offline_local(frame, state["lang"])
                state["last_text"] = text
                print(json.dumps({"lang": state["lang"], "offline": use_offline, "narration": text}, ensure_ascii=False))
                speak_offline(text)
    finally:
        stop_event.set()
        cap.release()
        cv2.destroyAllWindows()


if __name__ == "__main__":
    main()
