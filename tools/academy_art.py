#!/usr/bin/env python3
"""Draws the Staff Academy's instructional illustrations (SVG).

Every picture made here is a drawn instructional example, not a photo, and
says so in its footer. Re-run after editing:  python3 tools/academy_art.py
Output: img/academy/*.svg
"""
import os
from xml.sax.saxutils import escape

OUT = os.path.join(os.path.dirname(__file__), '..', 'img', 'academy')
NAVY, TEAL, TURQ, SEA, SAND, WHITE, INK, MUTED = '#0B2545', '#087E80', '#14B8C4', '#CDEFF3', '#F3E9D8', '#FFFFFF', '#13232F', '#5B6B73'
GOOD, BAD, GOLD, CORAL, GREY = '#1B7F4B', '#C62828', '#E6B942', '#E8735A', '#9AA7AD'
FONT = "font-family=\"-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif\""


def svg(name, title, desc, body, h=600, w=800, legend=None, badge=None, caption=None):
    parts = []
    lh = 0
    if legend:
        rows = (len(legend) + 1) // 2
        lh = rows * 34 + 24
    total = h + lh + 34
    parts.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {total}" role="img" aria-labelledby="t d" {FONT}>')
    parts.append(f'<title id="t">{escape(title)}</title><desc id="d">{escape(desc)}</desc>')
    parts.append(f'<rect width="{w}" height="{total}" fill="{WHITE}"/>')
    parts.append(body)
    if badge:
        col = GOOD if badge == 'good' else BAD
        sym = '<path d="M-14 0 l9 10 l19 -22" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' if badge == 'good' else \
              '<path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'
        word = 'CORRECT' if badge == 'good' else 'WRONG'
        parts.append(f'<g transform="translate(52 52)"><circle r="34" fill="{col}"/>{sym}</g>'
                     f'<rect x="96" y="32" width="{len(word)*17+28}" height="40" rx="20" fill="{col}"/>'
                     f'<text x="110" y="60" font-size="22" font-weight="800" fill="#fff" letter-spacing="1">{word}</text>')
    if caption:
        parts.append(f'<text x="{w/2}" y="{h-18}" text-anchor="middle" font-size="24" font-weight="700" fill="{INK}">{escape(caption)}</text>')
    if legend:
        y0 = h + 10
        parts.append(f'<rect x="16" y="{y0}" width="{w-32}" height="{lh-10}" rx="14" fill="#F4F8F9"/>')
        half = (len(legend) + 1) // 2
        for i, item in enumerate(legend):
            col_i, row = (0, i) if i < half else (1, i - half)
            x = 40 + col_i * (w / 2 - 10)
            y = y0 + 30 + row * 34
            parts.append(f'<circle cx="{x}" cy="{y-7}" r="13" fill="{NAVY}"/><text x="{x}" y="{y-1}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">{i+1}</text>')
            parts.append(f'<text x="{x+22}" y="{y-1}" font-size="19" fill="{INK}">{escape(item)}</text>')
    parts.append(f'<text x="{w-14}" y="{total-12}" text-anchor="end" font-size="14" fill="{MUTED}">Instructional illustration · not a photo · Aquatic Paradise Rentals</text>')
    parts.append('</svg>')
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, name + '.svg'), 'w') as f:
        f.write('\n'.join(parts))


def callout(n, px, py, cx, cy):
    return (f'<line x1="{px}" y1="{py}" x2="{cx}" y2="{cy}" stroke="{NAVY}" stroke-width="2.5"/>'
            f'<circle cx="{px}" cy="{py}" r="5" fill="{NAVY}"/>'
            f'<circle cx="{cx}" cy="{cy}" r="17" fill="{NAVY}" stroke="#fff" stroke-width="3"/>'
            f'<text x="{cx}" y="{cy+6}" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">{n}</text>')


def label(x, y, text, size=20, col=INK, anchor='middle', weight=700):
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" font-weight="{weight}" fill="{col}">{escape(text)}</text>'


def board_top(x, y, L, W, fill=TURQ, deck=WHITE):
    """Board seen from above, nose to the right. (x,y) = tail-left corner."""
    r = W / 2
    p = (f'M{x+20},{y} L{x+L-r*1.6},{y} C{x+L-r*0.4},{y} {x+L},{y+r*0.55} {x+L},{y+r} '
         f'C{x+L},{y+r*1.45} {x+L-r*0.4},{y+W} {x+L-r*1.6},{y+W} L{x+20},{y+W} Q{x},{y+W} {x},{y+W-20} L{x},{y+20} Q{x},{y} {x+20},{y} Z')
    s = f'<path d="{p}" fill="{fill}" stroke="{NAVY}" stroke-width="3"/>'
    s += f'<rect x="{x+L*0.12}" y="{y+W*0.18}" width="{L*0.42}" height="{W*0.64}" rx="14" fill="{deck}" opacity=".9"/>'
    for i in range(6):
        xx = x + L * 0.14 + i * L * 0.065
        s += f'<line x1="{xx}" y1="{y+W*0.24}" x2="{xx}" y2="{y+W*0.76}" stroke="{SEA}" stroke-width="3"/>'
    return s


def board_side(x, y, L, T=26, fill=TURQ, fin=True):
    p = f'M{x+12},{y} L{x+L-60},{y} Q{x+L},{y} {x+L},{y-18} L{x+L-6},{y-16} Q{x+L-20},{y+T} {x+L-80},{y+T} L{x+12},{y+T} Q{x},{y+T} {x},{y+T-12} L{x},{y+12} Q{x},{y} {x+12},{y} Z'
    s = f'<path d="{p}" fill="{fill}" stroke="{NAVY}" stroke-width="3"/>'
    if fin:
        s += f'<path d="M{x+30},{y+T} L{x+48},{y+T+52} L{x+70},{y+T+52} L{x+82},{y+T} Z" fill="{NAVY}"/>'
    return s


