"""py08: container images that are not pinned (no tag, :latest, or no digest when one is required)."""
import json

# ==== YOUR SOLUTION ====
def split_image(image):
    """Return (repository, tag, digest). A ':' after the last '/' is a tag, not a registry port."""
    raise NotImplementedError("your code here")

def unpinned(pods_json, require_digest=False):
    """Return sorted unique images from containers and initContainers that are not pinned."""
    raise NotImplementedError("your code here")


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
