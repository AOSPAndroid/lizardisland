"""Folds the whole game into one HTML file: python tools/bundle.py  ->  dist/rabbit-hole-207.html"""
import pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text(encoding='utf8')
read = lambda p: (root / p).read_text(encoding='utf8')

html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>\n' + read(m[1]) + '</style>', html)
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + read(m[1]).replace('</script', '<\\/script') + '\n</script>', html)
html = re.sub(r'<link rel="(?:manifest|icon|apple-touch-icon)"[^>]*>\n', '', html)
html = re.sub(r"<script>if \('serviceWorker'.*?</script>\n", '', html)

out = root / 'dist' / 'rabbit-hole-207.html'
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding='utf8', newline='\n')
print(out, f'{out.stat().st_size / 1024:.0f} KB')
