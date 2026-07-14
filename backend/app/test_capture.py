from scapy.all import sniff
from scapy.layers.inet import IP, TCP, UDP

def packet_callback(packet):
    print("=" * 80)

    if IP in packet:
        print("Source IP      :", packet[IP].src)
        print("Destination IP :", packet[IP].dst)
        print("Protocol       :", packet[IP].proto)
        print("Packet Length  :", len(packet))

    if TCP in packet:
        print("Source Port    :", packet[TCP].sport)
        print("Destination Port:", packet[TCP].dport)
        print("Flags          :", packet[TCP].flags)
        print("Window         :", packet[TCP].window)

    if UDP in packet:
        print("Source Port    :", packet[UDP].sport)
        print("Destination Port:", packet[UDP].dport)

    print()

sniff(prn=packet_callback, count=10)