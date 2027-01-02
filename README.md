# Kang's Portfolio

<!-- PROJECT LOGO -->
<br />
<p align="center">
  <a href="https://github.com/handykang/gyeongseokKang.github.io">
    <img src="https://user-images.githubusercontent.com/61446585/136156853-333c68c0-aebe-497f-925a-eebea33f53d1.png" alt="Logo" width="100" height="100">
  </a>

  <h3 align="center">Kang's portfolio</h3>

  <p align="center">
    An awesome Portfolio size that uses various Web API & library
  </p>
</p>



## Version History View
### v3
<img width="1652" height="975" alt="image" src="https://github.com/user-attachments/assets/0f283597-972e-4447-a4f7-dbc1dd08d680" />



### v2
![포폴 리뉴얼](https://github.com/handykang/kang_portfolio/assets/61446585/e1db7ffb-8f7b-4770-a5cb-1faee4894321)


### v1
![GIF](https://user-images.githubusercontent.com/61446585/146512241-abf043c1-04fb-4b64-a594-7e6c3ba69f33.gif)


## Change Log
* version 2 -> 3 update ( 2025.10.22 )
  * Next.15, React 19, Tailwind 4, Shadcn-ui
  * support i18n(ko, en)
* version 1 -> 2 update ( 2021.11.24 )
  * design update & component library change(mui -> next ui)  (2024.02.01)
  * migration next.js + react + mui + vercel(ver.2) (2021.11.24)
* version 1
  * WebComponent ( 2021.09.27 )
  * Dark mode Support


## Stack
* Next.js 15(정적 export), React 19, Tailwind 4, next-intl, Cloudflare Workers

## 개발

```sh
pnpm install
pnpm dev        # http://localhost:3000
pnpm build:cf   # 운영과 같은 정적 빌드 → out/
pnpm test       # out/ 을 띄워 단위·e2e·회귀 테스트 (처음 한 번 pnpm exec playwright install chromium)
```

* 내용은 서버 컴포넌트로 그리고, 상태가 필요한 부분만 `"use client"` 로 둔다.
* 문구는 `public/i18n/messages`, 이미지·링크·기간 같은 데이터는 `src/feature/portfolio/model` 에 있다.
* 글꼴은 `scripts/build-font.mjs` 가 dev·build 전에 쓰는 글자만 골라 만든다. 새 글자를 쓰면 개발 서버를 다시 켠다.
* 성능 측정 방법과 기록은 [docs/refactor-2027-01](./docs/refactor-2027-01/README.md) 에 있다.

<!-- LICENSE -->
## License

Distributed under the MIT License. See `LICENSE` for more information.
