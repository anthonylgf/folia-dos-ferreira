"""Gera _includes/livreto/arte-capa.svg: recriação vetorial do logo da Folia dos Ferreira.
Coordenadas no mesmo sistema da arte original (417 x 419).

Uso: python3 scripts/gera-arte-capa.py _includes/livreto/arte-capa.svg
"""
import math, sys

W, H = 417, 419
CX = 207  # eixo central dos textos

def estrela(cx, cy, r_ext, r_int, rot=-90):
    pts = []
    for i in range(10):
        r = r_ext if i % 2 == 0 else r_int
        a = math.radians(rot + i * 36)
        pts.append(f"{cx + r*math.cos(a):.2f},{cy + r*math.sin(a):.2f}")
    return "M" + " L".join(pts) + " Z"

# Rastro da estrela: faixa de pontos que se alarga e cresce em direção à estrela
ini, fim = (122.0, 73.0), (226.0, 117.0)
dx, dy = fim[0]-ini[0], fim[1]-ini[1]
comp = math.hypot(dx, dy)
ux, uy = dx/comp, dy/comp
px, py = -uy, ux  # perpendicular (aponta para baixo/esquerda)
pontos = []
colunas = 14
for c in range(colunas):
    t = c / (colunas - 1)
    linhas = 1 + int(t * 3.7)
    bx, by = ini[0] + dx*t, ini[1] + dy*t
    r = 1.3 + 1.3 * t
    passo = 6.0 + 1.2 * t
    for k in range(linhas):
        off = (k - (linhas - 1) * 0.35) * passo
        jit = ((c * 7 + k * 13) % 5 - 2) * 0.35
        x = bx + px*off + ux*jit
        y = by + py*off + uy*jit
        pontos.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r:.2f}"/>')

# dromedário virado para a direita, com um Rei Mago montado (caixa 26 x 26, pés em y = 26)
camelo = ("M2.8,13 C2.8,10.8 4.6,9.4 7,9.2 C8.6,6.8 13,6.6 14.6,9.2 C15.6,10.4 16.6,11.2 18,11.4 "
          "C19.4,10.4 20.4,8.8 21.6,8.1 C22.4,7.6 23.4,7.7 24,8.2 L25.6,9.3 L25.5,10.3 L23.6,10.4 "
          "C22.6,11.6 21.4,13.6 19.6,15.2 L18.8,17 L18.9,26 L17.8,26 L17.4,19 L16.7,19 L16.5,26 "
          "L15.4,26 L15,17.4 L8.2,17.4 L7.8,26 L6.7,26 L6.4,19.2 L5.7,19.2 L5.4,26 L4.3,26 "
          "L4.2,17 C3.2,16 2.7,14.6 2.8,13 Z "
          "M2.9,13.3 C2,14.1 1.6,15.5 1.7,17 L2.3,17 C2.4,15.7 2.7,14.6 3.3,13.9 Z "
          # Rei Mago: manto em triângulo, cabeça e chapéu pontudo
          "M7.9,9.8 C8.6,7 9.9,4.7 11.2,4 C12.5,4.7 13.8,7 14.5,9.8 Z "
          "M11.2,1.3 a1.35,1.35 0 1,0 0.01,0 Z "
          "M10.1,2.1 L11.2,0 L12.3,2.1 Z")

camelos = "\n    ".join(
    f'<path transform="translate({x},{y}) scale(1.06)" d="{camelo}"/>'
    for x, y in [(169, 283.4), (194.8, 284), (220.6, 284.6)])

duna = ("M96,319 C97,310 125,306 160,306.5 C195,307 226,309.6 245,307.6 "
        "C256,306.4 264,309 264,315 C264,325 245,332 210,333.5 "
        "C170,335 120,334 104,328.5 C98,326.5 96,323 96,319 Z")

svg = f'''<svg class="arte-capa" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="arte-capa-titulo">
  <title id="arte-capa-titulo">Logotipo da Folia dos Ferreira: estrela-guia, Desde 1952, Fé &amp; Tradição, três Reis Magos a camelo sobre a duna, Santos Reis</title>
  <!-- Recriação vetorial do logotipo (gerada por script; coordenadas da arte original 417 × 419) -->
  <g fill="#fff">
    {"".join(pontos)}
    <path d="{estrela(241.5, 146.5, 31.5, 13.4)}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
  </g>
  <text x="{CX + 1.5}" y="218.5" text-anchor="middle" fill="#fff" font-family="Lobster, cursive" font-size="40.5" textLength="266" lengthAdjust="spacingAndGlyphs">Folia dos Ferreira</text>
  <g stroke="#fff" stroke-width="0.9" stroke-linecap="round" opacity="0.75">
    <line x1="122" y1="241.5" x2="153" y2="241.5"/>
    <line x1="257.5" y1="241.5" x2="288.5" y2="241.5"/>
  </g>
  <text x="204" y="245.3" text-anchor="middle" fill="#fff" font-family="Poppins, sans-serif" font-weight="700" font-size="10.6" textLength="88" lengthAdjust="spacing">DESDE 1952</text>
  <text x="204.3" y="268.8" text-anchor="middle" fill="#fff" font-family="Poppins, sans-serif" font-weight="700" font-size="11.8" textLength="135.5" lengthAdjust="spacing">FÉ &amp; TRADIÇÃO</text>
  <g fill="#fff">
    <path d="{duna}"/>
    {camelos}
  </g>
  <g stroke="#c9d4ef" stroke-width="0.7" opacity="0.5">
    <line x1="88" y1="344" x2="131" y2="344"/>
    <line x1="284" y1="344" x2="327" y2="344"/>
  </g>
  <text x="207.3" y="348.2" text-anchor="middle" fill="#d9e1f4" font-family="Poppins, sans-serif" font-weight="600" font-size="11.6" textLength="128.5" lengthAdjust="spacing">SANTOS REIS</text>
</svg>
'''
open(sys.argv[1], "w").write(svg)
print(len(pontos), "pontos")
