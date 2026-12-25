# Read a pcap with the standard library: time, addresses, ports, and what the payload says.
import struct
from datetime import datetime, timezone
data = open("beacon.pcap", "rb").read()
off = 24
while off < len(data):
    ts, _, caplen, _ = struct.unpack("<IIII", data[off:off + 16]); off += 16
    pkt = data[off:off + caplen]; off += caplen
    ip = pkt[14:34]; proto = ip[9]
    src, dst = ".".join(map(str, ip[12:16])), ".".join(map(str, ip[16:20]))
    l4 = pkt[34:]
    sport, dport = struct.unpack(">HH", l4[:4])
    when = datetime.fromtimestamp(ts, timezone.utc).strftime("%H:%M:%SZ")
    if proto == 17:
        q, i = [], 8 + 12
        while l4[i]:
            q.append(l4[i + 1:i + 1 + l4[i]].decode()); i += 1 + l4[i]
        print(f"{when} UDP {src}:{sport} -> {dst}:{dport}  DNS query {'.'.join(q)}")
    else:
        flags = l4[13]; payload = l4[20:]
        if flags == 0x02:
            print(f"{when} TCP {src}:{sport} -> {dst}:{dport}  SYN")
        else:
            lines = payload.decode(errors="replace").split("\r\n")
            host = next((l[6:] for l in lines if l.startswith("Host: ")), "")
            ua = next((l[12:] for l in lines if l.startswith("User-Agent: ")), "")
            print(f"{when} TCP {src}:{sport} -> {dst}:{dport}  {lines[0]}  Host={host}  UA={ua}")
