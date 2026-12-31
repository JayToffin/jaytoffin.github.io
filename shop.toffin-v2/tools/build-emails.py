# Generator template email shop.toffin-v2 (langkah 77; desain ulang langkah 97, 18 Des 2026).
# Menulis ulang email-*.html dari komponen bersama.
# Email-safe: tabel, gaya inline, lebar 600px, tanpa SVG (ikon = PNG di images/email/), font Nunito Sans + cadangan.
import os, re, html as H
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))   # folder shop.toffin-v2
# Jalankan: python3 tools/build-emails.py  (menimpa semua email/email-*.html)

F = "'Nunito Sans',-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"
INK, BODY, MUTED, LINE = '#1f2328', '#3d434c', '#6b7280', '#ebe8e2'
BG, SOFT, DARK = '#f4f1ec', '#f8f6f2', '#1f2328'           # latar halaman hangat, kotak lembut, kartu gelap
OR, ORD, ORS = '#f8941f', '#d97408', '#fff3e3'
GR, GRS, RD, RDS = '#16a34a', '#e9f8ef', '#dc2626', '#fff1f1'
THEME = os.environ.get('EMAIL_THEME', 'b')        # b = minimal profesional (dipilih Rendi 18 Des 2026, bawaan), a = hangat, c = header gelap
PREFIX = os.environ.get('EMAIL_PREFIX', '')       # awalan nama berkas, untuk membuat pratinjau opsi tanpa menimpa email-*.html
RAD, BOXBD, BTNR, CARDR = 16, '', '999px', 24      # radius kotak, garis kotak, radius tombol, radius kartu
if THEME == 'b':
    BG, SOFT, LINE = '#f5f6f8', '#ffffff', '#e6e8ec'
    RAD, BOXBD, BTNR, CARDR = 12, f'border:1px solid {LINE};', '10px', 14
elif THEME == 'c':
    BG = '#eceae6'
WA = 'https://wa.me/628119983378'
e = H.escape

# Title Case judul (PUEBI: kata tugas tetap kecil kecuali di awal); keputusan Rendi 2026-11-09, MIGRASI langkah 79
SMALL = {'dan', 'di', 'ke', 'dari', 'yang', 'untuk', 'atau', 'dengan', 'pada', 'oleh', 'bagi', 'tentang', 'sebagai',
         'atas', 'dalam', 'serta', 'agar', 'saat', 'sejak', 'per', 'hingga', 'tanpa', 'bila', 'jika', 'kepada', 'daripada', 'pun', 'a', 'an', 'the', 'of', 'for', 'to', 'in', 'on', 'and', 'or'}
KEEP = {'mm', 'kg', 'ml', 'gr', 'g', 'l', 'pcs', 'x', 'vs'}

def tc_word(w, first):
    if not w or not w[0].isalpha(): return w
    if any(ch.isdigit() for ch in w) or '.' in w.strip('.') or '@' in w: return w        # 58mm, toffin.id, email
    if w != w.lower(): return w                                                          # ID, TFN, iPhone, E-Commerce
    if w in KEEP: return w
    if not first and w in SMALL: return w
    return '-'.join(p[:1].upper() + p[1:] for p in w.split('-')) if '-' in w else w[:1].upper() + w[1:]

def tc(text, first=True):
    out, f = [], first
    for tok in re.split(r'(\s+|/|\(|\)|&amp;|:|\.\s)', text):
        if tok is None or tok == '': continue
        if re.fullmatch(r'\s+|/|\(|\)|&amp;|:|\.\s', tok):
            out.append(tok)
            if tok in (':', '. ', '(') or tok.startswith('.'): f = True
            continue
        m = re.match(r'^([^\wÀ-ÿ]*)(.*?)([^\wÀ-ÿ]*)$', tok)
        pre, core, post = m.groups()
        out.append(pre + tc_word(core, f) + post); f = False if core else f
    return ''.join(out)


def T(inner, w='100%', style=''):
    return f'<table role="presentation" width="{w}" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;{style}">{inner}</table>'

def circle(mark, size, bg, fg, fs):
    """lingkaran berisi angka/tanda (sel tabel, aman di semua klien email)"""
    return T(f'<tr><td align="center" width="{size}" height="{size}" style="width:{size}px;height:{size}px;border-radius:{size // 2}px;background:{bg};color:{fg};font-family:{F};font-size:{fs}px;font-weight:900;line-height:{size}px;text-align:center">{mark}</td></tr>', w=str(size), style='margin:0 auto')

# ---------- komponen ----------
TONE = {'o': (ORS, ORD), 'g': (GRS, GR), 'r': (RDS, RD)}

def hero(badge, eyebrow, title, lead='', tone='o'):
    """Bagian atas kartu. Dibungkus penanda supaya page() bisa menaruhnya di luar padding isi kartu.
    a: latar lembut sesuai status, ikon di lingkaran putih, label pil, judul di tengah.
    b: rata kiri tanpa ikon; label status pindah ke baris logo (lihat page()).
    c: latar gelap, judul putih, label pil berwarna penuh."""
    eyebrow, title = tc(eyebrow), tc(title)
    bg, col = TONE[tone]
    if THEME == 'b':
        rows = (f'<tr><td class="h1" style="font-family:{F};font-size:27px;line-height:1.25;font-weight:800;color:{INK};letter-spacing:-.02em">{title}</td></tr>'
                + (f'<tr><td style="padding:10px 0 0;font-family:{F};font-size:15px;line-height:1.6;color:{BODY}">{lead}</td></tr>' if lead else ''))
        return f'<!--hero:{tone}|{eyebrow}-->{rows}<!--/hero-->'
    dark = THEME == 'c'
    ico = T(f'<tr><td align="center" width="88" height="88" style="width:88px;height:88px;border-radius:44px;background:#ffffff"><img src="images/email/{badge}.png" width="56" height="56" alt="" style="display:block;margin:0 auto;border:0;width:56px;height:56px"></td></tr>', w='88', style='margin:0 auto')
    pbg, pfg = ({'o': OR, 'g': '#22c55e', 'r': '#ef4444'}[tone], '#ffffff') if dark else ('#ffffff', col)
    pill = T(f'<tr><td style="padding:5px 14px;border-radius:999px;background:{pbg};font-family:{F};font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:{pfg}">{eyebrow}</td></tr>', w='auto', style='margin:0 auto')
    tcol, lcol = ('#ffffff', '#c9cdd4') if dark else (INK, BODY)
    rows = (f'<tr><td align="center">{ico}</td></tr>'
            f'<tr><td align="center" style="padding:18px 0 0">{pill}</td></tr>'
            f'<tr><td class="h1" align="center" style="padding:14px 0 0;font-family:{F};font-size:28px;line-height:1.22;font-weight:900;color:{tcol};letter-spacing:-.02em;text-align:center">{title}</td></tr>'
            + (f'<tr><td align="center" style="padding:10px 0 0;font-family:{F};font-size:15px;line-height:1.6;color:{lcol};text-align:center">{lead}</td></tr>' if lead else ''))
    return f'<!--hero:{tone}|{eyebrow}-->{rows}<!--/hero-->'

def p(t, pad='16px 0 0', size=15, color=BODY):
    return f'<tr><td style="padding:{pad};font-family:{F};font-size:{size}px;line-height:1.6;color:{color}">{t}</td></tr>'

def hi(name): return p(f'Halo <b style="color:{INK}">{e(name)}</b>,', '24px 0 0')

def section(title, right=''):
    title = tc(title)
    r = f'<td class="secr" align="right" style="font-family:{F};font-size:12.5px;font-weight:700;color:{MUTED}">{right}</td>' if right else ''
    return f'<tr><td style="padding:34px 0 12px">{T(f"<tr><td class=\"sect\" style=\"font-family:{F};font-size:17px;font-weight:900;color:{INK};letter-spacing:-.01em\">{title}</td>{r}</tr>")}</td></tr>'

def box(inner, bg=None, border=None, pad='8px 20px'):
    bd = f'border:1px solid {border};' if border else (BOXBD if bg is None else '')
    bg = SOFT if bg is None else bg
    return f'<tr><td style="padding:16px 0 0">{T(f"<tr><td style=\"padding:{pad};background:{bg};{bd}border-radius:{RAD}px\">{T(inner)}</td></tr>")}</td></tr>'

def kv(rows, first_pad=True):
    """baris label | nilai (nilai rata kanan, tebal); garis tipis di antaranya"""
    out = ''
    for i, (k, v) in enumerate(rows):
        bt = '' if i == 0 else f'border-top:1px solid {LINE};'
        out += (f'<tr><td class="kvk" style="{bt}padding:12px 12px 12px 0;font-family:{F};font-size:13px;color:{MUTED};vertical-align:top;width:42%">{k}</td>'
                f'<td class="kvv" style="{bt}padding:12px 0;font-family:{F};font-size:14px;font-weight:700;color:{INK};text-align:right;vertical-align:top">{v}</td></tr>')
    return out

