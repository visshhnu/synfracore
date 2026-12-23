# Pull the pinned local model and read what you pulled: size, parameters,
# quantisation and the licence that ships inside the model.
OLLAMA=http://ollama:11434
curl -s "$OLLAMA/api/pull" -d '{"model": "granite4.2:3b", "stream": false}' | jq -r .status
curl -s "$OLLAMA/api/tags" | jq -r '.models[] | select(.name == "granite4.2:3b") | "\(.name)  \(.size / 1e9 * 10 | round / 10) GB  \(.details.parameter_size)  \(.details.quantization_level)"'
curl -s "$OLLAMA/api/show" -d '{"model": "granite4.2:3b"}' | jq -r '.license' | grep -m1 -i -o 'Apache License'
