import numpy as np


class FeatureExtractor:

    @staticmethod
    def stats(values):

        if len(values) == 0:
            return 0, 0, 0, 0

        return (
            max(values),
            min(values),
            np.mean(values),
            np.std(values)
        )

    @staticmethod
    def extract(flow):

        duration = flow["last_seen"] - flow["start_time"]

        if duration <= 0:
            duration = 0.000001

        lengths = flow["packet_lengths"]

        total_packets = (
            flow["forward_packets"] +
            flow["backward_packets"]
        )

        total_bytes = (
            flow["forward_bytes"] +
            flow["backward_bytes"]
        )

        fwd_max, fwd_min, fwd_mean, fwd_std = FeatureExtractor.stats(
            flow["forward_lengths"]
        )

        bwd_max, bwd_min, bwd_mean, bwd_std = FeatureExtractor.stats(
            flow["backward_lengths"]
        )

        features = {

            # ------------------------
            # Basic Flow Features
            # ------------------------

            "Destination Port": flow["destination_port"],

            "Flow Duration": duration,

            "Total Fwd Packets":
                flow["forward_packets"],

            "Total Backward Packets":
                flow["backward_packets"],

            "Total Length of Fwd Packets":
                flow["forward_bytes"],

            "Total Length of Bwd Packets":
                flow["backward_bytes"],

            "Flow Bytes/s":
                total_bytes / duration,

            "Flow Packets/s":
                total_packets / duration,

            # ------------------------
            # Forward Packet Length
            # ------------------------

            "Fwd Packet Length Max": fwd_max,
            "Fwd Packet Length Min": fwd_min,
            "Fwd Packet Length Mean": fwd_mean,
            "Fwd Packet Length Std": fwd_std,

            # ------------------------
            # Backward Packet Length
            # ------------------------

            "Bwd Packet Length Max": bwd_max,
            "Bwd Packet Length Min": bwd_min,
            "Bwd Packet Length Mean": bwd_mean,
            "Bwd Packet Length Std": bwd_std,

            # ------------------------
            # Overall Packet Length
            # ------------------------

            "Min Packet Length":
                min(lengths) if lengths else 0,

            "Max Packet Length":
                max(lengths) if lengths else 0,

            "Packet Length Mean":
                np.mean(lengths) if lengths else 0,

            "Packet Length Std":
                np.std(lengths) if lengths else 0,

            "Packet Length Variance":
                np.var(lengths) if lengths else 0,

            "Average Packet Size":
                np.mean(lengths) if lengths else 0,

            # ------------------------
            # Rates
            # ------------------------

            "Fwd Packets/s":
                flow["forward_packets"] / duration,

            "Bwd Packets/s":
                flow["backward_packets"] / duration,

            # ------------------------
            # Subflow Features
            # ------------------------

            "Subflow Fwd Packets":
                flow["forward_packets"],

            "Subflow Bwd Packets":
                flow["backward_packets"],

            "Subflow Fwd Bytes":
                flow["forward_bytes"],

            "Subflow Bwd Bytes":
                flow["backward_bytes"],

            # ------------------------
            # TCP Window
            # ------------------------

            "Init_Win_bytes_forward":
                flow["forward_windows"][0]
                if flow["forward_windows"] else 0,

            "Init_Win_bytes_backward":
                flow["backward_windows"][0]
                if flow["backward_windows"] else 0,

            # ------------------------
            # TCP Flags
            # ------------------------

            "SYN Flag Count":
                flow["syn"],

            "ACK Flag Count":
                flow["ack"],

            "RST Flag Count":
                flow["rst"],

            "PSH Flag Count":
                flow["psh"],

            "FIN Flag Count":
                flow["fin"],

            "URG Flag Count":
                flow["urg"]
        }

        return features