def amount(label, value, sub='', tone='o'):
    """a: kartu gelap, nominal putih, keterangan pil. b: kotak bergaris rata kiri, keterangan teks berwarna.
    c: kotak berwarna lembut (header sudah gelap), keterangan pil."""
    if THEME == 'b':
        col = {'o': ORD, 'g': GR}[tone]
        inner = (f'<tr><td style="font-family:{F};font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:{MUTED}">{label}</td></tr>'
                 f'<tr><td class="amt" style="padding-top:4px;font-family:{F};font-size:34px;line-height:1.15;font-weight:800;color:{INK};letter-spacing:-.02em">{value}</td></tr>'
                 + (f'<tr><td style="padding-top:6px;font-family:{F};font-size:13.5px;font-weight:700;color:{col}">{sub}</td></tr>' if sub else ''))
        return f'<tr><td style="padding:26px 0 0">{T(f"<tr><td style=\"padding:20px 22px;background:#ffffff;{BOXBD}border-radius:{RAD}px\">{T(inner)}</td></tr>")}</td></tr>'
    pbg, pfg = {'o': (OR, '#ffffff'), 'g': ('#22c55e', '#ffffff')}[tone]
    cbg, lab, val = (DARK, '#a8adb7', '#ffffff') if THEME == 'a' else ({'o': ORS, 'g': GRS}[tone], MUTED, INK)
    pill = T(f'<tr><td style="padding:6px 14px;border-radius:999px;background:{pbg};font-family:{F};font-size:12.5px;line-height:1.4;font-weight:800;color:{pfg};text-align:center">{sub}</td></tr>', w='auto', style='margin:0 auto') if sub else ''
    inner = (f'<tr><td align="center" style="font-family:{F};font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:{lab};text-align:center">{label}</td></tr>'
             f'<tr><td class="amt" align="center" style="padding-top:6px;font-family:{F};font-size:36px;line-height:1.15;font-weight:900;color:{val};letter-spacing:-.02em;text-align:center">{value}</td></tr>'
             + (f'<tr><td align="center" style="padding-top:14px">{pill}</td></tr>' if sub else ''))
    return f'<tr><td style="padding:28px 0 0">{T(f"<tr><td style=\"padding:26px 20px;background:{cbg};border-radius:20px\">{T(inner)}</td></tr>")}</td></tr>'

def steps(cur, labels=('Dibuat', 'Dibayar', 'Diproses', 'Dikirim', 'Selesai')):
    """progres bersambung: langkah < cur selesai (hijau ✓), = cur aktif (oranye), > cur abu-abu; garis penghubung di antara titik"""
    n, tds = len(labels), ''
    w = int(100 / n)
    OFF = '#e6e3dd'
    for i, l in enumerate(labels):
        if i < cur: bg, fg, mark, lc = GR, '#ffffff', '&#10003;', INK
        elif i == cur: bg, fg, mark, lc = OR, '#ffffff', str(i + 1), ORD
        else: bg, fg, mark, lc = OFF, '#9aa0aa', str(i + 1), '#9aa0aa'
        left = 'transparent' if i == 0 else (GR if i <= cur else OFF)          # garis kiri: hijau bila langkah sebelumnya selesai
        right = 'transparent' if i == n - 1 else (GR if i < cur else OFF)
        line = lambda c: f'<td valign="middle"><div style="height:3px;line-height:3px;font-size:0;background:{c}">&nbsp;</div></td>'
        dot = f'<td width="30" style="width:30px">{circle(mark, 30, bg, fg, 13)}</td>'
        tds += (f'<td width="{w}%" align="center" valign="top">{T("<tr>" + line(left) + dot + line(right) + "</tr>")}'
                f'<div style="padding-top:8px;font-family:{F};font-size:11.5px;line-height:1.3;font-weight:800;color:{lc};text-align:center">{l}</div></td>')
    return f'<tr><td style="padding:30px 0 0">{T("<tr>" + tds + "</tr>")}</td></tr>'

def items(rows):
    """rows: (nama, varian, qty, harga, harga_coret, label[, gambar]); gambar = foto produk 56 px (opsional)"""
    out = ''
    for i, r in enumerate(rows):
        n, var, q, pr, old, tag = r[:6]
        img = r[6] if len(r) > 6 else ''
        bt = '' if i == 0 else f'border-top:1px solid {LINE};'
        tg = f'<br><span style="display:inline-block;margin-top:5px;padding:1px 8px;border-radius:999px;background:{RDS};color:{RD};font-size:10.5px;line-height:1.5;font-weight:800;white-space:nowrap">{tag}</span>' if tag else ''   # label di kolom kanan, di bawah total baris (tidak menambah baris di kolom nama)
        vr = f'<br><span style="color:{MUTED};font-size:12.5px;font-weight:600">{var}</span>' if var else ''
        od = f' <s style="color:#9aa0aa;white-space:nowrap">{rp(old)}</s>' if old else ''
        th = (f'<td width="72" valign="top" style="{bt}width:72px;padding:16px 0"><img src="{img}" width="56" height="56" alt="" style="display:block;width:56px;height:56px;border:0;border-radius:12px;background:{SOFT};object-fit:cover"></td>' if img else '')
        out += (f'<tr>{th}<td style="{bt}padding:16px 12px 16px 0;font-family:{F};font-size:14.5px;line-height:1.45;color:{INK};font-weight:800;vertical-align:top">{e(n)}{vr}'
                f'<br><span style="color:{BODY};font-size:13px;font-weight:600">{q} &times; {rp(pr)}{od}</span></td>'
                f'<td style="{bt}padding:16px 0;font-family:{F};font-size:14.5px;font-weight:800;color:{INK};text-align:right;vertical-align:top;white-space:nowrap">{rp(pr * q)}{tg}</td></tr>')
    return f'<tr><td>{T(out)}</td></tr>'

def totals(rows, total_label, total, save=None, earn=None):
    """rincian biaya di kotak lembut; baris total besar; "Anda hemat" hijau; info point di bawahnya"""
    out = ''
    for k, v, disc in rows:
        c = GR if disc else INK
        out += f'<tr><td style="padding:5px 0;font-family:{F};font-size:13.5px;color:{BODY}">{k}</td><td style="padding:5px 0;font-family:{F};font-size:13.5px;color:{c};text-align:right;font-weight:700">{v}</td></tr>'
    out += (f'<tr><td colspan="2" style="padding:9px 0 0"><div style="height:1px;line-height:1px;font-size:0;background:#e0dcd4">&nbsp;</div></td></tr>'
            f'<tr><td style="padding:12px 0 2px;font-family:{F};font-size:15px;font-weight:900;color:{INK}">{total_label}</td>'
            f'<td style="padding:12px 0 2px;font-family:{F};font-size:22px;font-weight:900;color:{INK};text-align:right;letter-spacing:-.01em">{total}</td></tr>')
    s = ''
    if save:
        row = f'<tr><td style="font-family:{F};font-size:13px;font-weight:800;color:{GR}">Anda hemat</td><td style="font-family:{F};font-size:13px;font-weight:900;color:{GR};text-align:right">{save}</td></tr>'
        s += f'<tr><td style="padding-top:10px">{T(f"<tr><td style=\"padding:11px 16px;background:{GRS};border-radius:12px\">" + T(row) + "</td></tr>")}</td></tr>'
    if earn:
        s += p(earn, '12px 0 0', 12.5, MUTED)
    return f'<tr><td style="padding:4px 0 0">{T(f"<tr><td style=\"padding:14px 20px 16px;background:{SOFT};{BOXBD}border-radius:{RAD}px\">{T(out)}</td></tr>")}</td></tr>' + s

def address(label, name, phone, line, extra=''):
    inner = (f'<tr><td style="padding:12px 0 4px;font-family:{F};font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:{MUTED}">{label}</td></tr>'
             f'<tr><td style="font-family:{F};font-size:14px;line-height:1.6;color:{BODY}"><b style="color:{INK}">{e(name)}</b> &middot; {e(phone)}<br>{e(line)}</td></tr>'
             + (f'<tr><td style="padding:12px 0 0"><div style="height:1px;line-height:1px;font-size:0;background:{LINE}">&nbsp;</div></td></tr><tr><td style="padding:11px 0 12px;font-family:{F};font-size:13px;color:{BODY}">{extra}</td></tr>' if extra else '<tr><td style="height:12px"></td></tr>'))
    return box(inner)

def button(text, href, kind='primary', pad='28px 0 0'):
    if kind == 'primary': bg, fg, bd = OR, '#ffffff', OR
    else: bg, fg, bd = '#ffffff', INK, '#d8d4cc'
    a = f'<a href="{href}" target="_blank" style="display:block;padding:16px 28px;font-family:{F};font-size:15px;font-weight:800;color:{fg};text-decoration:none;text-align:center;border-radius:{BTNR}">{text}</a>'
    return f'<tr><td style="padding:{pad}">{T(f"<tr><td align=\"center\" style=\"background:{bg};border:1px solid {bd};border-radius:{BTNR}\">{a}</td></tr>")}</td></tr>'

