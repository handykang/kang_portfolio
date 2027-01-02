# BeUI 컴포넌트와 되살린 효과

main(f69183c)의 `src/components/motion/*` 를 [BeUI](https://beui.dev) 레지스트리(`https://beui.dev/r/<이름>.json`, 2027-01-02에 받음)와 한 줄씩 비교했다.
"고친 점"은 main 의 파일에서 이번에 바꾼 것이고, 모든 파일에 공통인 한 줄은 아래에 따로 적는다.

| 컴포넌트 | 쓰는 곳 | main 이 BeUI 와 같은지 | 이번에 고친 점과 이유 |
| --- | --- | --- | --- |
| `theme-toggle` | 오른쪽 위 테마 단추 | 같음(줄바꿈만 다름) | 연달아 누르면 나던 처리 안 된 오류를 막고, 전환이 실행되는 순간의 화면을 보고 뒤집는다. 붙기 전 한 순간 비던 아이콘을 보이게 했다 |
| `action-swap` (theme-toggle 이 씀) | 해·달 아이콘 | 조금 이전 판. 쓰지 않는 글자 단위 애니메이션 쪽만 다름 | 없음 |
| `copy-button` | 이메일 복사 | 같음(줄바꿈만 다름) | 없음 |
| `text-morph` (copy-button 이 씀) | 복사 → 복사됨 글자 | 같음(줄바꿈만 다름) | 없음 |
| `number-ticker` | 첫 화면의 연차 | 조금 이전 판. `animateOnMount` 옵션과 앞뒤 글자의 공백 처리가 없음 | 없음 |
| `scroll-reveal` | 구역 제목과 설명 | 조금 이전 판. 움직임 줄이기일 때의 시작값만 다름 | 없음 |
| `tilt-card` | 프로젝트 카드 | 오너가 고친 것: 모서리 둥글기 `xl`, 빛 반사는 가리킬 때만 6% | 없음 |
| `text-shimmer` | 첫 화면 영어 한 줄 | 같음(줄바꿈만 다름) | 없음 |

`src/lib/{ease,i18n,sound,audio-context,text-shimmer}`, `src/lib/sounds/*`, `src/lib/hooks/use-hover-capable` 도 main 의 BeUI 파일 그대로다.

**공통으로 바꾼 한 줄:** `import { motion } from "motion/react"` → `import * as motion from "motion/react-m"`.
드래그와 레이아웃 기능을 뺀 motion 이다. 여기서 쓰는 컴포넌트에는 그 기능이 없어 모양과 움직임은 같다.

BeUI 는 아니지만 main 에 있던 효과도 되살렸다. 공통 한 줄 말고는 파일을 고치지 않았다.

| 효과 | 파일 | 출처 |
| --- | --- | --- |
| 독 확대 | `src/components/ui/dock.tsx` | Magic UI |
| 낱말이 차례로 올라오는 글자 | `src/components/ui/text-animate.tsx` | Magic UI |
| 펴지며 나타나 튀는 맨 위로 단추 | `src/shared/motion/scroll-to-top.tsx` | main 의 코드와 같은 값. 자리는 독 위 |

## 늦게 붙이는 방법

`src/shared/motion/deferred.tsx` 가 맡는다.

1. 서버는 움직임 없는 같은 모양(`Plain`)으로 그린다. 스크립트가 없어도 보인다.
2. 페이지가 붙은 뒤 motion 과 컴포넌트를 받아 원본으로 바꾼다. 초점은 같은 자리로 넘기고, 열린 창이나 메뉴가 있으면 닫힌 뒤에 바꾼다.
3. 못 받으면 1초, 4초 뒤에 다시 받아 보고, 끝내 안 되면 `Plain` 이 남는다. `Plain` 의 단추도 혼자 동작한다.

- 스스로 숨었다 나타나는 구역 제목은 아직 화면에 없을 때만 바꾼다. 이미 보이는 글은 숨기지 않는다.
- 카드 기울기는 원본도 움직이지 않는 터치 기기와 움직임 줄이기 설정에서는 받지 않는다.
- `React.lazy` 와 `Suspense` 를 쓰지 않은 이유: HTML 이 커지면 React 가 그 조각을 숨은 `div` 로 빼서, 스크립트가 없을 때 보이지 않는다.

## main 과 비교

`tests/e2e/effects.spec.ts` 는 main 에서 잰 값을 기대값으로 쓴다. 같은 시험이 main 빌드와 지금 빌드에서 모두 통과하고, CSS 로 대신했던 판(96f629d)에서는 모두 실패한다.

```sh
E2E_DIR=<main 빌드 폴더> pnpm exec playwright test --project=chromium tests/e2e/effects.spec.ts
```
