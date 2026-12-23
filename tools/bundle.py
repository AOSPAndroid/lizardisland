"""Folds the whole game into one HTML file: python tools/bundle.py  ->  dist/rabbit-hole-207.html"""
import pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text(encoding='utf8')
read = lambda p: (root / p).read_text(encoding='utf8')

html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>\n' + read(m[1]) + '</style>', html)
import sys
fr = 'fr' in sys.argv  # python tools/bundle.py fr: the French one
names = re.search(r"const FILES = '([^']+)'", html)[1].split(' ')
tags = ''.join('<script>\n' + read(('fr/' if fr and n[0] == '*' else 'js/') + n.lstrip('*') + '.js').replace('</script', '<\\/script') + '\n</script>\n' for n in names)
a, b = html.index('<script>\n// every file'), html.index('</script>', html.index('const FILES')) + 9
html = html[:a] + tags + '<script>RH.boot();</script>' + html[b:]
html = re.sub(r'<link rel="(?:manifest|icon|apple-touch-icon)"[^>]*>\n', '', html)
html = re.sub(r"<script>if \('serviceWorker'.*?</script>\n", '', html)

out = root / 'dist' / ('rabbit-hole-207-fr.html' if fr else 'rabbit-hole-207.html')
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding='utf8', newline='\n')
print(out, f'{out.stat().st_size / 1024:.0f} KB')
