# Hawaii Honeymoon Guide — /hawaii/

## Purpose / 목적
- 기존 공개 GitHub Pages 저장소의 **\`/hawaii/\` 새 경로에만 배포**한 개인 하와이 여행 가이드입니다.
- 기존 \`index.html\`, \`/bride/\`, 사진·갤러리·음악 설정, 기타 청첩장 기능은 수정하지 않습니다.
- 목표 디자인: 사용자가 제시받은 하와이 여행 매거진형 시안(야자수·해변 커버, 짙은 초록, 사진형 권역 카드, 모바일 하단 메뉴).
- 노래는 구현하지 않습니다.

## Source of truth / 원천
- 원천: 하와이 신혼여행 Google Sheet 스냅샷 (2026-11-29 기준).
- \`data.json\`: 공개 배포가 가능한 정보만 남긴 **비식별화 사본**.
- 주요 목록: 14개 권역, 기본 장소 94개, 운영 상세 34개, 준비물 116개, 구매·숙소 비치 확인 44개, 기념품 46개, 출처·후기 12개.
- 관광지는 날짜별로 고정하지 않습니다. 항공·숙소·렌터카만 '확정 일정'에 나타납니다.
- 영업시간·가격·휴관·주차·예약 조건은 시트 조사 시점 정보입니다. 방문 전 공식 운영처를 확인하세요.

## Files
| 파일 | 역할 |
|---|---|
| \`index.html\` | 접근성 메타데이터·앱 뼈대 |
| \`styles.css\` | 모바일/PC 디자인·반응형 배치 |
| \`app.js\` | 통합·메뉴별 검색, 지역·장소 목록, 체크, 자료 갤러리, 보안 |
| \`data.json\` | 공개 가능한 정적 데이터 |
| \`sw.js\` | /hawaii/ 경로만을 위한 기본 오프라인 캐시 |

## Features
- 글로벌 전체 검색, 메뉴별 검색, 섬·권역·기념품 가격대 필터.
- 사진 권역 카드 14개, 장소·맛집·쇼핑·체험 정보 및 Google Maps 검색 URL.
- 확정 이동·숙소, 준비물 체크, 숙소 비치 여부 점검, 기념품 구매 표시, 장소 즐겨찾기/메모.
- 민감 문서용 갤러리: 항공권 / 숙박 / 렌터카 / 보험증권 / 예약·입장권 / 식당·투어 / 기타.
- 갤러리의 제목·설명·파일은 AES-256-GCM 암호화 후 현재 브라우저 IndexedDB에만 저장합니다. 키는 PBKDF2-SHA256(220000회)으로 만들며 비밀번호는 저장하지 않습니다.
- 이미지 최대 18MB 업로드, 큰 이미지는 자동 축소(1600px), PDF 보관. 자료별 확인/설명 변경/삭제 가능.
- 암호화 백업(JSON) 내보내기·복원. 서로 다른 브라우저/기기 간 자동 동기화 **없음**.
- 서비스워커로 HTML·CSS·JS·JSON 기본 오프라인 대응. 외부 사진·Google Maps는 오프라인에서 보장되지 않습니다.

## Security / 개인정보
- GitHub 저장소와 Pages는 **공개**입니다. 사용자의 원본 비자·여권·항공권·호텔 예약번호·보험증권·숙소 출입코드는 이 저장소에 업로드하지 마세요.
- 보관함은 로컬에서 암호화되지만 브라우저 데이터 삭제, 기기 분실·고장, 백업/비밀번호 분실 시 복구할 수 없습니다.
- 암호화는 저장된 데이터 보호 목적이며, 공유 기기·악성 확장프로그램·사이트 JS 변조 같은 위협을 완전히 방지하지는 않습니다.
- 장소 메모·준비물 체크·즐겨찾기는 localStorage에 저장하며 **암호화하지 않습니다.** 민감정보는 입력하지 마세요.
- 제공된 지도 링크는 Google Maps만 사용합니다.

## Deployment / 검증
1. 기존 main HEAD / tree / root \`index.html\` SHA를 읽습니다.
2. 변경 경로를 \`hawaii/\` 아래 파일 5개로 제한하여 Git Data API로 단일 새 tree·commit을 만듭니다.
3. 충돌 없는 fast-forward로 main을 업데이트합니다(force 금지).
4. 원본 \`index.html\`과 기존 wedding 경로의 파일 SHA 불변을 확인합니다.
5. \`https://ljdalbong.github.io/wedding_qr_url/hawaii/\` HTTPS 응답과 CSS·JS·JSON 로딩을 확인합니다.
6. 통합/메뉴별 검색, 14권역, 116준비물, 46기념품, 갤러리 암호화/백업/복원, Google Maps 길찾기 링크를 시험합니다.
7. 320/375/390/430px, 실제 iPhone Safari 화면은 **독립 검증 항목**입니다. 브라우저 시뮬레이션 결과를 iPhone 실기기 PASS로 표기하지 않습니다.
8. 수정 전후 실패·시도·원인 및 반영 커밋을 함께 기록합니다.

## Photo credits
- Waikiki: [Diamond Head view from Waikiki.JPG](https://commons.wikimedia.org/wiki/File:Diamond_Head_view_from_Waikiki.JPG), Wikimedia Commons.
- Kailua: [Kailua Beach Park - Oahu - Hawaii.jpg](https://commons.wikimedia.org/wiki/File:Kailua_Beach_Park_-_Oahu_-_Hawaii.jpg).
- North Shore: [North Shore Oahu.jpg](https://commons.wikimedia.org/wiki/File:North_Shore_Oahu.jpg).
- Kualoa: [Kualoa Ranch 2014.jpg](https://commons.wikimedia.org/wiki/File:Kualoa_Ranch_2014.jpg).
- Volcanoes: [Hawaii Volcanoes National Park.jpg](https://commons.wikimedia.org/wiki/File:Hawaii_Volcanoes_National_Park.jpg).
- 실제 라이선스·저작자·저작자표시 요건은 원본 Commons 각 파일 페이지를 확인합니다.

## Known limitations / 후속
- 브라우저 로컬 저장의 기기 간 자동 동기화 없음. 백업 필수.
- 구글시트의 모든 URL 원문을 순수값으로 추출하지 못한 일부 링크는 명칭 기반 Google Maps 검색으로 대체. 사용자 개별 확인 필요.
- 원본 장소 94개와 운영정보 34개 간 이름이 완전히 같지 않은 항목은 UI에서 구분해 보여줍니다. 자동 병합 확정하지 않음.
- Google Maps 경로·정확한 점포 주소는 검색 결과를 현장에서 확인합니다.
- 실기기 HTTPS 사진 표시·iPhone 백업/복원 시험은 실제 결과를 보고서에 기록해야 완료입니다.

## 2026-11-29 QA / public privacy correction v3
- Counts preserved: 14 regions / 94 places / 34 detailed records / 116 packing / 44 purchase checks / 46 gifts / 12 reviews.
- Recovered 34 official/product hyperlinks and 12 review hyperlinks from Google Sheets source formulas.
- Removed personally specific visa/ESTA assignment and old private checklist notes from publicly accessible JSON.
- Document gallery title/notes/file stored encrypted in browser IndexedDB; localStorage check/favorite/place notes remain unencrypted, and storage is shared at GitHub Pages origin scope.
- Fixed local search against region labels and corrected Hwy 83 region assignment; rejected malformed backup before destructive restore.
- No wedding root/bride files modified. Physical iPhone and end-to-end encrypted gallery upload/restore remain HOLD.
