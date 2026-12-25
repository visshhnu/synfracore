# Email headers: authentication results and the addresses that matter, per message.
import re
from email.parser import HeaderParser
for n, block in enumerate(open("email_headers.txt", encoding="utf-8").read().strip().split("\n\n"), 1):
    h = HeaderParser().parsestr(block)
    ar = h["Authentication-Results"]
    res = dict(re.findall(r"\b(spf|dkim|dmarc)=(\w+)", ar))
    dom = lambda a: a.split("@")[-1].strip("<> ") if a else "-"
    print(f"Message {n}: {h['Subject']}")
    print(f"  From domain {dom(h['From'])}, Return-Path domain {dom(h['Return-Path'])}, Reply-To {dom(h['Reply-To'])}")
    print(f"  SPF {res.get('spf')}, DKIM {res.get('dkim')}, DMARC {res.get('dmarc')}; relay {re.search(r'\[([\d.]+)\]', h['Received']).group(1)}")
