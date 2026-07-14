import time


class FlowManager:

    def __init__(self):
        self.flows = {}

    def get_flow_key(self, packet):

        endpoint1 = (
            packet["src_ip"],
            packet["src_port"]
        )

        endpoint2 = (
            packet["dst_ip"],
            packet["dst_port"]
        )

        if endpoint1 < endpoint2:
            return (
                endpoint1,
                endpoint2,
                packet["protocol"]
            )

        return (
            endpoint2,
            endpoint1,
            packet["protocol"]
        )

    def update(self, packet):

        key = self.get_flow_key(packet)

        now = time.time()

        if key not in self.flows:

            self.flows[key] = {

                # Client that initiated the flow
                "initiator": (
                    packet["src_ip"],
                    packet["src_port"]
                ),

                "destination_port": packet["dst_port"],

                "start_time": now,
                "last_seen": now,

                "timestamps": [now],

                "forward_packets": 0,
                "backward_packets": 0,

                "forward_bytes": 0,
                "backward_bytes": 0,

                # Packet lengths
                "packet_lengths": [],
                "forward_lengths": [],
                "backward_lengths": [],

                # TCP window sizes
                "forward_windows": [],
                "backward_windows": [],

                # TCP Flags
                "syn": 0,
                "ack": 0,
                "fin": 0,
                "rst": 0,
                "psh": 0,
                "urg": 0
            }

        flow = self.flows[key]

        flow["last_seen"] = now
        flow["timestamps"].append(now)

        is_forward = (
            packet["src_ip"],
            packet["src_port"]
        ) == flow["initiator"]

        if is_forward:

            flow["forward_packets"] += 1
            flow["forward_bytes"] += packet["length"]

            flow["forward_lengths"].append(packet["length"])

            if "window" in packet:
                flow["forward_windows"].append(packet["window"])

        else:

            flow["backward_packets"] += 1
            flow["backward_bytes"] += packet["length"]

            flow["backward_lengths"].append(packet["length"])

            if "window" in packet:
                flow["backward_windows"].append(packet["window"])

        flow["packet_lengths"].append(packet["length"])

        flags = packet["flags"]

        if "S" in flags:
            flow["syn"] += 1

        if "A" in flags:
            flow["ack"] += 1

        if "F" in flags:
            flow["fin"] += 1

        if "R" in flags:
            flow["rst"] += 1

        if "P" in flags:
            flow["psh"] += 1

        if "U" in flags:
            flow["urg"] += 1

    def get_completed_flows(self, timeout=5):

        now = time.time()

        completed = []

        remove = []

        for key, flow in self.flows.items():

            if now - flow["last_seen"] >= timeout:

                completed.append(flow)

                remove.append(key)

        for key in remove:

            del self.flows[key]

        return completed

    def print_flows(self):

        print("\n" + "=" * 90)

        print(f"ACTIVE FLOWS : {len(self.flows)}")

        for key, flow in self.flows.items():

            duration = flow["last_seen"] - flow["start_time"]

            print("\nFLOW :", key)

            print(f"Duration           : {duration:.3f} sec")
            print(f"Destination Port   : {flow['destination_port']}")

            print(f"Forward Packets    : {flow['forward_packets']}")
            print(f"Backward Packets   : {flow['backward_packets']}")

            print(f"Forward Bytes      : {flow['forward_bytes']}")
            print(f"Backward Bytes     : {flow['backward_bytes']}")

            print(f"Forward Lengths    : {flow['forward_lengths']}")
            print(f"Backward Lengths   : {flow['backward_lengths']}")

            print(
                f"SYN : {flow['syn']}  "
                f"ACK : {flow['ack']}  "
                f"FIN : {flow['fin']}  "
                f"RST : {flow['rst']}  "
                f"PSH : {flow['psh']}  "
                f"URG : {flow['urg']}"
            )