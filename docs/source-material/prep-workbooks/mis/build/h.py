import html as _h
def esc(s): return _h.escape(s)
def code(s, lang='sql'):
    return f'<div class="code"><button class="copy" type="button">Copy</button><pre><code class="language-{lang}">{esc(s)}</code></pre></div>'
def note(s, kind='tip'):
    return f'<div class="note {kind}">{s}</div>'
def qa(level, q, a):
    return dict(level=level, q=q, a=a)
