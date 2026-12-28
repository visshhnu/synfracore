# Check citations before an answer is shown: every [KB-xxx] in the answer
# must be one of the chunks that were actually retrieved for this question,
# and every sentence that states a policy must carry a citation.
import re

retrieved = {"KB-001", "KB-019"}
answers = {
    "good": "Annual plans get a full refund within 14 days [KB-001]. After that you get a pro-rata credit [KB-001].",
    "made-up id": "Annual plans get a full refund within 14 days [KB-031].",
    "uncited claim": "Annual plans get a full refund within 14 days [KB-001]. Monthly plans are refunded in full.",
}
for name, text in answers.items():
    cited = set(re.findall(r"\[(KB-\d{3})\]", text))
    unknown = sorted(cited - retrieved)
    sentences = [s for s in re.split(r"(?<=[.!?])\s+", text) if s]
    uncited = [s for s in sentences if not re.search(r"\[KB-\d{3}\]", s)]
    ok = not unknown and not uncited
    print(f"{name:<14} ok={ok} cited={sorted(cited)} not_retrieved={unknown} uncited={uncited}")