def person(cx, by, s=1.0, shirt=CORAL, skin='#8D5B3E', vest=None, vest_loose=False, arms='down', face='smile'):
    """Simple friendly figure standing on baseline by."""
    h = 180 * s
    head_r = 22 * s
    hy = by - h + head_r
    body_top = hy + head_r + 4 * s
    out = []
    out.append(f'<rect x="{cx-14*s}" y="{by-70*s}" width="{11*s}" height="{70*s}" rx="{5*s}" fill="{NAVY}"/>')
    out.append(f'<rect x="{cx+3*s}" y="{by-70*s}" width="{11*s}" height="{70*s}" rx="{5*s}" fill="{NAVY}"/>')
    out.append(f'<rect x="{cx-26*s}" y="{body_top}" width="{52*s}" height="{82*s}" rx="{18*s}" fill="{shirt}"/>')
    if arms == 'down':
        out.append(f'<path d="M{cx-24*s},{body_top+10*s} L{cx-38*s},{body_top+72*s}" stroke="{skin}" stroke-width="{10*s}" stroke-linecap="round"/>')
        out.append(f'<path d="M{cx+24*s},{body_top+10*s} L{cx+38*s},{body_top+72*s}" stroke="{skin}" stroke-width="{10*s}" stroke-linecap="round"/>')
    elif arms == 'up':
        out.append(f'<path d="M{cx-24*s},{body_top+12*s} L{cx-52*s},{body_top-46*s}" stroke="{skin}" stroke-width="{10*s}" stroke-linecap="round"/>')
        out.append(f'<path d="M{cx+24*s},{body_top+12*s} L{cx+52*s},{body_top-46*s}" stroke="{skin}" stroke-width="{10*s}" stroke-linecap="round"/>')
    elif arms == 'point':
        out.append(f'<path d="M{cx-24*s},{body_top+10*s} L{cx-38*s},{body_top+72*s}" stroke="{skin}" stroke-width="{10*s}" stroke-linecap="round"/>')
        out.append(f'<path d="M{cx+24*s},{body_top+12*s} L{cx+74*s},{body_top+6*s}" stroke="{skin}" stroke-width="{10*s}" stroke-linecap="round"/>')
    elif arms == 'phone':
        out.append(f'<path d="M{cx-24*s},{body_top+10*s} L{cx-38*s},{body_top+72*s}" stroke="{skin}" stroke-width="{10*s}" stroke-linecap="round"/>')
        out.append(f'<path d="M{cx+22*s},{body_top+12*s} L{cx+16*s},{body_top+40*s} L{cx+2*s},{body_top-2*s}" stroke="{skin}" stroke-width="{10*s}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>')
        out.append(f'<rect x="{cx-10*s}" y="{body_top-28*s}" width="{16*s}" height="{28*s}" rx="{3*s}" fill="{INK}"/>')
    if vest:
        vy = body_top + (-34 * s if vest_loose else 0)
        vh = 70 * s
        out.append(f'<rect x="{cx-30*s}" y="{vy}" width="{60*s}" height="{vh}" rx="{14*s}" fill="{vest}" stroke="{NAVY}" stroke-width="{2.5*s}"/>')
        out.append(f'<line x1="{cx}" y1="{vy+4*s}" x2="{cx}" y2="{vy+vh-4*s}" stroke="{NAVY}" stroke-width="{2*s}"/>')
        for k in (0.35, 0.7):
            out.append(f'<rect x="{cx-9*s}" y="{vy+vh*k-5*s}" width="{18*s}" height="{10*s}" rx="{2*s}" fill="{INK}"/>')
    out.append(f'<circle cx="{cx}" cy="{hy}" r="{head_r}" fill="{skin}"/>')
    out.append(f'<circle cx="{cx-8*s}" cy="{hy-3*s}" r="{2.6*s}" fill="{INK}"/><circle cx="{cx+8*s}" cy="{hy-3*s}" r="{2.6*s}" fill="{INK}"/>')
    if face == 'smile':
        out.append(f'<path d="M{cx-9*s},{hy+7*s} Q{cx},{hy+15*s} {cx+9*s},{hy+7*s}" stroke="{INK}" stroke-width="{2.5*s}" fill="none" stroke-linecap="round"/>')
    elif face == 'flat':
        out.append(f'<line x1="{cx-8*s}" y1="{hy+10*s}" x2="{cx+8*s}" y2="{hy+10*s}" stroke="{INK}" stroke-width="{2.5*s}" stroke-linecap="round"/>')
    else:
        out.append(f'<path d="M{cx-9*s},{hy+13*s} Q{cx},{hy+5*s} {cx+9*s},{hy+13*s}" stroke="{INK}" stroke-width="{2.5*s}" fill="none" stroke-linecap="round"/>')
    return ''.join(out)


def bubble(x, y, w, h, text, tail='left', fill=WHITE, size=19):
    tx = x + 30 if tail == 'left' else x + w - 30
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="16" fill="{fill}" stroke="{NAVY}" stroke-width="2.5"/>'
    s += f'<path d="M{tx-10},{y+h-1} L{tx},{y+h+22} L{tx+12},{y+h-1}" fill="{fill}" stroke="{NAVY}" stroke-width="2.5" stroke-linejoin="round"/>'
    s += f'<rect x="{tx-12}" y="{y+h-4}" width="26" height="6" fill="{fill}"/>'
    lines = text.split('\n')
    for i, ln in enumerate(lines):
        s += label(x + w / 2, y + 30 + i * (size + 6), ln, size, INK, 'middle', 600)
    return s


def sea(y, w=800, h=200):
    s = f'<rect x="0" y="{y}" width="{w}" height="{h}" fill="{SEA}"/>'
    for i in range(0, w, 80):
        s += f'<path d="M{i},{y+18} q20,-10 40,0 t40,0" stroke="#9ED8E0" stroke-width="3" fill="none"/>'
    return s


def sun(x, y, r=34):
    s = f'<circle cx="{x}" cy="{y}" r="{r}" fill="{GOLD}"/>'
    for a in range(0, 360, 45):
        import math
        dx, dy = math.cos(math.radians(a)), math.sin(math.radians(a))
        s += f'<line x1="{x+dx*(r+8)}" y1="{y+dy*(r+8)}" x2="{x+dx*(r+22)}" y2="{y+dy*(r+22)}" stroke="{GOLD}" stroke-width="5" stroke-linecap="round"/>'
    return s


def card(x, y, w, h, title, rows, ticks, signature=True, photo=True, title_col=NAVY):
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="16" fill="#fff" stroke="{NAVY}" stroke-width="3"/>'
    s += f'<rect x="{x}" y="{y}" width="{w}" height="56" rx="16" fill="{title_col}"/><rect x="{x}" y="{y+40}" width="{w}" height="16" fill="{title_col}"/>'
    s += label(x + 24, y + 37, title, 22, '#fff', 'start', 800)
    for i, (r, ok) in enumerate(zip(rows, ticks)):
        yy = y + 96 + i * 46
        box = f'<rect x="{x+24}" y="{yy-22}" width="28" height="28" rx="6" fill="#fff" stroke="{NAVY}" stroke-width="2.5"/>'
        if ok:
            box += f'<path d="M{x+30},{yy-8} l6,7 l12,-14" stroke="{GOOD}" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
        else:
            box += f'<path d="M{x+31},{yy-15} l14,14 M{x+45},{yy-15} l-14,14" stroke="{BAD}" stroke-width="4" stroke-linecap="round"/>'
        s += box + label(x + 66, yy, r, 20, INK if ok else BAD, 'start', 600)
    return s


# ─────────────────────────── DIAGRAMS ───────────────────────────

def dg_isup():
    b = label(400, 44, 'Inflatable paddleboard — top and side', 26, NAVY, 'middle', 800)
    b += board_top(70, 90, 660, 170)
    b += f'<circle cx="135" cy="175" r="16" fill="#fff" stroke="{NAVY}" stroke-width="3"/><circle cx="135" cy="175" r="6" fill="{GOLD}"/>'
    b += f'<path d="M370,128 q14,-18 28,0" fill="none" stroke="{NAVY}" stroke-width="7" stroke-linecap="round"/>'
    for xx in (590, 650):
        b += f'<path d="M{xx},120 L{xx+30},165 L{xx},210" fill="none" stroke="{NAVY}" stroke-width="3"/>'
    for (dx, dy) in ((560, 112), (560, 238), (690, 140), (690, 210)):
        b += f'<circle cx="{dx}" cy="{dy}" r="8" fill="none" stroke="{NAVY}" stroke-width="4"/>'
    b += f'<circle cx="92" cy="175" r="7" fill="{NAVY}"/>'
    b += board_side(70, 360, 660)
    b += f'<rect x="95" y="386" width="10" height="8" fill="{NAVY}"/>'
    b += callout(1, 726, 175, 760, 300) + callout(2, 74, 120, 40, 300) + callout(3, 300, 175, 300, 300)
    b += callout(4, 384, 120, 430, 70) + callout(5, 620, 165, 640, 70) + callout(6, 560, 112, 520, 70)
    b += callout(7, 135, 175, 170, 70) + callout(8, 78, 393, 30, 470) + callout(9, 58, 438, 100, 540)
    b += callout(10, 92, 175, 70, 70) + callout(11, 400, 386, 400, 470)
    legend = ['Nose (front)', 'Tail (back)', 'Deck pad — stand here', 'Carry handle', 'Bungee cords', 'D-rings (clip points)',
              'Valve', 'Fin box', 'Fin', 'Leash plug', 'Rails (sides)']
    svg('dg-isup', 'Inflatable paddleboard diagram', 'Top and side view of an inflatable paddleboard with its parts numbered.', b, 580, legend=legend)