def fallback(href):
    return p(f'Tombol tidak berfungsi? Salin tautan ini ke browser:<br><a href="{href}" style="color:{ORD};word-break:break-all">{href}</a>', '14px 0 0', 12.5, MUTED)

def note(t, tone='o', title=''):
    """kotak catatan lembut tanpa garis tepi; judul berwarna sesuai nada"""
    bg, tcol, col = {'o': (ORS, ORD, '#7c4a12'), 'g': (GRS, '#15803d', '#166534'), 'r': (RDS, RD, '#991b1b'), 'm': ('#f3f4f6' if THEME == 'b' else SOFT, INK, BODY)}[tone]
    tt = f'<b style="display:block;margin-bottom:3px;font-size:14px;font-weight:800;color:{tcol}">{tc(title)}</b>' if title else ''
    return f'<tr><td style="padding:20px 0 0">{T(f"<tr><td style=\"padding:16px 18px;background:{bg};border-radius:14px;font-family:{F};font-size:13.5px;line-height:1.6;color:{col}\">{tt}{t}</td></tr>")}</td></tr>'

def bullets(lines, mark='&#10003;', color=GR):
    """daftar: tanda centang putih di lingkaran hijau, atau titik berwarna"""
    def m():
        if mark == '&#10003;': return circle(mark, 20, color, '#ffffff', 11)
        return T(f'<tr><td width="20" height="20" align="center" style="width:20px;height:20px;font-family:{F};font-size:18px;line-height:20px;font-weight:900;color:{color}">{mark}</td></tr>', w='20')
    out = ''.join(f'<tr><td width="32" valign="top" style="padding:8px 0 6px">{m()}</td><td style="padding:7px 0;font-family:{F};font-size:14.5px;line-height:1.5;color:{BODY}">{l}</td></tr>' for l in lines)
    return f'<tr><td style="padding:10px 0 0">{T(out)}</td></tr>'

def checklist(title, lines, tone='o'):
    """kotak lembut berjudul berisi daftar centang (revisi 30 Des 2026)"""
    return note(T(bullets(lines)), tone, title)

def feature(title, tag, text, hint=''):
    """kotak fitur unggulan bergaris oranye: judul + label pil, uraian, contoh pertanyaan miring (revisi 30 Des 2026)"""
    tg = f' <span style="display:inline-block;margin-left:4px;padding:1px 9px;border-radius:999px;background:{OR};color:#ffffff;font-size:11px;line-height:1.6;font-weight:800;vertical-align:middle">{tag}</span>' if tag else ''
    hn = f'<div style="padding-top:8px;font-style:italic">{hint}</div>' if hint else ''
    td = (f'<td style="padding:16px 18px;background:{ORS};border:1px solid #f6d3a0;border-radius:14px;font-family:{F};font-size:13.5px;line-height:1.6;color:#7c4a12">'
          f'<b style="display:block;margin-bottom:4px;font-size:15px;font-weight:800;color:{ORD}">{title}{tg}</b>{text}{hn}</td>')
    return f'<tr><td style="padding:20px 0 0">{T("<tr>" + td + "</tr>")}</td></tr>'

def numbered(lines):
    out = ''.join(f'<tr><td width="40" valign="top" style="padding:7px 0">{circle(i + 1, 26, ORS, ORD, 12.5)}</td><td style="padding:9px 0 7px;font-family:{F};font-size:14.5px;line-height:1.5;color:{BODY}">{l}</td></tr>' for i, l in enumerate(lines))
    return f'<tr><td style="padding:8px 0 0">{T(out)}</td></tr>'

OLD_TEAM = 'Tim Toffin Indonesia'   # penutup lama; masih dipakai 8 template yang statusnya menunggu keputusan (revisi 30 Des 2026)
def signoff(team='Toffin Indonesia'):   # revisi Steph 30 Des 2026: penutup "Salam hangat, Toffin Indonesia"
    return p(f'Salam hangat,<br><b style="color:{INK}">{team}</b>', '32px 0 0')

def rp(n): return 'Rp ' + f'{n:,}'.replace(',', '.')

# ---------- kerangka ----------
def page(fname, title, pre, body, audience='Anda menerima email ini karena memiliki akun di shop.toffin.id.', help=True, logo='images/toffin-logo.png', logo_w=118, comment=''):
    helpcard = ''
    if help:
        helpcard = (f'<tr><td style="padding:14px 0 0">{T(f"<tr><td class=\"help\" style=\"padding:18px 24px;background:#ffffff;{BOXBD}border-radius:{20 if THEME != 'b' else CARDR}px\">" + T(f"<tr><td width=\"52\" valign=\"middle\"><img src=\"images/email/ico-wa.png\" width=\"36\" height=\"36\" alt=\"\" style=\"display:block;border:0;width:36px;height:36px\"></td><td valign=\"middle\" style=\"font-family:{F};font-size:13.5px;line-height:1.45;color:{BODY}\"><b style=\"display:block;font-size:14.5px;color:{INK}\">Butuh Bantuan?</b>Tim Toffin siap membantu lewat WhatsApp.</td><td align=\"right\" valign=\"middle\" style=\"padding-left:10px\"><a href=\"{WA}\" target=\"_blank\" style=\"display:inline-block;padding:10px 18px;border-radius:999px;background:{GR};font-family:{F};font-size:13px;font-weight:800;color:#ffffff;text-decoration:none;white-space:nowrap\">Chat Kami</a></td></tr>") + "</td></tr>")}</td></tr>')
    lh = round(logo_w * 305 / 1000) if 'toffin-logo' in logo else round(logo_w * 1512 / 6621)
    m = re.match(r'<!--hero:(\w)\|(.*?)-->(.*?)<!--/hero-->(.*)$', body, re.S)
    R = CARDR
    logo_img = lambda src, w, al: f'<a href="index.html" target="_blank"><img src="{src}" width="{w}" height="{round(w * 305 / 1000)}" alt="Toffin" style="display:block;{al}border:0;width:{w}px;height:auto"></a>'
    toplogo = f'<tr><td align="center" style="padding:34px 4px 22px">{logo_img(logo, logo_w, "margin:0 auto;")}</td></tr>'
    if m and THEME == 'b':     # logo kiri + status kanan di dalam kartu, garis tipis, lalu judul rata kiri
        tone, eyebrow, hrows, rest = m.groups()
        sbg, scol = TONE[tone]
        chip = T(f'<tr><td style="padding:5px 12px;border-radius:999px;background:{sbg};font-family:{F};font-size:11.5px;font-weight:800;color:{scol};white-space:nowrap">{eyebrow}</td></tr>', w='auto')
        head = T(f'<tr><td valign="middle">{logo_img(logo, 104, "")}</td><td align="right" valign="middle">{chip}</td></tr>')
        toplogo = '<tr><td style="height:28px;line-height:28px;font-size:0">&nbsp;</td></tr>'
        card = (f'<tr><td class="hero" style="padding:24px 40px 22px;background:#ffffff;border:1px solid {LINE};border-bottom:1px solid {LINE};border-radius:{R}px {R}px 0 0">{head}</td></tr>'
                f'<tr><td class="card" style="padding:32px 40px 40px;background:#ffffff;border:1px solid {LINE};border-top:0;border-radius:0 0 {R}px {R}px">{T(hrows + rest)}</td></tr>')
    elif m and THEME == 'c':   # header gelap: logo terang + judul putih menempel ke tepi atas kartu
        tone, eyebrow, hrows, rest = m.groups()
        toplogo = '<tr><td style="height:28px;line-height:28px;font-size:0">&nbsp;</td></tr>'
        lg = f'<tr><td align="center" style="padding:0 0 28px">{logo_img("images/toffin-logo-light.png", 112, "margin:0 auto;")}</td></tr>'
        card = (f'<tr><td class="hero" style="padding:32px 40px 38px;background:{DARK};border-radius:{R}px {R}px 0 0">{T(lg + hrows)}</td></tr>'
                f'<tr><td class="card" style="padding:10px 40px 40px;background:#ffffff;border-radius:0 0 {R}px {R}px">{T(rest)}</td></tr>')
    elif m:                    # a: hero berlatar warna lembut menempel ke tepi atas kartu
        tone, eyebrow, hrows, rest = m.groups()
        card = (f'<tr><td class="hero" style="padding:40px 40px 34px;background:{TONE[tone][0]};border-radius:{R}px {R}px 0 0">{T(hrows)}</td></tr>'
                f'<tr><td class="card" style="padding:10px 40px 40px;background:#ffffff;border-radius:0 0 {R}px {R}px">{T(rest)}</td></tr>')
    else:
        card = f'<tr><td class="card" style="padding:36px 40px 40px;background:#ffffff;border-radius:{R}px">{T(body)}</td></tr>'
    link = f'color:{BODY};font-weight:800;text-decoration:none'
    return f'''<!DOCTYPE html>
<html lang="id" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>{e(tc(title))}</title>
<!-- Template email Toffin v2 (MIGRASI.md langkah 77 dan 97), dibuat dari generator bersama supaya semua email seragam.
     {comment}
     Data di bawah adalah contoh. Produksi: template mail Odoo (QWeb), nilai diganti field record; tautan relatif prototipe
     diganti URL absolut https://shop.toffin.id/...; gambar di images/email/ di-host di domain yang sama. -->
<link href="https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
<style>
  body,table,td,a {{ -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }}
  table,td {{ mso-table-lspace:0pt; mso-table-rspace:0pt; }}
  img {{ -ms-interpolation-mode:bicubic; border:0; outline:none; text-decoration:none; }}
  body {{ margin:0 !important; padding:0 !important; width:100% !important; }}
  a[x-apple-data-detectors] {{ color:inherit !important; text-decoration:none !important; font:inherit !important; }}
  @media screen and (max-width:620px) {{
    .wrap {{ padding:0 10px !important; }}
    .hero {{ padding:32px 22px 28px !important; }}
    .card {{ padding-left:22px !important; padding-right:22px !important; padding-bottom:32px !important; }}
    .help {{ padding:16px 18px !important; }}
    .h1 {{ font-size:23px !important; }}
    .amt {{ font-size:30px !important; }}
    .kvk, .kvv {{ display:block !important; width:100% !important; text-align:left !important; }}
    .sect, .secr {{ display:block !important; width:100% !important; text-align:left !important; }}
    .secr {{ padding-top:2px !important; }}
    .kvk {{ padding-bottom:0 !important; }}
    .kvv {{ border-top:0 !important; padding-top:2px !important; }}
  }}
</style>
</head>
<body style="margin:0;padding:0;background:{BG}">
<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:{BG}">{e(pre)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:{BG}">
<tr><td align="center" class="wrap" style="padding:0 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
  {toplogo}
  <tr><td>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate">
      {card}
    </table>
  </td></tr>
  {helpcard}
  <tr><td align="center" style="padding:28px 12px 36px;font-family:{F};font-size:12px;line-height:1.75;color:{MUTED}">
    <a href="index.html" target="_blank" style="{link}">shop.toffin.id</a> &nbsp;&middot;&nbsp;
    <a href="faq.html" target="_blank" style="{link}">FAQ</a> &nbsp;&middot;&nbsp;
    <a href="kebijakan-privasi.html" target="_blank" style="{link}">Kebijakan Privasi</a><br>
    Toffin Indonesia &middot; Jl. Pluit Permai No. 4, Pluit, Penjaringan, Jakarta Utara 14450<br>
    {audience} Email ini dikirim otomatis, mohon tidak dibalas.<br>
    &copy; 2026 Toffin Indonesia. Semua hak dilindungi.
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>
'''

