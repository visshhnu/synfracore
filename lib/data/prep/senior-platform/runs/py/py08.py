"""py08: container images that are not pinned (no tag, :latest, or no digest when one is required)."""
import json

# ==== SOLUTION ====
def split_image(image):
    """Return (repository, tag, digest). A ':' after the last '/' is a tag, not a registry port."""
    digest = None
    if "@" in image:
        image, digest = image.split("@", 1)
    last = image.rsplit("/", 1)[-1]
    if ":" in last:
        repo, tag = image.rsplit(":", 1)
    else:
        repo, tag = image, None
    return repo, tag, digest


def unpinned(pods_json, require_digest=False):
    """Return sorted unique images from containers and initContainers that are not pinned."""
    bad = set()
    for pod in json.loads(pods_json).get("items", []):
        spec = pod.get("spec", {})
        for c in spec.get("containers", []) + spec.get("initContainers", []):
            _repo, tag, digest = split_image(c["image"])
            if digest:
                continue
            if require_digest or tag in (None, "latest"):
                bad.add(c["image"])
    return sorted(bad)


# ==== TESTS ====
PODS = json.dumps({"items": [{"spec": {
    "initContainers": [{"image": "busybox"}],
    "containers": [
        {"image": "registry.example.com:5000/pay/api:1.4.2"},
        {"image": "registry.example.com:5000/pay/sidecar"},
        {"image": "nginx:latest"},
        {"image": "registry.example.com/pay/api@sha256:" + "a" * 64},
    ]}}]})


def test_registry_port_is_not_a_tag():
    assert split_image("registry.example.com:5000/pay/sidecar") == ("registry.example.com:5000/pay/sidecar", None, None)


def test_unpinned_includes_init_containers():
    assert unpinned(PODS) == ["busybox", "nginx:latest", "registry.example.com:5000/pay/sidecar"]


def test_require_digest_flags_tags_too():
    assert "registry.example.com:5000/pay/api:1.4.2" in unpinned(PODS, require_digest=True)
