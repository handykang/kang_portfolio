# 2027-01 리팩터링 기록

- [기능 목록](./features.md)
- `data/baseline/`: 고치기 전 측정값 (f69183c)
- 화면: `pr-assets/refactor-2027-01` 브랜치 (`before/`, `after/`)

## 측정 환경

- MacBook 10코어, macOS 26, Playwright 1.66 의 Chromium 161 (headless)
- 대상: `pnpm build:cf` 결과물(`out/`). 운영(Cloudflare)과 같은 정적 파일이다.
- 서버: `scripts/perf/static-server.mjs`. 2027-01-01에 확인한 운영 응답과 같게 기본 `cache-control: public, max-age=0, must-revalidate`, ETag/304, br 압축을 쓰고 `_headers`, `_redirects`를 읽는다.
- 외부 주소(GA 포함)는 모두 막는다. 그래서 GA 스크립트의 비용은 전후 모두 빠져 있다.
- 휴대폰: 390×844, 느린 4G(1.6Mbps, 150ms), CPU 4배 감속. 데스크톱: 1440×900, 감속 없음(조작 측정만 CPU 4배).

## 측정 방법

```sh
# 전후를 번갈아(순서도 매번 뒤집어) 잰다
for s in load repeat interact memory; do
  node scripts/perf/measure.mjs --suite $s --runs 7 --out /tmp/$s.json before=/path/out after=out
done
node scripts/perf/screens.mjs out /tmp/shots
E2E_DIR=/path/out pnpm test
```

중앙값과 최소–최대를 함께 남긴다. 범위가 겹치면 "차이 없음"으로 본다.