OUT = 'email'   # semua template email di folder shop.toffin-v2/email/ (Rendi, 18 Des 2026)
def write(fname, *a, **k):
    """Tulis ke email/<nama>. Tautan dan gambar relatif (index.html, images/...) diberi ../ karena berkas ada satu folder di bawah situs."""
    html = re.sub(r'(href|src)="(?!https?:|mailto:|#|/|\.\./)([^"]+)"', r'\1="../\2"', page(fname, *a, **k))
    os.makedirs(OUT, exist_ok=True)
    open(os.path.join(OUT, PREFIX + fname), 'w', encoding='utf-8').write(html)

# ---------- data contoh (sama dengan detail-pembelian.html, SO/2026/10/0421) ----------
SO = 'SO/2026/10/0421'
DETAIL = 'detail-pembelian.html?so=' + SO
ITEMS = [('Eureka Mignon Zero 65 mm', 'Varian Warna: Hitam', 1, 7490000, 9850000, 'Flash Sale'),
         ('Toffin House Blend Ground Coffee 1 kg', '', 2, 255000, 0, '')]   # tanpa foto produk (Rendi, 18 Des 2026); items() masih menerima gambar sebagai unsur ke-7
TOT_ROWS = [('Total harga (3 barang)', rp(10360000), False), ('Diskon produk', '&minus;' + rp(2360000), True),
            ('Ongkos kirim (JNE REG)', rp(85000), False), ('Biaya packing', rp(150000), False), ('Biaya admin', rp(4000), False)]
ADDR = ('Kirim ke &middot; Kantor', 'Rendi Bagus', '0812 2200 0XXX', 'Jl. Pluit Permai No. 4, RT.9/RW.4, Pluit, Penjaringan, Jakarta Utara, DKI Jakarta 14450')
def order_block(right='Distributor Toffin Jakarta', earn='Dapat <b style="color:#d97408">8.000</b> Toffin Point setelah pesanan selesai.'):
    return section(f'Pesanan {SO}', right) + items(ITEMS) + totals(TOT_ROWS, 'Total', rp(8239000), rp(2360000), earn)

# 1. menunggu pembayaran
write('email-order-confirmed.html', 'Selesaikan pembayaran pesanan ' + SO, 'Bayar Rp 8.239.000 sebelum Kamis, 15 Oktober 2026, 11.40 WIB lewat Virtual Account BCA.',
    hero('pending', 'Menunggu pembayaran', 'Selesaikan pembayaran Anda')
    + amount('Total tagihan', rp(8239000), 'Bayar sebelum Kamis, 15 Oktober 2026, 11.40 WIB')
    + box(kv([('Nomor pesanan', SO), ('Metode pembayaran', 'Virtual Account BCA'), ('Nomor Virtual Account', f'<span style="font-size:17px;letter-spacing:.06em;color:{ORD}">8077 0812 2200 0421</span>'), ('Dipesan', 'Rabu, 14 Oktober 2026, 11.40 WIB')]))
    + button('Bayar sekarang', 'success-checkout.html')
    + p('Pesanan akan batal secara otomatis jika pembayaran belum dilakukan melewati batas waktu.', '12px 0 0', 12.5, MUTED)
    + steps(1) + order_block() + address(*ADDR, extra='Pengiriman: <b>JNE REG</b> &middot; 2&ndash;3 hari setelah dikirim')
    + signoff(), comment='Pesanan dibuat, menunggu pembayaran (sale.order draft + invoice Xendit).')

# 2. pembayaran diterima
write('email-payment-confirmed.html', 'Pembayaran pesanan ' + SO + ' diterima', 'Pembayaran Rp 8.239.000 untuk pesanan ' + SO + ' sudah kami terima.',
    hero('paid', 'Pembayaran diterima', 'Pembayaran Anda sudah kami terima', '', 'g')
    + amount('Total dibayar', rp(8239000), 'Lunas &middot; Rabu, 14 Oktober 2026, 12.05 WIB', 'g')
    + box(kv([('Nomor pesanan', SO), ('Metode pembayaran', 'Virtual Account BCA')]))
    + button('Lihat detail pesanan', DETAIL)
    + steps(2) + order_block() + address(*ADDR, extra='Pengiriman: <b>JNE REG</b> &middot; 2&ndash;3 hari setelah dikirim')
    + signoff(), comment='Pembayaran diterima (callback Xendit, pesanan dikonfirmasi).')

# 3. pesanan diterima
write('email-delivered.html', 'Pesanan ' + SO + ' sudah sampai', 'Pesanan Anda sudah diterima. Periksa paket dan ajukan klaim maksimal 1x24 jam jika ada kendala.',
    hero('delivered', 'Pesanan selesai', 'Pesanan Anda sudah sampai', '', 'g')
    + note('Ajukan klaim barang rusak, kurang, atau tidak sesuai paling lambat <b>Minggu, 18 Oktober 2026, 14.20 WIB</b> (1x24 jam sejak paket diterima). Klaim wajib disertai video unboxing tanpa jeda.', 'o', 'Periksa paket Anda sekarang')
    + button('Lihat detail pesanan', DETAIL) + button('Beli lagi', 'cart.html', 'secondary', '10px 0 0')
    + steps(5) + order_block(earn=None) + note('<b>8.000 Toffin Points</b> sudah masuk ke akun Anda dan bisa dipakai untuk belanja berikutnya.', 'g')
    + address('Diterima di &middot; Kantor', 'Rendi Bagus', '0812 2200 0XXX', ADDR[3], 'Dikirim dengan <b>JNE REG</b> &middot; Resi JR0042100777')
    + signoff(), comment='Pesanan diterima (stock.picking selesai). Fitur rating produk sudah tidak ada, jadi tombol "Beri penilaian" diganti info masa klaim.')

