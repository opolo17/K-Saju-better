# 배포 가이드 (Vercel & Netlify)

## 🎯 배포 플랫폼 선택

이 프로젝트는 **Vercel**과 **Netlify** 모두 지원합니다. 원하는 플랫폼을 선택하세요.

- **Vercel**: 빠른 배포, Next.js/Vite 최적화
- **Netlify**: 강력한 폼 처리, 서버리스 함수 지원

---

# 🚀 Netlify 배포 가이드

## 📋 사전 준비사항

1. **Netlify 계정 생성**
   - [netlify.com](https://netlify.com)에서 계정 생성 (GitHub 계정으로 연동 권장)

2. **필수 환경 변수 준비**
   - `VITE_SUPABASE_URL`: Supabase 프로젝트 URL
   - `VITE_SUPABASE_ANON_KEY`: Supabase Anon Key
   - `VITE_OPENAI_API_KEY`: OpenAI API Key (선택사항, 이름 생성 기능 사용 시 필요)

## 🚀 배포 방법

### 방법 1: Netlify CLI 사용 (권장)

1. **Netlify CLI 설치**
   ```bash
   npm install -g netlify-cli
   ```

2. **Netlify 로그인**
   ```bash
   netlify login
   ```

3. **프로젝트 초기화 (처음 한 번만)**
   ```bash
   netlify init
   ```
   - 프롬프트에서:
     - Create & configure a new site 선택
     - 사이트 이름 입력 (또는 자동 생성)
     - Build command: `npm run build`
     - Directory to deploy: `dist`

4. **배포**
   ```bash
   # 프로덕션 배포
   netlify deploy --prod
   
   # 또는 드래그 앤 드롭
   netlify deploy --prod --dir=dist
   ```

5. **환경 변수 설정**
   ```bash
   # CLI로 설정
   netlify env:set VITE_SUPABASE_URL "your-url"
   netlify env:set VITE_SUPABASE_ANON_KEY "your-key"
   netlify env:set VITE_OPENAI_API_KEY "your-key"  # 선택사항
   ```
   
   또는 Netlify 대시보드에서:
   - Site settings → Environment variables
   - 변수 추가

### 방법 2: GitHub 연동 (자동 배포) - 추천!

1. **GitHub에 코드 푸시**
   ```bash
   git add .
   git commit -m "Add Netlify deployment config"
   git push origin main
   ```

2. **Netlify에서 프로젝트 Import**
   - [app.netlify.com](https://app.netlify.com) 접속
   - "Add new site" → "Import an existing project"
   - GitHub 저장소 선택

3. **빌드 설정 확인**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - (자동으로 `netlify.toml`에서 감지됨)

4. **환경 변수 설정**
   - Site settings → Environment variables
   - 다음 변수 추가:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
     - `VITE_OPENAI_API_KEY` (선택사항)

5. **Deploy site 클릭**

### 방법 3: 드래그 앤 드롭 (간단한 테스트용)

1. **로컬에서 빌드**
   ```bash
   npm run build
   ```

2. **Netlify Drop에 배포**
   - [app.netlify.com/drop](https://app.netlify.com/drop) 접속
   - `dist` 폴더를 드래그 앤 드롭
   - (환경 변수는 이 방법으로는 설정 불가)

## ⚙️ Netlify 설정 파일

프로젝트에 다음 파일들이 포함되어 있습니다:

- **netlify.toml**: 빌드 설정 및 리다이렉트 규칙
- **public/_redirects**: React Router를 위한 SPA 리다이렉트

## 🔄 자동 배포

GitHub 연동 시:
- `main` 브랜치에 푸시하면 자동으로 프로덕션 배포
- Pull Request 생성 시 프리뷰 배포
- 브랜치별 프리뷰 URL 자동 생성

## 📝 환경 변수 확인

배포 후 다음을 확인하세요:

1. **Supabase 연결 확인**
   - 로그인/회원가입 기능 테스트
   - 데이터베이스 쿼리 동작 확인

2. **OpenAI API (선택사항)**
   - 이름 생성 기능 테스트
   - API 키가 없어도 다른 기능은 정상 작동

## 🐛 문제 해결

### 빌드 실패 시

1. **로컬에서 빌드 테스트**
   ```bash
   npm run build
   ```

2. **환경 변수 확인**
   - Netlify 대시보드에서 환경 변수가 올바르게 설정되었는지 확인
   - 변수명 앞에 `VITE_` 접두사가 있는지 확인

3. **빌드 로그 확인**
   - Netlify 대시보드 → Deploys → 해당 배포의 로그 확인

### 라우팅 문제

- `netlify.toml`과 `public/_redirects` 파일이 올바른지 확인
- 모든 경로가 `/index.html`로 리다이렉트되는지 확인

## 📚 추가 리소스

- [Netlify 공식 문서](https://docs.netlify.com/)
- [Netlify CLI 문서](https://cli.netlify.com/)
- [Vite 배포 가이드](https://vitejs.dev/guide/static-deploy.html)

---

# 🚀 Vercel 배포 가이드

## 📋 사전 준비사항

1. **Vercel 계정 생성**
   - [vercel.com](https://vercel.com)에서 계정 생성 (GitHub 계정으로 연동 권장)

2. **필수 환경 변수 준비**
   - `VITE_SUPABASE_URL`: Supabase 프로젝트 URL
   - `VITE_SUPABASE_ANON_KEY`: Supabase Anon Key
   - `VITE_OPENAI_API_KEY`: OpenAI API Key (선택사항, 이름 생성 기능 사용 시 필요)

## 🚀 배포 방법

### 방법 1: Vercel CLI 사용 (권장)

1. **Vercel CLI 설치**
   ```bash
   npm install -g vercel
   ```

2. **Vercel 로그인**
   ```bash
   vercel login
   ```

3. **프로젝트 배포**
   ```bash
   # 프로덕션 배포
   npm run deploy
   
   # 또는 직접 실행
   vercel --prod
   ```

4. **환경 변수 설정**
   - 배포 중 프롬프트가 나타나면 환경 변수를 입력하거나
   - Vercel 대시보드에서 설정:
     - 프로젝트 선택 → Settings → Environment Variables
     - 다음 변수 추가:
       - `VITE_SUPABASE_URL`
       - `VITE_SUPABASE_ANON_KEY`
       - `VITE_OPENAI_API_KEY` (선택사항)

### 방법 2: GitHub 연동 (자동 배포)

1. **GitHub에 코드 푸시**
   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

2. **Vercel에서 프로젝트 Import**
   - [vercel.com/new](https://vercel.com/new) 접속
   - GitHub 저장소 선택
   - 프로젝트 Import

3. **빌드 설정 확인**
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

4. **환경 변수 설정**
   - Environment Variables 섹션에서 추가:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
     - `VITE_OPENAI_API_KEY` (선택사항)

5. **Deploy 클릭**

## ⚙️ 빌드 설정

프로젝트는 이미 다음 설정이 완료되어 있습니다:

- **vercel.json**: React Router를 위한 rewrite 설정
- **package.json**: 빌드 스크립트 포함
- **vite.config.ts**: Vite 빌드 설정

## 🔄 자동 배포

GitHub 연동 시:
- `main` 브랜치에 푸시하면 자동으로 프로덕션 배포
- 다른 브랜치에 푸시하면 프리뷰 배포

## 📝 환경 변수 확인

배포 후 다음을 확인하세요:

1. **Supabase 연결 확인**
   - 로그인/회원가입 기능 테스트
   - 데이터베이스 쿼리 동작 확인

2. **OpenAI API (선택사항)**
   - 이름 생성 기능 테스트
   - API 키가 없어도 다른 기능은 정상 작동

## 🐛 문제 해결

### 빌드 실패 시

1. **로컬에서 빌드 테스트**
   ```bash
   npm run build
   ```

2. **환경 변수 확인**
   - Vercel 대시보드에서 환경 변수가 올바르게 설정되었는지 확인
   - 변수명 앞에 `VITE_` 접두사가 있는지 확인

3. **빌드 로그 확인**
   - Vercel 대시보드 → Deployments → 해당 배포의 로그 확인

### 라우팅 문제

- `vercel.json`의 rewrite 설정이 올바른지 확인
- 모든 경로가 `/index.html`로 리다이렉트되는지 확인

## 📚 추가 리소스

- [Vercel 공식 문서](https://vercel.com/docs)
- [Vite 배포 가이드](https://vitejs.dev/guide/static-deploy.html)

