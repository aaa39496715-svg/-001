# Brain Pop: 귀여운 암산 트레이닝

## Version 0.1 (Official Release)

본 프로젝트는 부드러운 파스텔 톤의 젤리 UI를 특징으로 하는 암산 학습 앱입니다.

### 주요 기능
- **암산 게임**: 3가지 난이도(Easy, Normal, Hard) 제공.
- **Normal 모드 특화**: 받아올림/내림이 있는 두 자리 수 계산 로직 적용.
- **사운드 시스템**: Web Audio API를 이용한 자체 합성 전자음(Oscillator).
- **수익화 모델**: 부활 시스템 및 광고 제거 UI (시뮬레이션 포함).
- **테마 시스템**: Berry, Mint, Lemon 3가지 파스텔 테마 제공.

### 안드로이드 빌드 가이드
1. 의존성 설치: `npm install`
2. 안드로이드 빌드: `npm run build:android`
3. 안드로이드 플랫폼 추가 (최초 1회): `npx cap add android`
4. 안드로이드 스튜디오 열기: `npm run open-android`

---
*소스 코드가 동결되었습니다. 배포 설정 외의 로직 수정은 금지됩니다.*