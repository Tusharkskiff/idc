from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import time

app = FastAPI(title="IDS Test")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.websocket("/ws/stream")
async def websocket_stream(ws: WebSocket):

    await ws.accept()

    print("\n====================================")
    print("Dashboard Connected")
    print("====================================\n")

    counter = 0

    while True:

        counter += 1

        payload = {
            "event": "detection",
            "payload": {
                "id": str(counter),
                "pred_label": "BENIGN",
                "score": 0.9999,
                "severity": "low",
                "models": {
                    "Random Forest": {
                        "label": "BENIGN",
                        "confidence": 0.86
                    },
                    "LightGBM": {
                        "label": "BENIGN",
                        "confidence": 1.00
                    },
                    "XGBoost": {
                        "label": "BENIGN",
                        "confidence": 0.9999
                    }
                },
                "features": {
                    "src_ip": "192.168.1.100",
                    "dst_ip": "8.8.8.8"
                },
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
            }
        }

        print(f"Sending Message {counter}")

        await ws.send_json(payload)

        await asyncio.sleep(1)