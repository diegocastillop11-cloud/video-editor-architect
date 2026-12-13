#!/usr/bin/env python3
"""Recorta una prenda (polera/polerón) de una foto con fondo liso y la guarda como PNG con transparencia.

Uso: recortar_prenda.py <foto.jpg> <salida.png> [--arriba-y F] [--umbral N] [--quitar-percha] [--maximo PX]
  --arriba-y F  fracción de la altura (0–1) por encima de la cual se descarta todo (percha, gancho).
  --umbral N    distancia de color al fondo para considerar "prenda" (por defecto 28).

No usa servicios externos ni gasta créditos: color del fondo + GrabCut de OpenCV.
"""
import argparse
import sys

import cv2
import numpy as np


def recortar(src, dst, arriba_y=0.0, umbral=28.0, quitar_percha=False, maximo=1500):
    img = cv2.imread(src)
    if img is None:
        print(f'No pude abrir {src}.', file=sys.stderr)
        sys.exit(2)
    h0, w0 = img.shape[:2]
    esc = 1100 / max(h0, w0)
    pq = cv2.resize(img, (int(w0 * esc), int(h0 * esc)), interpolation=cv2.INTER_AREA)
    h, w = pq.shape[:2]
    lab = cv2.cvtColor(pq, cv2.COLOR_BGR2LAB).astype(np.float32)

    # Modelo del fondo: cada fila toma el color mediano de sus bordes izquierdo y derecho (las paredes tienen degradado).
    banda = max(6, w // 30)
    fondo = np.zeros_like(lab)
    for y in range(h):
        muestra = np.concatenate([lab[y, :banda], lab[y, -banda:]], axis=0)
        fondo[y, :] = np.median(muestra, axis=0)
    fondo = cv2.GaussianBlur(fondo, (0, 0), sigmaX=1, sigmaY=25)
    dist = np.linalg.norm(lab - fondo, axis=2)
    dist = cv2.GaussianBlur(dist, (0, 0), 1.5)

    fuerte = (dist > umbral * 1.6).astype(np.uint8)
    debil = (dist > umbral).astype(np.uint8)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    fuerte = cv2.morphologyEx(fuerte, cv2.MORPH_OPEN, k)
    debil = cv2.morphologyEx(debil, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21)))

    mask = np.full((h, w), cv2.GC_BGD, np.uint8)
    mask[debil > 0] = cv2.GC_PR_FGD
    mask[fuerte > 0] = cv2.GC_FGD
    # Lo que está lejos de toda zona de prenda es fondo seguro.
    cerca = cv2.dilate(debil, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
    mask[(cerca == 0)] = cv2.GC_BGD
    mask[(cerca > 0) & (debil == 0)] = cv2.GC_PR_BGD
    if arriba_y > 0:
        mask[: int(h * arriba_y), :] = cv2.GC_BGD

    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(pq, mask, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)
    m = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)

    # Quedarse con la pieza más grande y rellenar huecos.
    n, etiq, stats, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    if n > 1:
        mayor = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        m = np.where(etiq == mayor, 255, 0).astype(np.uint8)
    cont, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    relleno = np.zeros_like(m)
    cv2.drawContours(relleno, cont, -1, 255, thickness=cv2.FILLED)
    m = cv2.morphologyEx(relleno, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    m = cv2.erode(m, np.ones((3, 3), np.uint8), iterations=1)
    m = cv2.GaussianBlur(m, (0, 0), 1.6)

    # Máscara a la resolución original y salida con alfa.
    mg = cv2.resize(m, (w0, h0), interpolation=cv2.INTER_CUBIC)
    rgba = cv2.cvtColor(img, cv2.COLOR_BGR2BGRA)
    rgba[:, :, 3] = mg
    if quitar_percha:
        # La percha de madera (tonos naranja/beige) queda solo en el cuarto superior de la prenda:
        # se pinta con el color de la tela y se quita el gancho (pieza delgada) abriendo la máscara arriba.
        ys0, xs0 = np.where(mg > 8)
        y_top = ys0.min()
        alto = ys0.max() - y_top
        zona = np.zeros((h0, w0), np.uint8)
        zona[y_top : y_top + int(alto * 0.27), :] = 255
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        madera = ((hsv[:, :, 0] >= 6) & (hsv[:, :, 0] <= 28) & (hsv[:, :, 1] >= 50) & (hsv[:, :, 2] >= 85)).astype(np.uint8) * 255
        madera = cv2.bitwise_and(madera, zona)
        madera = cv2.morphologyEx(madera, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))
        madera = cv2.dilate(madera, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
        cuerpo = (mg > 200) & (madera == 0)
        tela = np.median(img[cuerpo].reshape(-1, 3), axis=0).astype(np.uint8)
        tmp = img.copy()
        tmp[mg < 8] = tela
        tmp[madera > 0] = tela
        pintada = cv2.inpaint(tmp, madera, 9, cv2.INPAINT_TELEA)
        img = np.where(madera[:, :, None] > 0, pintada, img).astype(np.uint8)
        # Gancho: pieza delgada sobre el cuello; se abre la máscara solo en el cuarto superior.
        r = max(25, int(w0 * 0.035))
        abierta = cv2.morphologyEx(mg, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))
        mg = np.where(zona > 0, abierta, mg).astype(np.uint8)
        # Bulto del cuello: el borde de arriba no puede sobresalir de la línea entre los dos lados del cuello.
        ys1, xs1 = np.where(mg > 128)
        cx = (xs1.min() + xs1.max()) // 2
        ancho = xs1.max() - xs1.min()
        mitad = int(ancho * 0.16)
        def cima(x):
            col = np.where(mg[:, max(0, min(w0 - 1, x))] > 128)[0]
            return int(col.min()) if len(col) else h0
        base = min(cima(cx - mitad), cima(cx + mitad))
        banda = slice(max(0, cx - mitad), min(w0, cx + mitad))
        mg[:base, banda] = 0
        rgba = cv2.cvtColor(img, cv2.COLOR_BGR2BGRA)
        rgba[:, :, 3] = mg
    ys, xs = np.where(mg > 8)
    if len(xs) == 0:
        print('No encontré la prenda en la foto.', file=sys.stderr)
        sys.exit(2)
    rgba = rgba[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]
    if max(rgba.shape[:2]) > maximo:
        f = maximo / max(rgba.shape[:2])
        rgba = cv2.resize(rgba, (int(rgba.shape[1] * f), int(rgba.shape[0] * f)), interpolation=cv2.INTER_AREA)
    cv2.imwrite(dst, rgba)
    print(f'{dst}: {rgba.shape[1]}x{rgba.shape[0]}')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('src')
    ap.add_argument('dst')
    ap.add_argument('--arriba-y', type=float, default=0.0)
    ap.add_argument('--umbral', type=float, default=28.0)
    ap.add_argument('--quitar-percha', action='store_true', help='borra la percha de madera del cuarto superior')
    ap.add_argument('--maximo', type=int, default=1500, help='lado mayor máximo de la salida en píxeles')
    a = ap.parse_args()
    recortar(a.src, a.dst, a.arriba_y, a.umbral, a.quitar_percha, a.maximo)
