from scapy.all import sniff
from scapy.layers.inet import IP, TCP

from flow_manager import FlowManager

manager = FlowManager()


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

    manager.print_flows()


sniff(prn=callback, store=False)