# 4. servis credit: menunggu pembayaran
SC = 'SO/2026/10/0433'
SC_ROWS = [('Total harga (1 barang)', rp(250000), False), ('Biaya admin', rp(4000), False)]
write('email-order-confirmed-servis-credit.html', 'Selesaikan pembayaran Servis Credit ' + SC, 'Bayar Rp 254.000 sebelum Jumat, 16 Oktober 2026, 10.15 WIB untuk mengaktifkan Servis Credit.',
    hero('scredit', 'Menunggu pembayaran', 'Selesaikan pembayaran Servis Credit', 'Servis Credit aktif di akun Anda setelah pembayaran pesanan <b>' + SC + '</b> masuk.')
    + amount('Total tagihan', rp(254000), 'Bayar sebelum Jumat, 16 Oktober 2026, 10.15 WIB')
    + box(kv([('Metode pembayaran', 'Virtual Account BCA'), ('Nomor Virtual Account', f'<span style="font-size:17px;letter-spacing:.06em;color:{ORD}">8077 0812 2200 0433</span>'), ('Dipesan', 'Kamis, 15 Oktober 2026, 10.15 WIB')]))
    + button('Bayar sekarang', 'success-checkout.html')
    + section('Pesanan ' + SC) + items([('Servis Credit', '1 kredit &middot; untuk After Sales &amp; Training', 1, 250000, 0, '')])
    + totals(SC_ROWS, 'Total', rp(254000))
    + note('Servis Credit dipakai untuk permintaan After Sales dan Training di Toffin App.', 'm')
    + signoff(OLD_TEAM), comment='Pembelian Servis Credit, menunggu pembayaran.')

# 5. service credit: lunas
write('email-payment-service-credit.html', 'Service Credit Anda sudah aktif', 'Pembayaran Rp 254.000 diterima. Service Credit siap dipakai untuk After Sales dan Training di Toffin App.',
    hero('scredit-paid', 'Pembayaran diterima', 'Pembayaran Anda sudah kami terima dan Service Credit Anda sudah aktif', '', 'g')
    + amount('Total dibayar', rp(254000), 'Lunas &middot; Kamis, 15 Oktober 2026, 10.32 WIB', 'g')
    + box(kv([('Nomor pesanan', SC), ('Metode pembayaran', 'Virtual Account BCA'), ('Service Credit', '1 kredit'), ('Masa berlaku', 'sampai dengan 15 Oktober 2027')]))
    + button('Lihat detail transaksi', 'my-account.html#belanja')
    + section('Rincian') + items([('Service Credit', '1 kredit', 1, 250000, 0, '')]) + totals(SC_ROWS, 'Total', rp(254000))
    + note('Gunakan Service Credit untuk permintaan <b>After Sales</b> dan <b>Training</b> di Toffin App sebelum masa berlakunya habis.', 'o', 'Cara memakai')
    + signoff(), comment='Service Credit lunas. Tanggal "Masa berlaku" hanya contoh; isi dari masa berlaku Service Credit di Odoo.')

# 6. after sales
write('email-payment-aftersales.html', 'Permintaan servis FO/2026/10/0255 terkonfirmasi', 'Pembayaran servis diterima. Tim Customer Service Toffin akan menghubungi Anda untuk menjadwalkan kunjungan.',
    hero('service', 'Servis terkonfirmasi', 'Pembayaran Anda sudah kami terima dan permintaan servis Anda akan kami proses', 'Tim Customer Service Toffin akan menghubungi Anda segera untuk menjadwalkan kunjungan.', 'g')
    + section('Detail servis')
    + box(kv([('No. tiket', 'FO/2026/10/0255'), ('Mesin', 'Nuova Simonelli Oscar Mood'), ('Nomor seri', '12340349'), ('Status garansi', 'Di luar garansi'),
              ('Tipe servis', 'Perbaikan'), ('Kendala', 'Mesin bocor'), ('Tanggal tiket', 'Selasa, 20 Oktober 2026')]))
    + section('Pembayaran')
    + box(kv([('Total dibayar', f'<span style="font-size:17px">{rp(254000)}</span>'), ('Metode pembayaran', 'Virtual Account BCA'), ('Waktu pembayaran', 'Selasa, 20 Oktober 2026, 10.12 WIB')]))
    + button('Lihat detail transaksi', 'my-account.html#belanja')
    + note('Pastikan nomor handphone Anda aktif supaya tim kami bisa menghubungi Anda.', 'o')
    + signoff(), comment='After Sales (servis mesin) lunas.')

# 7. training
write('email-payment-training.html', 'Jadwal training Anda terkonfirmasi', 'Training Pengembangan Produk, Jumat 23 Oktober 2026, 09.30–11.30 WIB di Toffin Showroom.',
    hero('training', 'Training terkonfirmasi', 'Pembayaran Anda sudah kami terima dan permintaan training Anda terkonfirmasi', '', 'g')
    + box(kv([('Jadwal', 'Jumat, 23 Oktober 2026'), ('Sesi', 'Sesi 1 &middot; 09.30&ndash;11.30 WIB'), ('Tipe training', 'Pengembangan Produk'), ('Trainer', 'Angga Tunjung')]), ORS)
    + section('Lokasi')
    + address('Toffin Showroom', 'PIC: Stephanie', '+62 812 3456 7890', 'Jl. Pluit Permai No. 4, RT.1/RW.7, Pluit, Penjaringan, Jakarta Utara, DKI Jakarta 14450')
    + section('Pembayaran')
    + box(kv([('No. pesanan', 'TR/2026/10/0018'), ('Total dibayar', f'<span style="font-size:17px">{rp(1500000)}</span>'), ('Metode pembayaran', 'Virtual Account BCA'), ('Waktu pembayaran', 'Kamis, 15 Oktober 2026, 07.29 WIB')]))
    + button('Lihat detail transaksi', 'my-account.html#belanja')
    + note('Trainer kami akan menghubungi PIC untuk konfirmasi ulang. Pastikan nomor handphone PIC aktif.', 'o')
    + signoff(), comment='Training lunas dan terjadwal.')

# 8. credit limit jatuh tempo
CL = [('Jumat, 2 Okt 2026', 'SO/2026/10/0302', 1850000), ('Jumat, 9 Okt 2026', 'SO/2026/10/0355', 1150000)]
cl_rows = ''.join(f'<tr><td style="padding:12px 10px 12px 0;{"" if i == 0 else f"border-top:1px solid {LINE};"}font-family:{F};font-size:13.5px;color:{INK};font-weight:800">{s}<br><span style="color:{MUTED};font-size:12px;font-weight:600">{d}</span></td>'
                  f'<td style="padding:12px 0;{"" if i == 0 else f"border-top:1px solid {LINE};"}font-family:{F};font-size:13.5px;font-weight:800;color:{INK};text-align:right;white-space:nowrap">{rp(v)}<br><span style="display:inline-block;margin-top:3px;padding:1px 8px;border-radius:999px;background:{RDS};color:{RD};font-size:11px">Belum dibayar</span></td></tr>' for i, (d, s, v) in enumerate(CL))
write('email-credit-limit.html', 'Tagihan Credit Limit jatuh tempo 2 November 2026', 'Tagihan Credit Limit Rp 3.000.000 jatuh tempo Senin, 2 November 2026. Bayar agar Credit Limit bisa dipakai lagi.',
    hero('due', 'Pengingat tagihan', 'Tagihan Credit Limit Anda segera jatuh tempo', 'Bayar sebelum tanggal jatuh tempo supaya Credit Limit tetap bisa dipakai untuk transaksi berikutnya.')
    + amount('Total tagihan', rp(3000000), 'Jatuh tempo Senin, 2 November 2026')
    + section('Transaksi yang ditagih', '2 transaksi') + f'<tr><td>{T(cl_rows)}</td></tr>'
    + button('Bayar tagihan', 'my-account.html#ringkasan') + fallback('https://shop.toffin.id/my/credit-limit')
    + note('Selama tagihan belum dibayar setelah jatuh tempo, Credit Limit tidak bisa dipakai untuk transaksi baru.', 'm')
    + signoff(OLD_TEAM), comment='Pengingat Credit Limit jatuh tempo.')

# 9. lupa kata sandi
write('email-forgot-password.html', 'Atur ulang kata sandi akun Toffin', 'Klik tautan di email ini untuk membuat kata sandi baru akun Toffin Anda.',
    hero('password', 'Keamanan akun', 'Atur ulang kata sandi Anda', 'Kami menerima permintaan untuk mengganti kata sandi akun <b>rendi@toffin.id</b>. Klik tombol di bawah untuk membuat kata sandi baru.')
    + button('Buat kata sandi baru', 'reset-password.html') + fallback('https://shop.toffin.id/web/reset_password?token=contoh')
    + note('Jika Anda tidak meminta atur ulang kata sandi, abaikan email ini. Kata sandi Anda tidak berubah dan akun tetap aman.', 'm', 'Bukan Anda?')
    + signoff(), comment='Lupa kata sandi (auth_signup reset_password).')