def dg_valve():
    b = label(400, 44, 'Board valve — pin UP is closed, pin DOWN is open', 26, NAVY, 'middle', 800)
    for i, (cx, up) in enumerate(((220, True), (580, False))):
        b += f'<circle cx="{cx}" cy="250" r="120" fill="#EEF4F5" stroke="{NAVY}" stroke-width="4"/>'
        b += f'<circle cx="{cx}" cy="250" r="78" fill="#fff" stroke="{NAVY}" stroke-width="4"/>'
        b += f'<circle cx="{cx}" cy="250" r="28" fill="{GOLD if up else "#C9A23A"}" stroke="{NAVY}" stroke-width="4"/>'
        if up:
            b += f'<rect x="{cx-8}" y="190" width="16" height="40" rx="4" fill="{NAVY}"/>'
            b += f'<path d="M{cx},140 l-18,24 h36 z" fill="{GOOD}"/>'
        else:
            b += f'<rect x="{cx-30}" y="242" width="60" height="16" rx="4" fill="{NAVY}"/>'
            b += f'<path d="M{cx},372 l-18,-24 h36 z" fill="{BAD}"/>'
        b += label(cx, 410, 'PIN UP = CLOSED' if up else 'PIN DOWN = OPEN', 24, GOOD if up else BAD, 'middle', 800)
        b += label(cx, 444, 'Use when inflating' if up else 'Use when deflating', 20, MUTED, 'middle', 600)
    b += label(400, 500, 'Push the pin and turn it to switch. Check it before you pump.', 22, INK, 'middle', 600)
    svg('dg-valve', 'Board valve positions', 'A board valve shown twice: pin up meaning closed for inflating, and pin down meaning open for deflating.', b, 540)


def dg_pump():
    b = label(400, 44, 'Hand pump', 26, NAVY, 'middle', 800)
    b += f'<rect x="300" y="160" width="70" height="300" rx="16" fill="{GREY}" stroke="{NAVY}" stroke-width="3"/>'
    b += f'<rect x="325" y="100" width="20" height="70" fill="{NAVY}"/><rect x="230" y="84" width="210" height="28" rx="14" fill="{NAVY}"/>'
    b += f'<rect x="220" y="460" width="230" height="22" rx="8" fill="{NAVY}"/>'
    b += f'<circle cx="335" cy="250" r="34" fill="#fff" stroke="{NAVY}" stroke-width="4"/><line x1="335" y1="250" x2="352" y2="232" stroke="{BAD}" stroke-width="4"/>'
    b += f'<path d="M370,420 C480,430 520,300 600,300" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
    b += f'<rect x="596" y="286" width="56" height="30" rx="8" fill="{TEAL}" stroke="{NAVY}" stroke-width="3"/>'
    b += callout(1, 335, 98, 170, 98) + callout(2, 300, 360, 200, 360) + callout(3, 335, 250, 200, 250) + callout(4, 480, 400, 520, 470) + callout(5, 652, 300, 700, 230) + callout(6, 440, 470, 560, 520)
    legend = ['Handle', 'Barrel', 'Pressure gauge', 'Hose', 'Valve adapter — screws onto the board', 'Base / foot plates']
    svg('dg-pump', 'Hand pump diagram', 'A hand pump with handle, barrel, pressure gauge, hose, valve adapter and base numbered.', b, 560, legend=legend)


def dg_paddle():
    b = label(400, 44, 'Paddles', 26, NAVY, 'middle', 800)
    b += label(150, 90, 'Paddleboard paddle', 22, TEAL)
    b += f'<rect x="210" y="120" width="18" height="330" rx="8" fill="{INK}"/><rect x="180" y="110" width="78" height="20" rx="10" fill="{INK}"/>'
    b += f'<rect x="200" y="280" width="38" height="28" rx="6" fill="{GOLD}" stroke="{NAVY}" stroke-width="2"/>'
    b += f'<path d="M219,440 C180,450 176,520 186,560 L252,560 C262,520 258,450 219,440 Z" fill="{TURQ}" stroke="{NAVY}" stroke-width="3"/>'
    b += callout(1, 219, 520, 120, 520) + callout(2, 219, 200, 120, 200) + callout(3, 238, 294, 320, 294) + callout(4, 219, 112, 330, 150)
    b += label(705, 90, 'Kayak paddle', 22, TEAL)
    b += f'<rect x="580" y="170" width="18" height="320" rx="8" fill="{INK}"/>'
    for yy, flip in ((120, 1), (540, -1)):
        b += f'<path d="M589,{yy+flip*55} C560,{yy+flip*40} 556,{yy-flip*10} 566,{yy-flip*40} L612,{yy-flip*40} C622,{yy-flip*10} 618,{yy+flip*40} 589,{yy+flip*55} Z" fill="{TURQ}" stroke="{NAVY}" stroke-width="3"/>'
    b += f'<rect x="572" y="318" width="34" height="24" rx="5" fill="{GOLD}" stroke="{NAVY}" stroke-width="2"/>'
    b += callout(5, 606, 330, 690, 330)
    legend = ['Blade', 'Shaft', 'Length clamp — lock it', 'Handle (T-grip)', 'Joint — must click together']
    svg('dg-paddle', 'Paddle diagram', 'A paddleboard paddle and a two-bladed kayak paddle with blade, shaft, clamp, handle and joint numbered.', b, 600, legend=legend)


def dg_seat():
    b = label(400, 44, 'Clip-on kayak seat on a paddleboard', 26, NAVY, 'middle', 800)
    b += board_top(60, 220, 680, 170)
    b += f'<rect x="300" y="250" width="150" height="110" rx="20" fill="{NAVY}"/><rect x="290" y="236" width="40" height="138" rx="14" fill="{TEAL}" stroke="{NAVY}" stroke-width="3"/>'
    for (sx, sy, dx, dy) in ((450, 262, 520, 236), (450, 348, 520, 374), (300, 262, 230, 236), (300, 348, 230, 374)):
        b += f'<line x1="{sx}" y1="{sy}" x2="{dx}" y2="{dy}" stroke="{INK}" stroke-width="5"/><circle cx="{dx}" cy="{dy}" r="9" fill="none" stroke="{NAVY}" stroke-width="4"/>'
    b += callout(1, 390, 305, 390, 150) + callout(2, 310, 250, 250, 150) + callout(3, 485, 250, 540, 150) + callout(4, 265, 362, 220, 470) + callout(5, 520, 374, 560, 470) + callout(6, 230, 236, 120, 150)
    legend = ['Seat pad', 'Backrest — towards the tail', 'Front straps', 'Back straps', 'Clips', 'Board D-rings']
    svg('dg-seat', 'Kayak seat diagram', 'A clip-on seat strapped to the four D-rings of a paddleboard, parts numbered.', b, 520, legend=legend)


def dg_kayak():
    b = label(400, 44, 'Sit-on-top kayak', 26, NAVY, 'middle', 800)
    b += f'<path d="M60,260 C160,170 640,170 740,260 C640,350 160,350 60,260 Z" fill="{TEAL}" stroke="{NAVY}" stroke-width="3"/>'
    b += f'<rect x="330" y="225" width="120" height="70" rx="22" fill="{NAVY}"/>'
    for xx in (480, 520, 560):
        b += f'<rect x="{xx}" y="232" width="22" height="56" rx="8" fill="#0A5C5E"/>'
    for (hx, hy) in ((300, 300), (470, 222), (360, 220)):
        b += f'<circle cx="{hx}" cy="{hy}" r="6" fill="{INK}"/>'
    b += f'<ellipse cx="190" cy="260" rx="44" ry="26" fill="#0A5C5E" stroke="{NAVY}" stroke-width="2"/>'
    b += f'<path d="M50,250 q-16,10 0,20 M750,250 q16,10 0,20" stroke="{INK}" stroke-width="6" fill="none"/>'
    b += callout(1, 730, 260, 740, 130) + callout(2, 70, 260, 60, 130) + callout(3, 390, 260, 390, 130) + callout(4, 530, 260, 560, 130)
    b += callout(5, 300, 300, 300, 400) + callout(6, 752, 262, 690, 400) + callout(7, 190, 260, 170, 400)
    legend = ['Bow (front)', 'Stern (back)', 'Seat', 'Foot wells — set to leg length', 'Scupper holes (drain)', 'Carry handles', 'Hatch (if fitted)']
    svg('dg-kayak', 'Kayak diagram', 'A sit-on-top kayak from above with bow, stern, seat, foot wells, drain holes, handles and hatch numbered.', b, 460, legend=legend)


