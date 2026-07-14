from predictor import Predictor

flow = {

    "destination_port": 443,

    "start_time": 0,
    "last_seen": 2,

    "forward_packets": 8,
    "backward_packets": 5,

    "forward_bytes": 6400,
    "backward_bytes": 3900,

    # All packet lengths
    "packet_lengths": [
        100,
        120,
        130,
        140,
        150,
        180
    ],

    # Forward packet lengths
    "forward_lengths": [
        100,
        120,
        130,
        140
    ],

    # Backward packet lengths
    "backward_lengths": [
        150,
        180
    ],

    # TCP Window Sizes
    "forward_windows": [
        65535
    ],

    "backward_windows": [
        64240
    ],

    # TCP Flags
    "syn": 1,
    "ack": 13,
    "fin": 0,
    "rst": 0,
    "psh": 7,
    "urg": 0
}

predictor = Predictor()

result = predictor.predict(flow)

print("\nPrediction")
print("-" * 40)
print("Label      :", result["label"])
print("Confidence :", round(result["confidence"] * 100, 2), "%")

print("\nFeatures Used")
print("-" * 40)

for k, v in result["features"].items():
    print(f"{k:30}: {v}")