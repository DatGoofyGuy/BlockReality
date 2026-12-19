import os
d = os.path.dirname(os.path.abspath(__file__))
r = lambda f: open(os.path.join(d, f), encoding='utf-8').read()
h = r('index.html').replace('<link rel="stylesheet" href="styles.css">', '<style>\n' + r('styles.css') + '</style>')
for f in ('engine.js', 'editor.js', 'sounds.js', 'tutorials.js'):
    js = r(f)
    assert '</script' not in js
    h = h.replace('<script src="%s"></script>' % f, '<script>\n' + js + '\n</script>')
os.makedirs(os.path.join(d, 'dist'), exist_ok=True)
open(os.path.join(d, 'dist', 'blockvr-single.html'), 'w', encoding='utf-8').write(h)
print('built dist/blockvr-single.html', len(h), 'bytes')
