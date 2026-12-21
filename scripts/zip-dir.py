"""Reproducible zip of a directory: sorted entries, fixed timestamps and permissions.
Usage: python scripts/zip-dir.py <source dir> <output zip>
Same input files give the same bytes, so a rebuilt download can be compared by SHA-256."""
import os, sys, zipfile

src, out = os.path.abspath(sys.argv[1]), sys.argv[2]
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for base, dirs, files in os.walk(src):
        dirs.sort()
        for name in sorted(files):
            path = os.path.join(base, name)
            info = zipfile.ZipInfo(os.path.relpath(path, src).replace(os.sep, '/'), (1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            with open(path, 'rb') as f:
                z.writestr(info, f.read(), compresslevel=9)
