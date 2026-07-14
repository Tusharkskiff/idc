from feature_extractor import FeatureExtractor

flow = {

    "start_time": 0,
    "last_seen": 2,

    "forward_packets": 8,
    "backward_packets": 5,

    "forward_bytes": 6400,
    "backward_bytes": 3900,

    "packet_lengths": [
        100,
        120,
        130,
        140,
        150,
        180
    ],

    "syn": 1,
    "ack": 13,
    "fin": 0,
    "rst": 0,
    "psh": 7,
    "urg": 0
}

features = FeatureExtractor.extract(flow)

for k, v in features.items():
    print(f"{k:30} {v}")