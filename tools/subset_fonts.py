#!/usr/bin/env python3
"""Pretendard .otf → 웹용 한글 서브셋 woff2 생성기 (명인산업 miwash.kr)

사이트 5개 페이지·CSS·JS·XML에 실제로 쓰인 글자만 남겨 woff2로 변환합니다.
페이지 문구를 고친 뒤에는 이 스크립트를 다시 실행하세요.

  사용:
    python3 tools/subset_fonts.py            # assets/fonts/otf-src/*.otf → assets/fonts/*.woff2
    python3 tools/subset_fonts.py --report   # 글자 수·용량만 확인

준비물: pip install fonttools brotli
"""
import argparse, gzip, io, os, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'assets' / 'fonts' / 'otf-src'
OUT = ROOT / 'assets' / 'fonts'

# 사이트에 글자를 추가·수정할 때 여기에 넣어 두면 서브셋에 함께 포함됩니다(안전 여유분).
EXTRA = (
    '!"#$%&\'()*+,-./0123456789:;<=>?@'
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`'
    'abcdefghijklmnopqrstuvwxyz{|}~'
    ' ‘ ’ “ ” · ・ ‥ … ‧ '
    '→ ← ↑ ↓ ↔ ⇒ 〉 〈 ≫ ≪'
    '☎ ✉ ★ ☆ ♥ ✓ ✔ ✕ × ÷ ± ≠ ≤ ≥ ∞'
    '℃ ℉ ％ ‰ № ㎡ ㎥ ㎏ ㎞ ㎖ ￦ ₩ ＄ ＃ ＆ ＠'
    '① ② ③ ④ ⑤ ⑥ ⑦ ⑧ ⑨ ⑩'
    '※ ⓒ ⓒ'
    '·'
    'ㄱㄲㄳㄴㄵㄶㄷㄸㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅃㅄㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
    '「」『』【】〔〕〈〉《》'
)

WEIGHTS = {
    'Pretendard-Regular.otf': 'Pretendard-Regular.woff2',
    'Pretendard-Medium.otf': 'Pretendard-Medium.woff2',
    'Pretendard-SemiBold.otf': 'Pretendard-SemiBold.woff2',
    'Pretendard-Bold.otf': 'Pretendard-Bold.woff2',
    'Pretendard-ExtraBold.otf': 'Pretendard-ExtraBold.woff2',
}


def collect_chars():
    chars = set(EXTRA)
    for ext in ('*.html', '*.xml'):
        for p in ROOT.glob(ext):
            chars.update(p.read_text(encoding='utf-8'))
    for ext in ('*.css', '*.js'):
        for p in (ROOT / 'assets').glob(ext):
            chars.update(p.read_text(encoding='utf-8'))
    # 제어문자 제거
    return ''.join(sorted(c for c in chars if c.isprintable() or c == ' '))


def gz_size(path):
    raw = Path(path).read_bytes()
    buf = io.BytesIO()
    with gzip.GzipFile(fileobj=buf, mode='wb', compresslevel=6, mtime=0) as g:
        g.write(raw)
    return len(raw), len(buf.getvalue())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--report', action='store_true')
    args = ap.parse_args()

    text = collect_chars()
    textfile = ROOT / 'tools' / 'subset-chars.txt'
    textfile.write_text(text, encoding='utf-8')
    print(f'서브셋 글자 수: {len(text):,}자')
    if args.report:
        return

    total_before = total_after = 0
    for src_name, out_name in WEIGHTS.items():
        src = SRC / src_name
        if not src.exists():
            print(f'  ! 없음: {src}')
            continue
        out = OUT / out_name
        cmd = ['pyftsubset', str(src), f'--text-file={textfile}',
               '--flavor=woff2', f'--output-file={out}',
               '--layout-features=kern,liga,calt,ss01,tnum',
               '--no-hinting', '--desubroutinize']
        subprocess.run(cmd, check=True)
        b_raw, b_gz = gz_size(src)
        a_raw, a_gz = gz_size(out)
        total_before += b_gz
        total_after += a_gz
        print(f'  {src_name:32s} {b_gz/1024:8.1f}KB(gzip) → {out_name:34s} {a_gz/1024:7.1f}KB '
              f'(원본 {a_raw/1024:.1f}KB)')
    print(f'  합계 전송(gzip): {total_before/1048576:.2f}MB → {total_after/1024:.1f}KB')


if __name__ == '__main__':
    main()
