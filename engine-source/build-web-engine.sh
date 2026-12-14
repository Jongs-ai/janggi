#!/usr/bin/env bash
# 장기 분석판용 Fairy-Stockfish 브라우저 엔진(fsf.js / fsf.wasm / fsf-asm.js) 빌드 스크립트
# 필요: Linux(또는 WSL), git, python3, Emscripten(emsdk)
# 사용: bash 웹엔진_빌드.sh <Fairy-Stockfish 소스 폴더> <결과 폴더>
#   소스 폴더에는 kakao-rules.patch 와 web-build.patch 가 이미 적용되어 있어야 합니다 (인수인계.md 참고).
set -euo pipefail
SRC="$1/src"; OUT="$2"; mkdir -p "$OUT"
FILES="benchmark.cpp bitbase.cpp bitboard.cpp endgame.cpp evaluate.cpp main.cpp material.cpp misc.cpp \
movegen.cpp movepick.cpp pawns.cpp position.cpp psqt.cpp search.cpp thread.cpp timeman.cpp tt.cpp uci.cpp \
ucioption.cpp tune.cpp syzygy/tbprobe.cpp nnue/evaluate_nnue.cpp nnue/features/half_ka_v2.cpp partner.cpp \
parser.cpp piece.cpp variant.cpp xboard.cpp nnue/features/half_ka_v2_variants.cpp"
CFLAGS="-O3 -flto -include iterator -DUSE_POPCNT -std=c++17 -fno-exceptions -DNDEBUG -DLARGEBOARDS -DPRECOMPUTED_MAGICS -DNNUE_EMBEDDING_OFF -DIS_64BIT"
LFLAGS="-flto -sEXPORTED_FUNCTIONS=_main,_js_command -sEXPORTED_RUNTIME_METHODS=ccall -sALLOW_MEMORY_GROWTH=1 \
-sINITIAL_MEMORY=64MB -sSTACK_SIZE=4MB -sEXIT_RUNTIME=0 -sENVIRONMENT=web,worker,node"
cd "$SRC"
# 1) WebAssembly 판 (보통 이걸 씀)
em++ $CFLAGS $FILES $LFLAGS -o "$OUT/fsf.js"
# 2) WebAssembly를 못 쓰는 브라우저용 순수 JS 판 (engine.js가 ?asm 일 때 사용)
em++ $CFLAGS $FILES $LFLAGS -sWASM=0 -o "$OUT/fsf-asm.js"
ls -la "$OUT"
