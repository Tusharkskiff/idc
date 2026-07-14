from queue import Queue

from scapy.all import sniff
from scapy.layers.inet import IP, TCP

from app.flow_manager import FlowManager
from app.predictor import Predictor


# Queue shared with FastAPI
prediction_queue = Queue()

manager = FlowManager()
predictor = Predictor()


def callback(packet):

    if IP not in packet:
        return

    if TCP not in packet:
        return

    data = {

        "src_ip": packet[IP].src,
        "dst_ip": packet[IP].dst,

        "src_port": packet[TCP].sport,
        "dst_port": packet[TCP].dport,

        "protocol": packet[IP].proto,

        "length": len(packet),

        "flags": str(packet[TCP].flags),

        "window": packet[TCP].window
    }

    manager.update(data)

    completed = manager.get_completed_flows()

    for flow in completed:

        # Run all ML models
        detection = predictor.predict(flow)

        # Add flow information
        detection["flow"] = flow

        # Send to FastAPI dashboard
        prediction_queue.put(detection)

        print("=" * 80)
        print("LIVE PREDICTION")
        print("=" * 80)

        print(
            "Final Decision (XGBoost):",
            detection["label"]
        )

        print(
            "Confidence:",
            f"{detection['confidence'] * 100:.2f}%"
        )

        print()

        print("MODEL COMPARISON")
        print("-" * 80)

        for model_name, model_result in detection["models"].items():

            print(
                f"{model_name:15}"
                f" -> "
                f"{model_result['label']:15}"
                f" ({model_result['confidence'] * 100:.2f}%)"
            )

        print()

        print(
            "Destination Port :",
            flow.get("destination_port", "Unknown")
        )

        print("=" * 80)


def start_detector():

    print()
    print("=" * 80)
    print("Starting Live IDS Detector...")
    print("=" * 80)

    sniff(
        prn=callback,
        store=False
    )


if __name__ == "__main__":

    start_detector()