# 10. verifikasi email: kode OTP (alur check-email.html / existing-user.html -> otp.html)
code = ''.join(f'<td align="center" width="44" height="54" style="width:44px;height:54px;border:1px solid #fbdcb4;border-radius:12px;background:#ffffff;font-family:{F};font-size:26px;font-weight:900;color:{INK};line-height:54px;text-align:center">{c}</td><td width="8" style="width:8px"></td>' for c in '123456')
write('email-verify-account.html', 'Kode verifikasi akun Toffin: 123456', 'Kode verifikasi Anda 123456. Berlaku 5 menit. Jangan berikan kode ini kepada siapa pun.',
    hero('verify', 'Verifikasi email', 'Aktivasi akun Anda', 'Ketik kode 6 digit di bawah pada halaman verifikasi Toffin.')
    + f'<tr><td style="padding:22px 0 0">{T(f"<tr><td align=\"center\" style=\"padding:22px 12px;background:{ORS};border-radius:20px\">" + T("<tr>" + code[:-len("<td width=\"8\" style=\"width:8px\"></td>")] + "</tr>", w="auto", style="margin:0 auto") + f"<div style=\"padding-top:12px;font-family:{F};font-size:13px;font-weight:700;color:{ORD}\">Berlaku 5 menit</div></td></tr>")}</td></tr>'
    + p('Kode kedaluwarsa? Minta kode baru lewat tombol <b>Kirim ulang</b> di halaman verifikasi.', '16px 0 0', 13.5)
    + note('Jangan berikan kode ini kepada siapa pun, termasuk yang mengaku dari Toffin. Toffin tidak pernah meminta kode verifikasi Anda.', 'r', 'Jaga kerahasiaan kode')
    + signoff(), comment='Kode verifikasi email (OTP 6 digit, berlaku 5 menit, sama dengan otp.html / tf-auth.js). Menggantikan tombol "Konfirmasi akun" lama.')

# 11. verifikasi identitas diterima (ditulis ulang sesuai mockup revisi Steph, 30 Des 2026: keunggulan Toffin App)
APP = 'https://qrco.de/bdBvQn'
write('email-verify-accepted.html', 'Akun Anda sudah terverifikasi', 'Data KTP/NPWP Anda sudah kami verifikasi. Nikmati layanan lengkap Toffin di Toffin App.',
    hero('verified', 'Akun terverifikasi', 'Selamat, akun Anda sudah terverifikasi', 'Terima kasih sudah melengkapi data KTP/NPWP. Data Anda sudah kami verifikasi, dan faktur pajak kini bisa diterbitkan untuk pembelian Anda.', 'g')
    + checklist('Lebih lengkap di Toffin App', ['Belanja produk Toffin dan pesan ulang dengan cepat', 'Ajukan servis mesin dan pantau status tiketnya', 'Daftar training mesin dan barista langsung dari aplikasi',
                                               'Akses resep minuman dan gelato dari tim Toffin', 'Konsultasi kebutuhan bisnis F&amp;B dengan Toffin AI', 'Kumpulkan dan pakai Toffin Points di setiap transaksi'])
    + button('Unduh Toffin App', APP)
    + f'<tr><td align="center" style="padding:14px 0 0;font-family:{F};font-size:13.5px;line-height:1.6;color:{BODY};text-align:center">atau <a href="index.html" target="_blank" style="color:{ORD}">mulai belanja di shop.toffin.id</a></td></tr>'
    + signoff(), comment='Verifikasi KTP/NPWP disetujui admin.')

# 12. verifikasi identitas ditolak
write('email-verify-decline.html', 'Data KTP/NPWP perlu diperbarui', 'Data KTP/NPWP Anda belum bisa kami verifikasi. Perbarui data agar akun bisa dipakai belanja.',
    hero('declined', 'Verifikasi belum berhasil', 'Data identitas Anda perlu diperbarui', 'Terima kasih sudah melengkapi KTP/NPWP. Setelah kami periksa, data tersebut belum bisa diverifikasi.', 'r')
    + note('Nama pada NPWP tidak sesuai dengan nama yang terdaftar di akun.', 'r', 'Alasan')
    + section('Sebelum mengirim ulang, pastikan')
    + bullets(['Foto KTP/NPWP jelas, tidak buram, dan tidak terpotong', 'Nomor KTP/NPWP sesuai dengan dokumen', 'Nama KTP/NPWP sesuai dengan nama di akun Anda'], '&bull;', ORD)
    + button('Perbarui data identitas', 'my-account.html')
    + signoff(), comment='Verifikasi KTP/NPWP ditolak admin, dengan alasan.')

# 13. admin: minta verifikasi
write('email-verify-admin.html', '[Admin] Verifikasi KTP/NPWP: Rendi Bagus', 'Pelanggan baru mengirim data KTP/NPWP dan menunggu verifikasi.',
    hero('admin', 'Untuk admin Toffin', 'Data KTP/NPWP menunggu verifikasi', 'Pelanggan berikut mengirim data identitas. Periksa kecocokan data dan dokumen sebelum menyetujui.')
    + section('Data pelanggan')
    + box(kv([('Nama', 'Rendi Bagus'), ('Email', 'rendi@toffin.id'), ('No. handphone', '0812 2200 0442'), ('Tipe akun', 'Korporat &middot; PT Kopi Nusantara'),
              ('Alamat', 'Jl. Kirai No. 5, Cipete Utara, Kebayoran Baru, Jakarta Selatan')]))
    + section('Dokumen')
    + f'<tr><td>{T(f"<tr><td align=\"center\" height=\"150\" style=\"height:150px;background:{SOFT};border:1px dashed #d8d4cc;border-radius:16px;font-family:{F};font-size:13px;font-weight:700;color:{MUTED}\">Pratinjau foto KTP / NPWP<br><span style=\"font-weight:600\">(lampiran dari pelanggan)</span></td></tr>")}</td></tr>'
    + button('Buka dan verifikasi', '#')
    + signoff('Sistem Toffin'), audience='Email internal untuk admin verifikasi Toffin.', help=False, comment='Notifikasi internal ke admin: pelanggan mengirim KTP/NPWP.')

# 14. ganti sales: belum disetujui
write('email-salesperson.html', 'Tanggapan permintaan ganti Sales Representative', 'Permintaan Anda sudah kami evaluasi. Untuk saat ini Sales Representative Anda belum diganti.',
    hero('sales', 'Tanggapan permintaan', 'Permintaan ganti Sales Representative', 'Kami minta maaf atas kendala yang Anda alami dengan Sales Representative kami.')
    + p('Kami sudah mengevaluasi ulang Sales Representative Anda sesuai keluhan yang Anda sampaikan. Untuk saat ini permintaan penggantian <b>belum dapat kami setujui</b>.')
    + note('Sales Representative Anda sudah mendapat teguran dan akan meningkatkan kinerjanya supaya bisa melayani Anda lebih baik.', 'o', 'Tindak lanjut kami')
    + p('Jika kendala masih berlanjut, hubungi tim Toffin dan kami akan meninjau kembali permintaan Anda.')
    + signoff(), comment='Permintaan ganti sales ditolak. Tombol "Hubungi tim Toffin" dihapus (30 Des 2026): sudah ada Chat Kami di kartu bantuan.')

# 15. ganti sales: disetujui
write('email-salesperson-approved.html', 'Permintaan ganti Sales Representative disetujui', 'Silakan pilih Sales Representative lain lewat tombol Contact di Toffin App.',
    hero('sales-ok', 'Permintaan disetujui', 'Permintaan ganti Sales Representative disetujui', 'Permintaan Anda untuk mengganti Sales Representative sudah kami setujui. Kami mohon maaf atas kendala yang Anda alami.', 'g')
    + section('Langkah selanjutnya')
    + numbered(['Buka <b>Toffin App</b>', 'Pilih menu <b>Contact</b>', 'Pilih Sales Representative baru'])
    + button('Buka Toffin App', APP)
    + signoff(), comment='Permintaan ganti sales disetujui.')

# 16. undangan Toffin App (ditulis ulang sesuai mockup revisi Steph, 30 Des 2026: Toffin AI 3.0 sebagai fitur utama)
write('email-invitation-app.html', 'Kelola kebutuhan bisnis F&B Anda dari satu aplikasi', 'Belanja, servis mesin, training, hingga konsultasi bisnis kini bisa Anda lakukan di Toffin App.',
    hero('app', 'Toffin App', 'Kelola kebutuhan bisnis F&amp;B Anda dari satu aplikasi', '')
    + hi('Rendi Bagus')
    + p('Belanja, servis mesin, training, hingga konsultasi bisnis kini bisa Anda lakukan di Toffin App, kapan saja dan di mana saja.', '10px 0 0')
    + feature('Toffin AI 3.0', 'Baru', 'Asisten pintar yang membaca riwayat pesanan Anda, mengingatkan kapan waktunya pesan ulang, dan merekomendasikan produk yang cocok untuk bisnis Anda.',
              'Coba tanyakan: &ldquo;Kapan saya perlu pesan ulang sirup hazelnut?&rdquo;')
    + section('Yang bisa Anda lakukan di Toffin App')
    + bullets(['Belanja produk Toffin dan pesan ulang dengan cepat', 'Ajukan servis mesin dan pantau status tiketnya', 'Daftar training mesin dan barista', 'Akses resep minuman dan gelato dari tim Toffin', 'Dapatkan promo khusus dan kumpulkan Toffin Points'])
    + button('Unduh Toffin App', APP)
    + section('Cara mendaftar')
    + f'<tr><td style="padding:4px 0 0"><img src="images/user-guide.png" width="518" alt="Langkah pendaftaran Toffin App: buka aplikasi, daftar sebagai pelanggan, pilih cabang, pilih alamat" style="display:block;width:100%;max-width:518px;height:auto;border:1px solid {LINE};border-radius:14px"></td></tr>'
    + signoff(), comment='Undangan memakai Toffin App + Toffin AI 3.0.')

