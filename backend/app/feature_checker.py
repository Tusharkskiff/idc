from model_loader import xgb_model
from feature_extractor import FeatureExtractor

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

    # Initial TCP window sizes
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

features = FeatureExtractor.extract(flow)

print("=" * 70)
print("FEATURES PROVIDED")
print("=" * 70)

for feature in features:
    print(feature)

print()
print("=" * 70)
print("FEATURES MISSING")
print("=" * 70)

count = 0

for feature in xgb_model.feature_names_in_:

    if feature not in features:
        count += 1
        print(feature)

print()
print("Missing =", count)