def dg_snorkel():
    b = label(400, 44, 'Snorkel set: mask, snorkel, fin', 26, NAVY, 'middle', 800)
    b += f'<path d="M80,170 C80,120 300,120 300,170 L300,250 C300,290 230,300 190,270 C150,300 80,290 80,250 Z" fill="{TURQ}" stroke="{NAVY}" stroke-width="3"/>'
    b += f'<path d="M100,175 C100,140 280,140 280,175 L280,240 C280,268 230,276 190,252 C150,276 100,268 100,240 Z" fill="#E9FAFC" stroke="{NAVY}" stroke-width="2"/>'
    b += f'<path d="M80,200 C20,200 20,230 40,240 M300,200 C360,200 360,230 340,240" stroke="{INK}" stroke-width="10" fill="none" stroke-linecap="round"/>'
    b += f'<rect x="330" y="80" width="18" height="230" rx="9" fill="{TURQ}" stroke="{NAVY}" stroke-width="3"/>'
    b += f'<path d="M339,310 C339,350 300,360 280,345" stroke="{TURQ}" stroke-width="18" fill="none" stroke-linecap="round"/>'
    b += f'<rect x="262" y="336" width="30" height="20" rx="6" fill="{NAVY}"/><rect x="326" y="70" width="26" height="20" rx="6" fill="{NAVY}"/>'
    b += f'<rect x="324" y="192" width="30" height="14" rx="4" fill="{INK}"/>'
    b += f'<path d="M500,420 L520,140 C560,100 640,100 680,140 L700,420 C700,470 500,470 500,420 Z" fill="{NAVY}"/>'
    b += f'<path d="M540,180 C560,150 640,150 660,180 L650,250 L550,250 Z" fill="#2E4A6B"/>'
    b += f'<path d="M548,250 C520,290 540,320 600,300 C660,320 680,290 652,250" stroke="{INK}" stroke-width="8" fill="none"/>'
    b += callout(1, 190, 200, 140, 100) + callout(2, 92, 250, 60, 340) + callout(3, 40, 236, 40, 120) + callout(4, 276, 346, 220, 420)
    b += callout(5, 339, 82, 420, 80) + callout(6, 339, 199, 430, 200) + callout(7, 600, 200, 760, 200) + callout(8, 600, 380, 760, 380) + callout(9, 548, 280, 450, 300)
    legend = ['Lens', 'Skirt (soft seal)', 'Strap', 'Mouthpiece', 'Snorkel top', 'Keeper clip', 'Fin foot pocket', 'Fin blade', 'Heel strap']
    svg('dg-snorkel', 'Snorkel set diagram', 'A mask, snorkel and fin with lens, skirt, strap, mouthpiece, top, keeper, foot pocket, blade and heel strap numbered.', b, 500, legend=legend)


def dg_float():
    b = label(400, 44, 'Floating tube and floating lounge chair', 26, NAVY, 'middle', 800)
    b += f'<circle cx="210" cy="260" r="140" fill="{TURQ}" stroke="{NAVY}" stroke-width="3"/><circle cx="210" cy="260" r="58" fill="#fff" stroke="{NAVY}" stroke-width="3"/>'
    b += f'<path d="M170,260 h80 M170,240 h80 M170,280 h80" stroke="{GREY}" stroke-width="3"/>'
    b += f'<path d="M120,140 q20,-50 60,-30" stroke="{INK}" stroke-width="7" fill="none"/><circle cx="330" cy="300" r="10" fill="#fff" stroke="{NAVY}" stroke-width="3"/>'
    b += f'<rect x="440" y="150" width="300" height="230" rx="40" fill="{TURQ}" stroke="{NAVY}" stroke-width="3"/>'
    b += f'<rect x="490" y="190" width="200" height="150" rx="16" fill="#fff" stroke="{NAVY}" stroke-width="2"/>'
    for yy in range(205, 340, 18):
        b += f'<line x1="500" y1="{yy}" x2="680" y2="{yy}" stroke="{GREY}" stroke-width="2"/>'
    b += f'<rect x="700" y="170" width="34" height="190" rx="16" fill="{TEAL}" stroke="{NAVY}" stroke-width="3"/><circle cx="460" cy="360" r="10" fill="#fff" stroke="{NAVY}" stroke-width="3"/>'
    b += callout(1, 100, 300, 50, 420) + callout(2, 330, 300, 380, 420) + callout(3, 150, 120, 80, 100) + callout(4, 210, 260, 210, 440)
    b += callout(5, 717, 260, 770, 120) + callout(6, 590, 265, 590, 440) + callout(7, 460, 360, 470, 440)
    legend = ['Air chamber', 'Valve — push plug fully in', 'Handle', 'Mesh seat', 'Headrest', 'Mesh bed', 'Valve']
    svg('dg-float', 'Float diagram', 'A floating tube and a floating lounge chair with air chambers, valves, handles, mesh seat, headrest and mesh bed numbered.', b, 470, legend=legend)


def dg_games():
    b = label(400, 44, 'Beach paddle game set', 26, NAVY, 'middle', 800)
    for cx in (260, 520):
        b += f'<ellipse cx="{cx}" cy="220" rx="100" ry="110" fill="{GOLD}" stroke="{NAVY}" stroke-width="3"/>'
        b += f'<rect x="{cx-16}" y="320" width="32" height="110" rx="12" fill="{INK}"/>'
    b += f'<circle cx="680" cy="380" r="28" fill="{CORAL}" stroke="{NAVY}" stroke-width="3"/>'
    b += callout(1, 260, 200, 120, 100) + callout(2, 520, 400, 620, 470) + callout(3, 680, 380, 740, 290)
    legend = ['Paddle (2 per set)', 'Grip', 'Ball (1 per set)']
    svg('dg-games', 'Beach paddle game diagram', 'Two paddles and one ball, the parts of a beach paddle game set.', b, 490, legend=legend)


def dg_pfd():
    b = label(400, 44, 'Life jacket (PFD)', 26, NAVY, 'middle', 800)
    b += f'<path d="M260,120 L340,120 L360,170 L440,170 L460,120 L540,120 L560,480 L240,480 Z" fill="{CORAL}" stroke="{NAVY}" stroke-width="4"/>'
    b += f'<line x1="400" y1="170" x2="400" y2="480" stroke="{NAVY}" stroke-width="4"/>'
    for yy in (260, 360, 440):
        b += f'<rect x="372" y="{yy-12}" width="56" height="24" rx="6" fill="{INK}"/>'
        b += f'<line x1="240" y1="{yy}" x2="372" y2="{yy}" stroke="{NAVY}" stroke-width="5"/><line x1="428" y1="{yy}" x2="560" y2="{yy}" stroke="{NAVY}" stroke-width="5"/>'
    b += f'<rect x="270" y="380" width="80" height="60" rx="6" fill="#fff" stroke="{NAVY}" stroke-width="2"/>'
    for i in range(4):
        b += f'<line x1="280" y1="{392+i*12}" x2="340" y2="{392+i*12}" stroke="{GREY}" stroke-width="3"/>'
    b += f'<path d="M500,200 l40,-12 l6,20 l-40,12 z" fill="{GOLD}" stroke="{NAVY}" stroke-width="2"/><line x1="500" y1="210" x2="480" y2="250" stroke="{INK}" stroke-width="3"/>'
    b += f'<path d="M300,120 L300,90 L500,90 L500,120" fill="none" stroke="{NAVY}" stroke-width="6"/>'
    b += callout(1, 310, 410, 150, 410) + callout(2, 400, 260, 640, 250) + callout(3, 250, 360, 150, 330) + callout(4, 300, 100, 180, 100) + callout(5, 525, 200, 650, 160) + callout(6, 400, 480, 520, 540)
    legend = ['Size label — weight & chest range', 'Buckles / zip — fasten all', 'Side straps — tighten bottom up', 'Shoulder straps', 'Whistle', 'Crotch strap (some child jackets)']
    svg('dg-pfd', 'Life jacket diagram', 'A life jacket with size label, buckles, side straps, shoulder straps, whistle and crotch strap numbered.', b, 560, legend=legend)


