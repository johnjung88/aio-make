# AIO MAKE STUDIO

AI 드라마 · 영화 · 예능 제작과 AI 인플루언서 운영을 소개하는 사이트입니다

## 로컬 실행

Windows Node.js 24에서 저장소 루트에서 실행합니다

```powershell
npm ci --ignore-scripts
npm run dev -- --hostname 127.0.0.1 --port 3100
```

일반 상태에서 게시된 영상은 0건입니다. 작품과 계정 목록을 볼 수 있으며 아직 열리지 않은 화와 인물 상세 주소는 404입니다. 루프백에 묶은 서버를 실행할 때 `$env:AIO_STUDIO_LOCAL_REVIEW='1'`을 지정하면 `/works/ai-boyfriend/1`과 `/influencers/babwoosung`의 검토 화면을 볼 수 있습니다. 검토를 마치면 해당 환경변수를 제거합니다

## 자료와 검증

- `content/studio/catalog.ts`에서 작품 · 화 · 편 · 인물 · 채널 · 자매 사이트 자료를 관리합니다
- `lib/studio/catalog.ts`에서 게시 여부를 판단하고 화면 · 검색 정본이 같은 판정을 사용합니다
- 문의는 `POST /api/contact`로 받습니다. 관리자와 CSV는 기존 v1 문의와 스튜디오 v2 문의를 함께 읽습니다. 배포 미리 보기에서는 유효한 요청도 503으로 차단됩니다
- 로컬 접수 시험은 `LOCAL_ADMIN_ENABLED=true`와 새로운 절대 `LOCAL_DATA_DIR`을 지정한 PGlite에서 실행합니다. `AIO_QA_USERNAME`과 `AIO_QA_PASSWORD`에는 그 서버에서 만든 로컬 검증 계정을 지정합니다. 실제 메일 키와 전환 키는 연결하지 않습니다

빌드와 dev를 동시에 실행하지 않습니다

```powershell
npm run lint
npm test
npm run build
npm run typecheck
npm run start -- --hostname 127.0.0.1 --port 3100
```

```powershell
node tests/studio-http.mjs http://127.0.0.1:3100
```

격리한 문의 서버에서는 위 명령에 `--inquiries`를 붙여 저장 · 중복 · 관리자 · CSV를 확인합니다. `AIO_QA_FORBIDDEN_NAMES`를 비공개 검수 입력으로 지정하면 게시 0 상태의 HTML·RSC 및 검색 자료에서 이름을 검사합니다. 값은 정규식 문자열의 JSON 목록입니다. 공개 계정명에 겹쳐 들어간 문자열은 정규식에서 제외할 수 있습니다. 값이 없으면 실제 이름 대조만 건너뜁니다

화면 검수는 루프백 검토를 켜고 저장소 루트에서 실행합니다. 확정 시안도 대조하려면 `AIO_QA_REFERENCE_ROOT`에 시안 폴더들의 상위 절대 경로를 지정합니다

```powershell
ego-browser skill
$OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$repo = ConvertTo-Json -InputObject (Get-Location).Path -Compress
$reference = ConvertTo-Json -InputObject $env:AIO_QA_REFERENCE_ROOT -Compress
$(
  "globalThis.studioRepo = $repo; globalThis.studioReferenceRoot = $reference;"
  Get-Content -Raw -Encoding UTF8 -LiteralPath 'tests/studio-visual.mjs'
) | ego-browser nodejs
```

화면별 대조와 캡처는 `.git/studio-visual-artifacts`에 생성됩니다. 검수 뒤 같은 이고라이트 작업 칸에서 `task.finish({ keep: [] })`를 실행합니다. 원격 반영 전에는 검토용 스틸 · 인물 그림 · 작품/인물 공개 여부를 승인받습니다