# ===================== email tambahan (langkah 98, 18 Des 2026): yang dipicu fitur shop.toffin-v2 tetapi belum punya template =====================
# Penanda sementara (permintaan Rendi): nama berkas berawalan email-new- dan komentar [BARU ...] di dalam berkas, supaya mudah dicek satu per satu.
VA = f'<span style="font-size:17px;letter-spacing:.06em;color:{ORD}">8077 0812 2200 0421</span>'
RESI = 'JR0042100777'

# 17. pesanan dikirim (nomor resi)
write('email-new-order-shipped.html', 'Pesanan ' + SO + ' sedang dikirim', 'Pesanan Anda sudah diserahkan ke JNE REG. Nomor resi ' + RESI + ', perkiraan tiba 2–3 hari.',
    hero('delivered', 'Pesanan dikirim', 'Pesanan Anda sedang dalam perjalanan', 'Pesanan <b>' + SO + '</b> sudah kami serahkan ke kurir pada <b>Kamis, 15 Oktober 2026, 09.30 WIB</b>.', 'g')
    + box(kv([('Kurir', 'JNE REG'), ('Nomor resi', f'<span style="font-size:17px;letter-spacing:.04em;color:{ORD}">{RESI}</span>'), ('Perkiraan tiba', '2&ndash;3 hari setelah dikirim'), ('Dikirim dari', 'Toffin Jakarta')]))
    + button('Lacak pesanan', DETAIL + '#od-track')
    + steps(3) + order_block()
    + address(*ADDR, extra='Pengiriman: <b>JNE REG</b> &middot; Resi ' + RESI)
    + note('Rekam <b>video unboxing tanpa jeda</b> saat paket dibuka. Klaim barang rusak, kurang, atau tidak sesuai diterima maksimal 1x24 jam sejak paket diterima.', 'o', 'Saat paket tiba')
    + signoff(), comment='[BARU 18 Des 2026] Pesanan dikirim (stock.picking divalidasi, nomor resi terisi). Untuk kurir instan, "Nomor resi" diganti kode booking.')

# 18. faktur pajak
write('email-new-tax-invoice.html', 'Faktur pajak pesanan ' + SO, 'Faktur pajak untuk pesanan ' + SO + ' terlampir dalam bentuk PDF.',
    hero('paid', 'Faktur pajak', 'Faktur pajak pesanan Anda sudah terbit', 'Faktur pajak untuk pesanan <b>' + SO + '</b> kami lampirkan di email ini dalam bentuk PDF.', 'g')
    + box(kv([('No. faktur pajak', '010.006-26.12345678'), ('Tanggal faktur', 'Rabu, 14 Oktober 2026'), ('Atas nama', 'PT Kopi Nusantara'), ('NPWP', '01.234.567.8-012.000'), ('No. pesanan', SO), ('Nilai transaksi', rp(8239000))]))
    + button('Unduh invoice pesanan', 'invoice.html?so=' + SO)
    + note('Faktur diterbitkan sesuai data NPWP di profil Anda. Bila ada data yang perlu dikoreksi, hubungi tim Toffin lewat WhatsApp sebelum akhir bulan transaksi.', 'm', 'Data tidak sesuai?')
    + signoff(OLD_TEAM), comment='[BARU 18 Des 2026] Faktur pajak (dipilih "Penerbitan Faktur Pajak" di checkout); PDF faktur dilampirkan. Nomor faktur dan NPWP di atas hanya contoh.')

# 19. pengingat flash sale
write('email-new-flashsale-reminder.html', 'Flash sale dimulai 10 menit lagi', 'Eureka Mignon Zero 65 mm turun jadi Rp 7.490.000. Sesi dimulai pukul 12.00 WIB, stok terbatas.',
    hero('pending', 'Pengingat flash sale', 'Flash sale dimulai 10 menit lagi', 'Produk yang Anda tandai masuk sesi flash sale <b>hari ini pukul 12.00 WIB</b>. Siapkan keranjang Anda, stok terbatas.')
    + section('Produk yang Anda tandai', 'Sesi 12.00&ndash;14.00 WIB')
    + items([('Eureka Mignon Zero 65 mm', 'Varian Warna: Hitam &middot; Maks 2 per akun', 1, 7490000, 9850000, 'Hemat 24%')])
    + button('Buka halaman flash sale', 'flashsale.html')
    + note('Harga flash sale berlaku selama sesi berlangsung atau sampai stok habis, dan tidak bisa digabung dengan kupon.', 'm')
    + p('Tidak ingin diingatkan lagi? Matikan pengingat lewat tombol <b>Pengingat aktif</b> di halaman flash sale.', '16px 0 0', 12.5, MUTED)
    + signoff(OLD_TEAM), comment='[BARU 18 Des 2026] Pengingat flash sale: dikirim 10 menit sebelum sesi untuk produk yang ditandai "Ingatkan saya" (tf-flash.js).')

# 20. pengingat bayar sebelum batas waktu
write('email-new-payment-reminder.html', 'Pesanan ' + SO + ' menunggu pembayaran', 'Batas pembayaran Rp 8.239.000 tinggal 1 jam lagi, sampai Kamis, 15 Oktober 2026, 11.40 WIB.',
    hero('due', 'Pengingat pembayaran', 'Batas pembayaran tinggal 1 jam lagi')
    + amount('Total tagihan', rp(8239000), 'Bayar sebelum Kamis, 15 Oktober 2026, 11.40 WIB')
    + box(kv([('Nomor pesanan', SO), ('Metode pembayaran', 'Virtual Account BCA'), ('Nomor Virtual Account', VA)]))
    + button('Bayar sekarang', 'success-checkout.html')
    + p('Abaikan email ini jika Anda sudah melakukan pembayaran.', '12px 0 0', 12.5, MUTED)
    + order_block(earn=None)
    + signoff(), comment='[BARU 18 Des 2026] Pengingat pesanan belum dibayar, dikirim 1 jam sebelum batas pembayaran berakhir (revisi 30 Des 2026; sebelumnya 2 jam).')

# 21. pembayaran kedaluwarsa (batal otomatis)
write('email-new-payment-expired.html', 'Pesanan ' + SO + ' dibatalkan', 'Pembayaran melewati batas waktu, jadi pesanan dibatalkan otomatis. Tidak ada biaya yang dikenakan.',
    hero('declined', 'Pesanan dibatalkan', 'Pembayaran melewati batas waktu', 'Kami belum menerima pembayaran pesanan <b>' + SO + '</b> sampai <b>Kamis, 15 Oktober 2026, 11.40 WIB</b>, jadi pesanan dibatalkan otomatis.', 'r')
    + note('Tidak ada biaya yang dikenakan untuk pesanan ini. Jika Anda telanjur membayar setelah batas waktu, dana akan dikembalikan ke sumber pembayaran dalam 3&ndash;7 hari kerja.', 'm', 'Tentang pembayaran')
    + button('Beli lagi', 'cart.html')
    + order_block(earn=None)
    + signoff(), comment='[BARU 18 Des 2026] Pesanan kedaluwarsa: invoice Xendit tidak dibayar sampai batas waktu (status "Kedaluwarsa" di detail-pembelian).')

# 22. pesanan dibatalkan oleh pelanggan
write('email-new-order-cancelled.html', 'Pesanan ' + SO + ' dibatalkan', 'Pesanan dibatalkan sesuai permintaan Anda. Tagihan tidak perlu dibayar.',
    hero('declined', 'Pesanan dibatalkan', 'Pesanan Anda sudah dibatalkan', 'Pesanan <b>' + SO + '</b> dibatalkan sesuai permintaan Anda pada <b>Rabu, 14 Oktober 2026, 13.10 WIB</b>.', 'r')
    + box(kv([('No. pesanan', SO), ('Alasan', 'Ingin mengubah produk atau jumlah'), ('Total pesanan', rp(8239000))]))
    + note('Tagihan Virtual Account BCA tidak perlu dibayar. Bila Anda sudah terlanjur membayar, dana dikembalikan <b>3&ndash;7 hari kerja</b> ke sumber pembayaran.', 'm', 'Tentang pembayaran')
    + button('Beli lagi', 'cart.html') + button('Lihat detail pesanan', DETAIL, 'secondary', '10px 0 0')
    + order_block(earn=None)
    + signoff(OLD_TEAM), comment='[BARU 18 Des 2026] Pesanan dibatalkan pelanggan lewat "Batalkan pesanan" di detail-pembelian (hanya sebelum diproses).')