def dg_acc():
    b = label(400, 44, 'Our safety kit and accessories', 26, NAVY, 'middle', 800)
    items = []
    # leash
    b += f'<path d="M90,170 c30,-40 60,40 90,0 c30,-40 60,40 90,0" stroke="{INK}" stroke-width="7" fill="none"/><rect x="60" y="160" width="40" height="24" rx="8" fill="{TEAL}"/>'
    b += label(165, 230, 'Ankle leash', 19)
    # whistle
    b += f'<path d="M370,160 h70 a20,20 0 0 1 0,40 h-70 z" fill="{GOLD}" stroke="{NAVY}" stroke-width="3"/><circle cx="440" cy="180" r="9" fill="{NAVY}"/>'
    b += label(410, 230, 'Whistle', 19)
    # anemometer
    b += f'<rect x="590" y="130" width="70" height="110" rx="14" fill="{NAVY}"/><rect x="600" y="146" width="50" height="34" rx="4" fill="{SEA}"/><text x="625" y="170" text-anchor="middle" font-size="16" font-weight="800" fill="{NAVY}">km/h</text><circle cx="625" cy="210" r="16" fill="{GREY}"/>'
    b += label(625, 270, 'Anemometer', 19)
    # walkie
    b += f'<rect x="100" y="320" width="60" height="110" rx="10" fill="{INK}"/><rect x="112" y="290" width="10" height="34" fill="{INK}"/><rect x="110" y="340" width="40" height="24" rx="3" fill="{SEA}"/>'
    b += label(130, 470, 'Walkie-talkie ×2', 19)
    # first aid
    b += f'<rect x="330" y="320" width="130" height="100" rx="14" fill="#fff" stroke="{BAD}" stroke-width="5"/><path d="M395,340 v60 M365,370 h60" stroke="{BAD}" stroke-width="16"/>'
    b += label(395, 470, 'First aid kit', 19)
    # dry bag
    b += f'<path d="M580,320 h90 l10,110 h-110 z" fill="{CORAL}" stroke="{NAVY}" stroke-width="3"/><rect x="580" y="306" width="90" height="18" rx="6" fill="{NAVY}"/>'
    b += label(625, 470, 'Waterproof bag', 19)
    svg('dg-acc', 'Safety kit', 'Ankle leash, whistle, anemometer wind meter, walkie-talkie, first aid kit and waterproof bag.', b, 500)


# ─────────────────────────── DAMAGE PANELS ───────────────────────────

