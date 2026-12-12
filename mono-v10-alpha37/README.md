# MONO Drive Companion · Alpha 37

개인 Android 휴대폰에서 사용하는 차량용 음성 동반자입니다. Vosk 한국어 모델이 포함되어 있습니다.

## 설치

1. 프로젝트 ZIP을 새 폴더에 풀고 Android Studio에서 `settings.gradle`이 있는 폴더를 엽니다.
2. Android SDK 35와 JDK 17을 준비하고 Gradle 동기화를 완료합니다. 프로젝트 기준 Gradle은 8.9입니다.
3. 휴대폰의 USB 디버깅을 켜고 연결한 뒤 Android Studio에서 기기를 선택하고 **Run**을 누릅니다. 기존 앱을 업데이트하려면 기존과 같은 서명을 사용하세요.
4. Windows에서 APK 파일만 만들려면 프로젝트 Terminal에서 다음 명령을 실행합니다.

```powershell
powershell -ExecutionPolicy Bypass -File .\build-debug.ps1
```

APK는 `app/build/outputs/apk/debug/app-debug.apk`에 생성됩니다. 모델은 이미 들어 있어 별도 설치 명령이 필요하지 않습니다.

## 처음 한 번 설정

설정 하단에 **9447** 입력 → 사용할 발급처 체크 → 키 입력 → **설정 저장**. Android는 키를 기기에 암호화해 보관합니다.

| 발급처 | 사용하는 기능 |
|---|---|
| Google Gemini | 실시간 AI 음성 대화 |
| 카카오 REST API 키 | 목적지 이름 검색, 자동차 예상 시간과 거리, 경로 출발 구간의 주유·충전 시설 검색 |
| 공공데이터포털 | 기상·대기질·관광·충전소 수동 조회. 서비스별 승인 후 동일 키 한 번 등록 |
| 오피넷 · 선택 | 전국 평균 유가 수동 조회 |
| ITS · 선택 | 교통 소통 및 돌발 정보 수동 조회. 기존 내비를 사용하면 체크 해제 |

카카오 앱에서 로컬 API와 자동차 길찾기 이용 조건 및 쿼터를 확인하세요. OpenRouteService 키는 필요하지 않습니다.

## 음성으로 묻기

홈 → 실시간 AI 연결 → 음성 전송 및 위치·목적지 공유 동의 → 연결. 정차 상태에서 “서울역까지 차로 얼마나 걸려?”라고 물어보세요. 같은 이름의 후보가 여러 곳이면 주소를 확인한 후 선택합니다. 카카오에서 받은 거리와 예상 시간을 표시합니다.

“서울역 가는 길에 출발 지점 근처 주유소 있어?”라고 물으면 출발 반경 5km에서 조회한 최대 15개 후보 중 경로 첫 6km에서 500m 이내인 시설을 찾습니다. 도로 진입 가능 여부와 유가는 별도 확인이 필요합니다. 실시간 음성 길찾기는 Android 앱에서 사용하세요.

오프라인 Vosk에서는 호출 이름을 먼저 말한 뒤 9초 이내에 “다음 곡”, “속도만 보여줘” 등 내장 명령을 말하세요. 차량 블루투스 사용 시 내장 마이크 사용 가능 여부는 기기에서 확인하세요. YouTube Music은 알림 접근을 허용하고 음악 앱을 선택해 제어합니다. 애니메이션 테스트 코드는 **5031**입니다.

## 검증 및 참고 자료

JavaScript 문법과 모의 응답으로 목적지 검색·후보 선택·예상 시간·경로 주변 시설·동의 없는 요청 차단을 검사했습니다. Alpha 37의 APK 빌드, 실기기 음성 인식, 카카오 실계정 응답은 미검증입니다.

[카카오 로컬 API](https://developers.kakao.com/docs/ko/local/dev-guide) · [자동차 길찾기](https://developers.kakaomobility.com/guide/navi-api/directions.html) · [쿼터 및 가격](https://developers.kakaomobility.com/price/)

기능별 키 발급 안내는 `MONO_API_Guide.html`, 이전 변경 기록은 `UPDATE_ALPHA*.md`에 있습니다.
