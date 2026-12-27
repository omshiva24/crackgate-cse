#!/usr/bin/env python3
"""Turns the paper Excel files into encrypted sheet data the website can show.

    BANK_KEY=<base64 32 bytes> python3 -I tools/encrypt_sheets.py <folder with the .xlsx files> <data dir>

Every sheet of every workbook is kept as it is: cell values (formula results as saved by Excel),
column widths, row heights, merged cells, fonts, fills, borders, alignment, frozen panes and the
pictures with their positions. Writes (AES-256-GCM, 12-byte IV | 16-byte tag | ciphertext):
    <data dir>/sheets/<paper id>.enc     the sheets of one paper
    <data dir>/simg/<picture id>.bin     the pictures, exactly as stored in the Excel file
The Excel files themselves are never copied into the project.
"""
import base64, glob, json, os, re, shutil, sys
import openpyxl
from openpyxl.utils import get_column_letter
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

src, out = sys.argv[1:3] if len(sys.argv) == 3 else (None, None)
key = base64.b64decode(os.environ.get('BANK_KEY', ''))
if not src or len(key) != 32:
    sys.exit(__doc__)
EMU = 9525  # EMU per pixel

def enc(b):
    iv = os.urandom(12); ct = AESGCM(key).encrypt(iv, b, None)
    return iv + ct[-16:] + ct[:-16]

def col_px(w): return round(w * 7 + 5)
def row_px(h): return round(h * 4 / 3)
def rgb(c):
    v = getattr(c, 'rgb', None) if c is not None else None
    return '#' + v[-6:] if isinstance(v, str) and len(v) >= 6 else None
BW = {'thin': 1, 'hair': 1, 'dotted': 1, 'dashed': 1, 'medium': 2, 'mediumDashed': 2, 'double': 3, 'thick': 3}
def side(s):
    return [BW.get(s.style, 1), rgb(s.color) or '#000000', 'double' if s.style == 'double' else 'dashed' if 'ash' in s.style else 'dotted' if s.style in ('dotted', 'hair') else 'solid'] if s is not None and s.style else None

def paper_id(name):
    m = re.search(r'GATE_CS_(\d{4})(?:_Set(\d))?', name)
    if not m: raise SystemExit(f'{name}: cannot tell which paper this is')
    return f'CS-{m[1]}' + (f'-S{m[2]}' if m[2] else '')

def sheet(ws, pid, si, pics):
    styles, sidx, cells, imgs = [], {}, [], []
    # how far to draw: used cells, defined column widths and pictures
    max_r, max_c = ws.max_row, ws.max_column
    anchors = []
    for n, im in enumerate(ws._images):
        a = im.anchor; f = a._from
        if type(a).__name__ == 'TwoCellAnchor':
            t = a.to; anchors.append((n, im, f, t, None))
        else:
            anchors.append((n, im, f, None, (a.ext.width / EMU, a.ext.height / EMU)))
        max_c = max(max_c, f.col + 1); max_r = max(max_r, f.row + 1)
    for k, d in ws.column_dimensions.items():
        if d.width and d.min: max_c = max(max_c, d.max or d.min)
    dw = ws.sheet_format.defaultColWidth or 8.43
    dh = ws.sheet_format.defaultRowHeight or 15
    cols, rows = [], []
    for c in range(1, max_c + 1):
        d = ws.column_dimensions.get(get_column_letter(c))
        cols.append(0 if d is not None and d.hidden else col_px(d.width if d is not None and d.width else dw))
    for r in range(1, max_r + 1):
        d = ws.row_dimensions.get(r)
        rows.append(0 if d is not None and d.hidden else row_px(d.height if d is not None and d.height else dh))
    # pictures that reach past the drawn area make the area bigger
    X = lambda c: sum(cols[:c]); Y = lambda r: sum(rows[:r])
    for n, im, f, t, ext in anchors:
        x, y = f.colOff / EMU, f.rowOff / EMU
        if t is not None:
            w = X(t.col) + t.colOff / EMU - X(f.col) - x; h = Y(t.row) + t.rowOff / EMU - Y(f.row) - y
        else:
            w, h = ext
        iid = f'{pid}-{si}-{n}'
        pics[iid] = im._data()
        imgs.append({'id': iid, 'r': f.row + 1, 'c': f.col + 1, 'x': round(x), 'y': round(y), 'w': round(w), 'h': round(h)})
    for row in ws.iter_rows(min_row=1, max_row=max_r, max_col=max_c):
        for c in row:
            v = c.value
            if v is None and not c.has_style: continue
            if isinstance(v, float) and v.is_integer(): v = int(v)
            if v is not None and not isinstance(v, (str, int, float)): v = str(v)
            s = None
            if c.has_style:
                fo, al, bd = c.font, c.alignment, c.border
                st = {'f': fo.name, 'z': fo.sz, 'b': 1 if fo.b else 0, 'i': 1 if fo.i else 0, 'u': 1 if fo.u else 0, 'k': rgb(fo.color),
                      'bg': rgb(c.fill.fgColor) if c.fill.fill_type == 'solid' else None,
                      'h': al.horizontal, 'v': al.vertical, 'w': 1 if al.wrap_text else 0,
                      'L': side(bd.left), 'R': side(bd.right), 'T': side(bd.top), 'B': side(bd.bottom)}
                st = {k: x for k, x in st.items() if x not in (None, 0)}
                kk = json.dumps(st, sort_keys=True)
                if kk not in sidx: sidx[kk] = len(styles); styles.append(st)
                s = sidx[kk]
            if v is None and s is None: continue
            cells.append([c.row, c.column, v, s])
    fr = fc = 0
    if ws.freeze_panes:
        m = re.match(r'([A-Z]+)(\d+)', ws.freeze_panes)
        fc = openpyxl.utils.column_index_from_string(m[1]) - 1; fr = int(m[2]) - 1
    merges = [[m.min_row, m.min_col, m.max_row, m.max_col] for m in ws.merged_cells.ranges]
    return {'name': ws.title, 'cols': cols, 'rows': rows, 'fr': fr, 'fc': fc, 'grid': 1 if ws.sheet_view.showGridLines is not False else 0,
            'merges': merges, 'styles': styles, 'cells': cells, 'imgs': imgs}

os.makedirs(os.path.join(out, 'sheets'), exist_ok=True)
shutil.rmtree(os.path.join(out, 'simg'), ignore_errors=True); os.makedirs(os.path.join(out, 'simg'))
for path in sorted(glob.glob(os.path.join(src, '*.xlsx'))):
    name = re.sub(r'^[0-9a-f]{8}-', '', os.path.basename(path))
    pid = paper_id(name)
    wb = openpyxl.load_workbook(path, data_only=True)
    pics = {}
    book = {'file': name, 'sheets': [sheet(ws, pid, i, pics) for i, ws in enumerate(wb.worksheets)]}
    open(os.path.join(out, 'sheets', f'{pid}.enc'), 'wb').write(enc(json.dumps(book, ensure_ascii=False, separators=(',', ':')).encode()))
    for iid, b in pics.items():
        open(os.path.join(out, 'simg', f'{iid}.bin'), 'wb').write(enc(b))
    print(pid, name, [(s['name'], len(s['rows']), 'rows', len(s['cols']), 'cols', len(s['cells']), 'cells', len(s['imgs']), 'pictures') for s in book['sheets']])