def dmg_panel(name, title, desc, tiles):
    b = label(400, 44, title, 26, NAVY, 'middle', 800)
    for i, (art, cap) in enumerate(tiles):
        x = 30 + (i % 2) * 380
        y = 80 + (i // 2) * 230
        b += f'<rect x="{x}" y="{y}" width="360" height="210" rx="16" fill="#FBF3F2" stroke="{BAD}" stroke-width="2"/>'
        b += f'<g transform="translate({x} {y})">{art}</g>'
        b += label(x + 180, y + 196, cap, 19, BAD, 'middle', 700)
    rows = (len(tiles) + 1) // 2
    svg(name, title, desc, b, 100 + rows * 230)


def leak_bubbles(cx, cy):
    return ''.join(f'<circle cx="{cx+dx}" cy="{cy+dy}" r="{r}" fill="#fff" stroke="{NAVY}" stroke-width="2"/>' for dx, dy, r in ((0, 0, 9), (16, -14, 6), (-12, -20, 5), (8, -32, 4)))


def dmg_all():
    dmg_panel('dmg-board', 'Paddleboard damage to look for', 'Four kinds of board damage: lifting seam, pinhole leak with bubbles, cracked fin box, peeling deck pad.', [
        (f'<rect x="40" y="60" width="280" height="70" rx="30" fill="{TURQ}" stroke="{NAVY}" stroke-width="3"/><path d="M60,64 q40,-22 80,0" stroke="{BAD}" stroke-width="5" fill="none"/>', 'Seam lifting at the rail'),
        (f'<rect x="40" y="70" width="280" height="70" rx="30" fill="{TURQ}" stroke="{NAVY}" stroke-width="3"/>{leak_bubbles(180, 66)}', 'Pinhole leak — bubbles'),
        (f'<rect x="120" y="40" width="120" height="110" rx="10" fill="{GREY}" stroke="{NAVY}" stroke-width="3"/><path d="M150,50 l20,40 l-12,10 l22,40" stroke="{BAD}" stroke-width="5" fill="none"/>', 'Cracked fin box'),
        (f'<rect x="40" y="50" width="280" height="100" rx="14" fill="{WHITE}" stroke="{NAVY}" stroke-width="3"/><path d="M220,50 L320,50 L320,110 Z" fill="{SAND}" stroke="{BAD}" stroke-width="4"/>', 'Deck pad peeling'),
    ])
    dmg_panel('dmg-snorkel', 'Snorkel gear damage to look for', 'Cracked mask lens, torn skirt, split strap, bitten mouthpiece, torn fin strap and split blade.', [
        (f'<path d="M80,50 C80,30 280,30 280,50 L280,120 C280,150 200,150 180,130 C160,150 80,150 80,120 Z" fill="#E9FAFC" stroke="{NAVY}" stroke-width="3"/><path d="M150,50 l20,30 l-16,14 l24,30" stroke="{BAD}" stroke-width="5" fill="none"/>', 'Cracked lens'),
        (f'<path d="M80,60 C80,40 280,40 280,60 L280,130 C280,160 200,160 180,140 C160,160 80,160 80,130 Z" fill="{TURQ}" stroke="{NAVY}" stroke-width="3"/><path d="M80,120 l20,10 l-14,10 l18,8" stroke="{BAD}" stroke-width="5" fill="none"/>', 'Torn skirt'),
        (f'<rect x="150" y="40" width="20" height="110" rx="9" fill="{TURQ}" stroke="{NAVY}" stroke-width="3"/><path d="M120,150 C150,175 190,170 200,150" stroke="{TURQ}" stroke-width="16" fill="none"/><path d="M196,140 l10,14 l-8,6" stroke="{BAD}" stroke-width="5" fill="none"/>', 'Bitten mouthpiece'),
        (f'<path d="M110,170 L130,40 C150,20 210,20 230,40 L250,170 Z" fill="{NAVY}"/><path d="M180,170 L180,110" stroke="{BAD}" stroke-width="6"/>', 'Split fin blade'),
    ])
    dmg_panel('dmg-pfd', 'Life jacket damage to look for', 'Torn shell, broken buckle, frayed strap and missing whistle or unreadable label.', [
        (f'<rect x="100" y="30" width="160" height="140" rx="18" fill="{CORAL}" stroke="{NAVY}" stroke-width="3"/><path d="M140,70 l30,20 l-20,14 l30,22" stroke="{BAD}" stroke-width="6" fill="none"/>', 'Torn shell'),
        (f'<rect x="130" y="70" width="100" height="50" rx="8" fill="{INK}"/><path d="M180,64 l-10,30 l14,0 l-10,32" stroke="{BAD}" stroke-width="6" fill="none"/>', 'Broken buckle'),
        (f'<rect x="60" y="85" width="240" height="22" rx="6" fill="{NAVY}"/><path d="M250,85 l10,-10 M262,90 l12,-12 M270,100 l14,-8" stroke="{BAD}" stroke-width="4"/>', 'Frayed strap'),
        (f'<rect x="120" y="40" width="120" height="100" rx="8" fill="#fff" stroke="{NAVY}" stroke-width="3"/><path d="M130,60 h100 M130,80 h60" stroke="{GREY}" stroke-width="5" stroke-dasharray="6 10"/><text x="180" y="125" text-anchor="middle" font-size="18" font-weight="800" fill="{BAD}">? kg</text>', 'Label unreadable'),
    ])
    dmg_panel('dmg-float', 'Float damage to look for', 'Split seam, valve that will not seal and torn mesh.', [
        (f'<circle cx="180" cy="95" r="70" fill="{TURQ}" stroke="{NAVY}" stroke-width="3"/><circle cx="180" cy="95" r="28" fill="#fff"/><path d="M230,50 l14,16 l-12,8 l16,14" stroke="{BAD}" stroke-width="5" fill="none"/>', 'Split seam'),
        (f'<circle cx="180" cy="95" r="44" fill="#fff" stroke="{NAVY}" stroke-width="4"/><circle cx="180" cy="95" r="16" fill="{GREY}"/>{leak_bubbles(220, 60)}', 'Valve will not seal'),
        (f'<rect x="80" y="40" width="200" height="120" rx="12" fill="#fff" stroke="{NAVY}" stroke-width="3"/>' + ''.join(f'<line x1="90" y1="{y}" x2="270" y2="{y}" stroke="{GREY}" stroke-width="2"/>' for y in range(55, 160, 14)) + f'<path d="M150,70 q20,30 50,10 q-10,40 30,40" stroke="{BAD}" stroke-width="5" fill="none"/>', 'Torn mesh'),
    ])
    dmg_panel('dmg-paddle', 'Paddle damage to look for', 'A cracked paddle blade and a length clamp that will not lock.', [
        (f'<path d="M180,30 C140,40 136,120 146,160 L214,160 C224,120 220,40 180,30 Z" fill="{TURQ}" stroke="{NAVY}" stroke-width="3"/><path d="M170,60 l16,30 l-12,10 l18,40" stroke="{BAD}" stroke-width="5" fill="none"/>', 'Cracked blade'),
        (f'<rect x="170" y="20" width="20" height="150" rx="8" fill="{INK}"/><rect x="158" y="80" width="44" height="30" rx="6" fill="{GOLD}" stroke="{BAD}" stroke-width="4"/><path d="M220,70 l20,-10 M222,96 h24 M220,120 l20,10" stroke="{BAD}" stroke-width="4"/>', 'Clamp will not lock'),
    ])


# ─────────────────────────── COMPARISONS ───────────────────────────

def cmp_pfd():
    for good in (True, False):
        b = f'<rect x="0" y="110" width="800" height="380" fill="#F4F8F9"/>'
        b += person(400, 460, 1.7, shirt='#2E4A6B', vest=CORAL, vest_loose=not good)
        b += f'<path d="M200,250 l20,-14 M200,250 l20,14 M600,250 l-20,-14 M600,250 l-20,14" stroke="{NAVY}" stroke-width="6" stroke-linecap="round"/>' if False else ''
        sy = 250 if good else 216
        for hx in (345, 455):
            b += f'<circle cx="{hx}" cy="{sy}" r="13" fill="#C98B5E" stroke="{NAVY}" stroke-width="2"/>'
            b += f'<path d="M{hx+(-70 if hx<400 else 70)},{sy+10} v-70 m-14,18 l14,-18 l14,18" stroke="{TEAL}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
        b += label(250 if True else 0, 170, 'Lift at the shoulders', 20, TEAL, 'middle', 700)
        b += label(400, 520, 'Lift test: jacket stays below the chin' if good else 'Lift test: jacket rides up past the chin and ears', 24, GOOD if good else BAD)
        svg('cmp-pfd-' + ('good' if good else 'bad'), 'Life jacket fit — ' + ('correct' if good else 'incorrect'),
            'A staff member lifts a guest\'s life jacket at the shoulders. ' + ('It stays in place below the chin.' if good else 'It rides up over the chin and ears, so it is too loose.'), b, 560, badge='good' if good else 'bad')


def cmp_fin():
    for good in (True, False):
        b = board_side(80, 260, 640, 40, fin=False)
        b += f'<rect x="140" y="300" width="140" height="18" rx="4" fill="{GREY}" stroke="{NAVY}" stroke-width="3"/>'
        if good:
            b += f'<path d="M150,318 L176,430 L236,430 L266,318 Z" fill="{NAVY}"/><circle cx="262" cy="309" r="7" fill="{GOLD}"/>'
            b += label(400, 500, 'Fin slid all the way in and locked', 24, GOOD)
        else:
            b += f'<g transform="rotate(14 230 318)"><path d="M200,318 L226,430 L286,430 L316,318 Z" fill="{NAVY}"/></g>'
            b += label(400, 500, 'Fin half in and not locked — it will fall out', 24, BAD)
        svg('cmp-fin-' + ('good' if good else 'bad'), 'Fin fitting — ' + ('correct' if good else 'incorrect'), 'Side view of a board tail. ' + ('The fin sits fully in the fin box with the lock in place.' if good else 'The fin is only partly in the fin box and tilted.'), b, 540, badge='good' if good else 'bad')


def cmp_paddle():
    for good in (True, False):
        b = sea(380, 800, 160) + board_side(120, 360, 560, 26, fin=True)
        b += person(360, 362, 1.25, shirt=CORAL, vest='#F2B134')
        sx = 470
        b += f'<line x1="410" y1="190" x2="{sx}" y2="470" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
        if good:
            b += f'<path d="M{sx},460 l40,30 l-10,40 l-36,-26 z" fill="{TURQ}" stroke="{NAVY}" stroke-width="3"/>'
        else:
            b += f'<path d="M{sx},460 l-40,30 l10,40 l36,-26 z" fill="{TURQ}" stroke="{NAVY}" stroke-width="3"/>'
        b += f'<path d="M640,150 h90 l-20,-14 M730,150 l-20,14" stroke="{NAVY}" stroke-width="5" fill="none" stroke-linecap="round"/>' + label(685, 130, 'nose', 18, NAVY)
        b += label(400, 580, 'Blade angle points forward, towards the nose' if good else 'Blade angle points backwards — poor control', 24, GOOD if good else BAD)
        svg('cmp-paddle-' + ('good' if good else 'bad'), 'Paddle blade direction — ' + ('correct' if good else 'incorrect'), 'A paddler on a board. ' + ('The paddle blade angles forward towards the nose.' if good else 'The paddle blade angles back towards the tail.'), b, 620, badge='good' if good else 'bad')


def cmp_board():
    for good in (True, False):
        b = board_top(80, 170, 640, 190)
        if not good:
            b += f'<path d="M520,172 q40,-26 90,0" stroke="{BAD}" stroke-width="6" fill="none"/>' + leak_bubbles(300, 175) + leak_bubbles(330, 190)
            b += f'<path d="M80,265 q60,30 120,0" stroke="{BAD}" stroke-width="4" fill="none" stroke-dasharray="8 6"/>'
        b += label(400, 470, 'Firm, seams flat, fin box whole' if good else 'Seam lifting and leak bubbles — take out of service', 24, GOOD if good else BAD)
        svg('cmp-board-' + ('good' if good else 'bad'), 'Board condition — ' + ('acceptable' if good else 'unacceptable'), 'A paddleboard from above. ' + ('No visible damage.' if good else 'A seam is lifting and bubbles show a leak.'), b, 520, badge='good' if good else 'bad')


def cmp_mask():
    for good in (True, False):
        b = f'<path d="M180,170 C180,110 620,110 620,170 L620,330 C620,400 470,410 400,360 C330,410 180,400 180,330 Z" fill="{TURQ}" stroke="{NAVY}" stroke-width="4"/>'
        b += f'<path d="M215,180 C215,140 585,140 585,180 L585,318 C585,370 470,380 400,338 C330,380 215,370 215,318 Z" fill="#E9FAFC" stroke="{NAVY}" stroke-width="3"/>'
        if not good:
            b += f'<path d="M330,150 l40,60 l-30,24 l46,64" stroke="{BAD}" stroke-width="7" fill="none"/><path d="M180,300 l30,16 l-20,14 l26,12" stroke="{BAD}" stroke-width="7" fill="none"/>'
        b += label(400, 470, 'Clear lens, soft skirt, strap whole' if good else 'Cracked lens and torn skirt — never rent', 24, GOOD if good else BAD)
        svg('cmp-mask-' + ('good' if good else 'bad'), 'Mask condition — ' + ('acceptable' if good else 'unacceptable'), 'A snorkel mask. ' + ('In good condition.' if good else 'The lens is cracked and the skirt is torn.'), b, 520, badge='good' if good else 'bad')


def cmp_behave():
    for good in (True, False):
        b = sea(120, 800, 380) + f'<rect x="0" y="440" width="800" height="60" fill="{SAND}"/>'
        b += f'<path d="M60,300 Q400,180 740,300" stroke="{GOLD}" stroke-width="4" stroke-dasharray="14 10" fill="none"/>'
        for bx in (60, 230, 400, 570, 740):
            yy = 300 - (1 - ((bx - 400) / 340) ** 2) * 60
            b += f'<circle cx="{bx}" cy="{yy}" r="12" fill="{GOLD}" stroke="{NAVY}" stroke-width="2"/>'
        b += label(400, 470, 'Beach', 18, MUTED)
        b += f'<path d="M560,170 h120 l-20,30 h-90 z" fill="#fff" stroke="{NAVY}" stroke-width="3"/><rect x="600" y="140" width="10" height="34" fill="{NAVY}"/>'
        if good:
            b += board_side(300, 380, 200, 16, fin=False) + person(390, 382, 0.8, shirt=CORAL, vest='#F2B134')
            b += label(400, 540, 'Life jacket on, inside the safe area, away from boats', 22, GOOD)
        else:
            b += board_side(470, 200, 200, 16, fin=False) + person(560, 202, 0.8, shirt=CORAL)
            b += label(400, 540, 'No life jacket, outside the area, near a boat', 22, BAD)
        svg('cmp-behave-' + ('good' if good else 'bad'), 'Guest behaviour — ' + ('safe' if good else 'unsafe'), 'A bay with a dotted safe-area line and buoys. ' + ('A paddler wearing a life jacket stays inside the line.' if good else 'A paddler without a life jacket is beyond the line near a boat.'), b, 570, badge='good' if good else 'bad')


def cmp_service():
    for good in (True, False):
        b = f'<rect x="0" y="380" width="800" height="120" fill="{SAND}"/>'
        b += person(250, 450, 1.35, shirt=TEAL, arms='down' if good else 'phone', face='smile')
        b += person(560, 450, 1.35, shirt=CORAL, face='smile' if good else 'sad')
        if good:
            b += bubble(70, 90, 330, 90, 'Hi Maria, welcome!\nI\'m Jay — ready to paddle?', 'right')
        else:
            b += bubble(430, 90, 280, 70, '…Hello? Anyone?', 'left')
        b += label(400, 540, 'Phone away, faces the guest, uses their name' if good else 'On the phone while the guest waits', 24, GOOD if good else BAD)
        svg('cmp-service-' + ('good' if good else 'bad'), 'Customer service — ' + ('professional' if good else 'unprofessional'), ('A staff member greets a guest by name with a smile.' if good else 'A staff member looks at a phone while a guest waits.'), b, 570, badge='good' if good else 'bad')


def cmp_carry():
    for good in (True, False):
        b = f'<rect x="0" y="420" width="800" height="80" fill="{SAND}"/>'
        if good:
            b += person(230, 450, 1.3, shirt=TEAL) + person(570, 450, 1.3, shirt=CORAL)
            b += board_side(170, 330, 460, 24, fin=False)
            b += label(400, 540, 'Carried by the handles, fins off, two people', 24, GOOD)
        else:
            b += person(620, 450, 1.3, shirt=TEAL, arms='down')
            b += f'<g transform="rotate(-8 400 430)">{board_side(120, 410, 460, 24, fin=True)}</g>'
            b += f'<path d="M580,410 C600,380 610,360 600,340" stroke="{INK}" stroke-width="4" fill="none"/>'
            b += label(400, 540, 'Dragged across the ground by the leash', 24, BAD)
        svg('cmp-carry-' + ('good' if good else 'bad'), 'Carrying a board — ' + ('correct' if good else 'incorrect'), ('Two people carry a board level by its handles.' if good else 'One person drags a board along the ground.'), b, 570, badge='good' if good else 'bad')


def cmp_store():
    for good in (True, False):
        b = f'<rect x="0" y="380" width="800" height="120" fill="{SAND}"/>'
        if good:
            b += f'<path d="M80,200 h640 l-40,-60 h-560 z" fill="{TEAL}"/><rect x="110" y="200" width="12" height="190" fill="{NAVY}"/><rect x="678" y="200" width="12" height="190" fill="{NAVY}"/>'
            b += f'<rect x="150" y="330" width="500" height="18" rx="6" fill="{NAVY}"/>'
            for i in range(3):
                b += board_side(170, 300 - i * 34, 460, 22, fin=False)
            b += label(400, 540, 'Shade, off the sand, each set kept together', 24, GOOD)
        else:
            b += sun(680, 120, 46)
            for i in range(3):
                b += f'<g transform="rotate({-6+i*6} 400 400)">{board_side(120 + i*40, 392 - i*10, 460, 22, fin=False)}</g>'
            b += f'<path d="M300,330 q10,-20 0,-40 M360,330 q10,-20 0,-40 M420,330 q10,-20 0,-40" stroke="{BAD}" stroke-width="4" fill="none"/>'
            b += label(400, 540, 'Left in full sun on the sand — pressure rises', 24, BAD)
        svg('cmp-store-' + ('good' if good else 'bad'), 'Storing gear — ' + ('correct' if good else 'incorrect'), ('Boards stacked on a rack under a shade roof.' if good else 'Boards lying on the sand in strong sun with heat lines.'), b, 570, badge='good' if good else 'bad')


def cmp_docs():
    rows = ['Guest signature', 'Life jackets fitted', 'Safety brief given', 'Gear codes: PB-3, SK-5', 'Delivery photo']
    for good in (True, False):
        ticks = [True] * 5 if good else [False, True, True, False, False]
        b = card(160, 100, 480, 340, 'Delivery record — BK-1042 (demo)', rows, ticks)
        b += label(400, 500, 'Every item recorded' if good else 'Signature, codes and photo missing — incomplete', 24, GOOD if good else BAD)
        svg('cmp-docs-' + ('good' if good else 'bad'), 'Delivery documentation — ' + ('complete' if good else 'incomplete'), 'A delivery record checklist. ' + ('All five items are ticked.' if good else 'Signature, gear codes and delivery photo are missing.'), b, 540, badge='good' if good else 'bad')


def cmp_cash():
    for good in (True, False):
        b = f'<rect x="150" y="100" width="500" height="340" rx="16" fill="#fff" stroke="{NAVY}" stroke-width="3"/>'
        b += f'<rect x="150" y="100" width="500" height="56" rx="16" fill="{NAVY}"/><rect x="150" y="140" width="500" height="16" fill="{NAVY}"/>'
        b += label(400, 137, 'Cash count — demo', 22, '#fff', 'middle', 800)
        lines = [('Counted', 'EC$ 415' if good else 'EC$ ???'), ('Minus float', 'EC$ 100' if good else '—'), ('Cash bookings', 'EC$ 315'), ('Difference', 'EC$ 0 ✓' if good else 'Not checked')]
        for i, (k, v) in enumerate(lines):
            yy = 200 + i * 56
            b += label(180, yy, k, 22, INK, 'start', 600) + label(620, yy, v, 22, (GOOD if good else BAD) if i in (0, 3) else INK, 'end', 800)
            b += f'<line x1="180" y1="{yy+16}" x2="620" y2="{yy+16}" stroke="#E3EAEC" stroke-width="2"/>'
        b += label(400, 500, 'Counted by note, matched, sent to Delroy' if good else 'Guessed, not matched, not reported', 24, GOOD if good else BAD)
        svg('cmp-cash-' + ('good' if good else 'bad'), 'Cash reconciliation — ' + ('correct' if good else 'incorrect'), 'A cash count sheet. ' + ('Counted cash minus float equals cash bookings, difference zero.' if good else 'The count is unknown and the difference was not checked.'), b, 540, badge='good' if good else 'bad')


# ─────────────────────────── SCENES ───────────────────────────

def scenes():
    # weather
    b = f'<rect x="0" y="0" width="800" height="560" fill="#EAF6F8"/>' + sun(110, 110, 40)
    b += f'<rect x="60" y="230" width="300" height="70" rx="14" fill="#FFF4D6" stroke="{GOLD}" stroke-width="3"/>' + label(210, 274, '⚠ Caution · wind 30 km/h', 22, '#7A5A00')
    b += f'<rect x="470" y="150" width="120" height="200" rx="20" fill="{NAVY}"/><rect x="488" y="176" width="84" height="58" rx="6" fill="{SEA}"/>' + label(530, 216, '24', 34, NAVY, 'middle', 800) + label(530, 260, 'km/h', 18, '#fff')
    b += f'<circle cx="530" cy="300" r="26" fill="{GREY}"/>'
    b += f'<rect x="680" y="160" width="8" height="300" fill="{NAVY}"/><path d="M688,170 C730,180 750,170 780,190 L780,220 C750,200 730,214 688,204 Z" fill="{CORAL}"/>'
    for yy in (380, 410, 440):
        b += f'<path d="M80,{yy} q60,-14 120,0 t120,0" stroke="{TEAL}" stroke-width="4" fill="none" stroke-linecap="round"/>'
    b += label(210, 340, 'App weather banner', 19, MUTED) + label(530, 390, 'Anemometer', 19, MUTED) + label(700, 490, 'Flag shows direction', 19, MUTED)
    svg('sc-weather', 'Checking the weather', 'The app weather banner showing caution, a hand-held wind meter reading 24 km/h, and a flag showing wind direction.', b, 540)
    # zone
    b = sea(0, 800, 430) + f'<rect x="0" y="430" width="800" height="90" fill="{SAND}"/>' + label(400, 480, 'Beach', 22, MUTED)
    b += f'<path d="M80,420 Q400,140 720,420" stroke="{GOLD}" stroke-width="5" stroke-dasharray="16 10" fill="none"/>'
    b += label(400, 340, 'Safe area', 24, NAVY, 'middle', 800)
    b += f'<path d="M560,100 h140 l-24,34 h-100 z" fill="#fff" stroke="{NAVY}" stroke-width="3"/>' + label(630, 170, 'Boat traffic', 19, MUTED)
    b += f'<path d="M120,470 v-90 l-16,22 M120,380 l16,22" stroke="{BAD}" stroke-width="6" fill="none" stroke-linecap="round"/>' + label(200, 400, 'Offshore wind', 20, BAD, 'start')
    svg('sc-zone', 'Safe paddling area', 'A bay seen from above with a dotted safe-area line near the beach, boat traffic outside it, and an arrow showing offshore wind blowing out to sea.', b, 520)
    # briefing
    b = f'<rect x="0" y="380" width="800" height="140" fill="{SAND}"/>' + board_side(80, 410, 420, 22, fin=False)
    b += person(170, 420, 1.3, shirt=TEAL, arms='point') + person(520, 420, 1.2, shirt=CORAL, vest='#F2B134') + person(640, 420, 1.0, shirt='#6C5CE7', vest='#F2B134')
    b += bubble(60, 60, 360, 110, 'Life jacket on, leash on,\nkneel first, stay in the area,\nback by 3 pm.', 'left')
    svg('sc-briefing', 'Safety briefing', 'A staff member points to a board while briefing two guests wearing life jackets.', b, 520)
    # help signal
    b = sea(160, 800, 320) + board_side(250, 320, 300, 20, fin=False) + person(400, 322, 1.0, shirt=CORAL, vest='#F2B134', arms='up')
    b += f'<path d="M330,170 a20,20 0 0 1 0,-30 M470,170 a20,20 0 0 0 0,-30" stroke="{NAVY}" stroke-width="4" fill="none"/>'
    b += label(400, 440, 'Whistle + wave both arms + stay with the board', 24, NAVY)
    svg('sc-help', 'Calling for help', 'A paddler sitting on a board waves both arms above their head to call for help.', b, 480)
    # cleaning
    b = f'<rect x="0" y="380" width="800" height="120" fill="{SAND}"/>' + f'<path d="M420,200 h360 l-30,-50 h-300 z" fill="{TEAL}"/><rect x="440" y="200" width="10" height="190" fill="{NAVY}"/><rect x="750" y="200" width="10" height="190" fill="{NAVY}"/>'
    b += board_side(60, 360, 300, 22, fin=False) + f'<path d="M140,180 C160,240 180,280 200,350" stroke="{TURQ}" stroke-width="6" fill="none" stroke-dasharray="4 10"/><rect x="110" y="150" width="60" height="30" rx="8" fill="{INK}"/>'
    b += f'<line x1="470" y1="260" x2="740" y2="260" stroke="{NAVY}" stroke-width="3"/>'
    for i, x in enumerate((500, 580, 660)):
        b += f'<path d="M{x},260 l-20,60 h50 z" fill="{CORAL if i!=1 else "#F2B134"}" stroke="{NAVY}" stroke-width="2"/>'
    b += label(210, 450, '1. Fresh-water rinse', 21, NAVY) + label(600, 450, '2. Dry in the shade', 21, NAVY)
    svg('sc-cleaning', 'Cleaning gear', 'A board being rinsed with a fresh-water hose, and life jackets hanging to dry under a shade roof.', b, 480)
    # incident
    steps = ['Make it safe', 'Call for help', 'First aid (your training only)', 'Tell Delroy', 'Write it down — facts only']
    b = ''
    for i, s in enumerate(steps):
        y = 70 + i * 84
        b += f'<rect x="120" y="{y}" width="560" height="64" rx="16" fill="{"#FDECEA" if i<2 else "#EEF6F7"}" stroke="{BAD if i<2 else TEAL}" stroke-width="3"/>'
        b += f'<circle cx="160" cy="{y+32}" r="22" fill="{BAD if i<2 else TEAL}"/>' + label(160, y + 40, str(i + 1), 22, '#fff', 'middle', 800) + label(200, y + 41, s, 24, INK, 'start', 700)
        if i < 4:
            b += f'<path d="M400,{y+66} v14 l-8,-8 M400,{y+80} l8,-8" stroke="{NAVY}" stroke-width="3" fill="none"/>'
    svg('sc-incident', 'Incident steps', 'Five steps in order: make it safe, call for help, first aid within your training, tell Delroy, write it down with facts only.', b, 500)


if __name__ == '__main__':
    for fn in (dg_isup, dg_valve, dg_pump, dg_paddle, dg_seat, dg_kayak, dg_snorkel, dg_float, dg_games, dg_pfd, dg_acc,
               dmg_all, cmp_pfd, cmp_fin, cmp_paddle, cmp_board, cmp_mask, cmp_behave, cmp_service, cmp_carry, cmp_store, cmp_docs, cmp_cash, scenes):
        fn()
    print('written:', len([f for f in os.listdir(OUT) if f.endswith('.svg')]), 'svgs ->', os.path.abspath(OUT))