# 23. klaim diterima
CLAIM = 'CL-204817'
write('email-new-claim-received.html', 'Klaim ' + CLAIM + ' kami terima', 'Klaim untuk pesanan ' + SO + ' sedang diverifikasi. Tim Toffin menghubungi Anda via WhatsApp maksimal 1x24 jam.',
    hero('pending', 'Klaim diterima', 'Klaim Anda sedang kami verifikasi', 'Terima kasih sudah melapor. Klaim untuk pesanan <b>' + SO + '</b> sudah kami terima.')
    + box(kv([('No. klaim', CLAIM), ('Jenis klaim', 'Barang rusak / cacat'), ('Produk', 'Eureka Mignon Zero 65 mm'), ('Diajukan', 'Sabtu, 17 Oktober 2026, 16.05 WIB'), ('Lampiran', 'Video unboxing')]))
    + section('Langkah selanjutnya')
    + numbered(['Tim Toffin memeriksa video unboxing dan data pesanan Anda.', 'Kami menghubungi Anda lewat <b>WhatsApp maksimal 1x24 jam</b>.', 'Hasil klaim kami kirim lewat email ini juga.'])
    + button('Lihat status klaim', DETAIL)
    + note('Simpan barang, kemasan, dan seluruh kelengkapannya sampai klaim selesai.', 'o')
    + signoff(OLD_TEAM), comment='[BARU 18 Des 2026] Klaim diajukan pelanggan dari detail-pembelian (maks. 1x24 jam setelah pesanan diterima).')

# 24. klaim disetujui
write('email-new-claim-approved.html', 'Klaim ' + CLAIM + ' disetujui', 'Klaim Anda disetujui. Barang pengganti kami kirim setelah barang lama dijemput kurir.',
    hero('verified', 'Klaim disetujui', 'Klaim Anda kami setujui', 'Kami minta maaf atas kendala pada pesanan <b>' + SO + '</b>. Setelah kami periksa, klaim <b>' + CLAIM + '</b> disetujui.', 'g')
    + box(kv([('No. klaim', CLAIM), ('Produk', 'Eureka Mignon Zero 65 mm'), ('Penyelesaian', 'Tukar barang baru'), ('Biaya', 'Ditanggung Toffin')]))
    + section('Langkah selanjutnya')
    + numbered(['Kemas barang beserta seluruh kelengkapannya di kemasan asli.', 'Kurir menjemput barang di alamat pengiriman pada <b>Senin, 19 Oktober 2026</b>.', 'Barang pengganti dikirim setelah barang lama kami terima.'])
    + button('Lihat detail pesanan', DETAIL)
    + signoff(OLD_TEAM), comment='[BARU 18 Des 2026] Hasil klaim: disetujui. "Penyelesaian" bisa: tukar barang baru, kirim kekurangan, atau pengembalian dana (3-7 hari kerja).')

# 25. klaim ditolak
write('email-new-claim-declined.html', 'Klaim ' + CLAIM + ' belum bisa disetujui', 'Setelah kami periksa, klaim Anda belum bisa kami setujui. Lihat alasannya di email ini.',
    hero('declined', 'Klaim belum disetujui', 'Klaim Anda belum bisa kami setujui', 'Terima kasih sudah menunggu. Klaim <b>' + CLAIM + '</b> untuk pesanan <b>' + SO + '</b> sudah kami periksa.', 'r')
    + note('Video unboxing tidak memperlihatkan paket dalam keadaan tersegel sejak awal, sehingga kerusakan tidak dapat kami pastikan terjadi saat pengiriman.', 'r', 'Alasan')
    + p('Bila Anda memiliki bukti tambahan, kirimkan kepada tim Toffin lewat WhatsApp dengan menyebut nomor klaim. Kami akan meninjau kembali klaim Anda.')
    + button('Hubungi tim Toffin', WA, 'secondary')
    + signoff(OLD_TEAM), comment='[BARU 18 Des 2026] Hasil klaim: ditolak, dengan alasan.')

# 26. kata sandi berhasil diubah
write('email-new-password-changed.html', 'Kata sandi akun Toffin Anda sudah diubah', 'Kata sandi akun Anda berhasil diubah. Jika bukan Anda, segera amankan akun.',
    hero('password', 'Keamanan akun', 'Kata sandi Anda berhasil diubah', 'Kata sandi akun <b>rendi@toffin.id</b> diubah pada <b>Rabu, 14 Oktober 2026, 10.02 WIB</b>.', 'g')
    + button('Masuk ke akun', 'login.html')
    + note('Jika Anda tidak mengubah kata sandi, segera atur ulang lewat <b>Lupa kata sandi</b> di halaman masuk, lalu hubungi tim Toffin lewat WhatsApp.', 'r', 'Bukan Anda?')
    + signoff(), comment='[BARU 18 Des 2026] Konfirmasi keamanan setelah kata sandi diubah (lewat tautan lupa kata sandi atau Ubah Kata Sandi di Akun saya).')

# 27. akun dihapus
write('email-new-account-deleted.html', 'Akun Toffin Anda sudah dihapus', 'Akun Anda sudah dihapus permanen sesuai permintaan Anda.',
    hero('admin', 'Akun dihapus', 'Akun Anda sudah dihapus', 'Akun <b>rendi@toffin.id</b> dihapus permanen sesuai permintaan Anda pada <b>Rabu, 14 Oktober 2026, 15.40 WIB</b>.')
    + bullets(['Riwayat pesanan, alamat, dan Toffin Rewards tidak dapat diakses lagi', 'Point dan kupon yang tersisa hangus', 'Anda tidak lagi menerima email dari shop.toffin.id'], '&bull;', ORD)
    + p('Terima kasih sudah berbelanja di Toffin. Anda bisa mendaftar kembali kapan saja.')
    + button('Daftar akun baru', 'register.html', 'secondary')
    + note('Jika Anda tidak meminta penghapusan akun, segera hubungi tim Toffin.', 'r', 'Bukan Anda?')
    + signoff(), audience='Anda menerima email ini sebagai konfirmasi penghapusan akun di shop.toffin.id.', comment='[BARU 18 Des 2026] Konfirmasi Hapus Akun (my-account, Profil & Keamanan). Email terakhir yang dikirim ke alamat ini.')

# 28. selamat datang (akun aktif)
write('email-new-welcome.html', 'Selamat datang di Toffin', 'Akun Anda sudah aktif. Lengkapi Verifikasi ID supaya faktur pajak bisa diterbitkan.',
    hero('verified', 'Akun aktif', 'Selamat datang di Toffin', 'Halo <b>Rendi Bagus</b>, email Anda sudah terverifikasi dan akun <b>rendi@toffin.id</b> siap dipakai.', 'g')
    + section('Yang bisa Anda lakukan')
    + bullets(['Belanja mesin, grinder, dan bahan F&amp;B dari distributor Toffin terdekat', 'Kumpulkan Toffin Point di setiap transaksi dan pakai kupon belanja', 'Ikuti flash sale dan pesan ulang produk favorit dengan cepat'])
    + button('Mulai belanja', 'index.html')
    + note('Lengkapi data KTP atau NPWP di <b>Akun saya &rsaquo; Profil &amp; Keamanan</b> supaya faktur pajak dapat diterbitkan atas nama Anda atau usaha Anda.', 'o', 'Lengkapi Verifikasi ID')
    + button('Lengkapi Verifikasi ID', 'my-account.html#profil', 'secondary', '14px 0 0')
    + signoff(), comment='[BARU 18 Des 2026] Selamat datang: dikirim setelah OTP pendaftaran / Existing User berhasil (akun aktif).')

# 29. data KTP/NPWP diterima, menunggu verifikasi
write('email-new-verify-submitted.html', 'Data KTP/NPWP Anda kami terima', 'Data identitas Anda sedang kami periksa. Hasilnya kami kirim lewat email.',
    hero('verify', 'Verifikasi ID', 'Data identitas Anda sedang kami periksa', 'Terima kasih sudah melengkapi data identitas. Kami akan memeriksa kecocokan data dengan dokumen yang Anda unggah.')
    + box(kv([('Dokumen', 'KTP &amp; NPWP'), ('Dikirim', 'Rabu, 14 Oktober 2026, 09.15 WIB')]))
    + p('Hasil verifikasi kami kirim lewat email.')
    + button('Lihat status verifikasi', 'my-account.html#profil')
    + note('Jika Anda tidak mengirim data ini, segera hubungi tim Toffin.', 'm', 'Bukan Anda?')
    + signoff(), comment='[BARU 18 Des 2026] Data KTP/NPWP dikirim pelanggan, menunggu verifikasi admin (pasangan email-verify-admin). Baris "Perkiraan selesai" dihapus (30 Des 2026).')
print('ok')
