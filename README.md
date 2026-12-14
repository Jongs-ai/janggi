# Jong's 장기

종재의 장기 고수되기 프로젝트 입니다. 카카오 장기 규칙으로 AI와 급수전을 두고, 복기·묘수풀이·랭킹을 할 수 있는 웹 장기판이에요.

- 사이트: https://jongs-ai.github.io/janggi/
- 로그인: 구글 계정 (기록과 랭킹은 Firebase에 저장)

## 오픈소스 고지

AI와 분석은 [Fairy-Stockfish](https://github.com/fairy-stockfish/Fairy-Stockfish) (GPL v3)를 브라우저용(WebAssembly)으로 빌드해 씁니다.
`engine-source/` 에 원본에 적용한 수정 패치(카카오 규칙 `janggikakao` 변형, 브라우저 단일 스레드 빌드)와 빌드 스크립트가 있습니다.
엔진 파일(`fsf.js`, `fsf.wasm`, `fsf-asm.js`)은 [GPL v3](LICENSE-GPL3.txt)를 따릅니다.
