# 03 — User Flow

End-to-end flows as mermaid diagrams. Render in any mermaid-aware viewer (GitHub, VS Code, mermaid.live).

## 1. High-level map

```mermaid
flowchart TD
  LP[Landing Page] --> AUTH{Logged in?}
  AUTH -- No --> LOGIN[Login / Signup]
  AUTH -- Yes --> DASH[Dashboard]
  LOGIN --> ONB[Onboarding: set up BYOK key]
  ONB --> DASH
  DASH --> NAS[Naskah AI]
  DASH --> EBK[Ebook AI]
  DASH --> TEL[Teleprompter]
  DASH --> TPL[Template]
  DASH --> HIS[Riwayat]
  DASH --> PRO[Profil]
  DASH --> SUB[Subscription]
```

## 2. Authentication

```mermaid
flowchart TD
  S[Login screen] --> G{Method}
  G -- Google --> GO[Google OAuth via Supabase] --> CB[Callback] --> CHK
  G -- Email --> EM[Email + password] --> V{New user?}
  V -- Yes --> SUP[Sign up] --> VER[Verify email] --> CHK
  V -- No --> SI[Sign in] --> CHK
  G -- Forgot --> FP[Enter email] --> RST[Reset link] --> NEWPW[New password] --> S
  CHK{Profile + key set?}
  CHK -- No --> ONB[Onboarding]
  CHK -- Yes --> DASH[Dashboard]
```

## 3. BYOK onboarding

```mermaid
flowchart TD
  O[Onboarding] --> P[Choose provider: Gemini/OpenAI/Claude/OpenRouter]
  P --> K[Paste API key]
  K --> T[Test key with a tiny call]
  T -- ok --> SAVE[Store client-side localStorage, optional passphrase encrypt]
  T -- fail --> ERR[Show error + help link] --> K
  SAVE --> DASH[Dashboard]
  O -. skip .-> NOKEY[No-key/credit mode prompt - Pro/credits]
```

## 4. Naskah generation → teleprompter → export

```mermaid
flowchart TD
  N[Naskah AI] --> TY[Pick type incl. Other]
  TY --> FRM[Fill form: judul, topik, audience, durasi, gaya, tujuan, CTA, logo]
  FRM --> Q{Quota OK? Free=3/day}
  Q -- No --> UP[Upsell Pro] 
  Q -- Yes --> GEN[Generate - stream]
  GEN --> OUT[Tabs: Lengkap / Outline / Highlight / Ringkas / Panjang]
  OUT --> SAVE[Autosave to history]
  OUT --> ED[Edit / regenerate section]
  OUT --> TEL[Send to Teleprompter]
  OUT --> EXP[Export PDF / TXT]
  TEL --> PLAY[Play with controls + mirror + fullscreen]
```

## 5. Ebook 6-stage flow

```mermaid
flowchart TD
  E[Ebook AI] --> FRM[Form: judul, topik, target, halaman, bab, tone, logo, penulis, tagline]
  FRM --> Q{Quota OK?}
  Q -- No --> UP[Upsell Pro]
  Q -- Yes --> S1[Stage 1: title, premise, outline, TOC]
  S1 --> REV[User reviews/edits outline]
  REV --> S2[Stage 2: generate all chapters]
  S2 --> S3[Stage 3: select illustrations]
  S3 --> S4[Stage 4: build HTML layout + branding]
  S4 --> S5[Stage 5: render HTML to PDF - client Paged.js or Pro microservice]
  S5 --> S6[Stage 6: download PDF / HTML / DOCX]
  S2 -. autosave/resume .-> HIS[Riwayat]
```

## 6. Subscription upgrade

```mermaid
flowchart TD
  SUB[Subscription page] --> PLAN[Pick Pro / credits]
  PLAN --> PAY[Checkout: Stripe or Midtrans/Xendit]
  PAY --> WH[Provider webhook -> Netlify function]
  WH --> UPD[Update subscriptions table in Supabase]
  UPD --> ENT[Entitlements refreshed: unlimited + premium + branding removal]
  ENT --> DASH[Back to app]
```

## 7. Forgot password

```mermaid
flowchart TD
  F[Forgot password] --> E[Enter email] --> L[Supabase sends reset email]
  L --> C[User clicks link] --> R[Set new password] --> S[Sign in]
```

## 8. Quota / free-limit gate (reused)

```mermaid
flowchart TD
  REQ[Generate request] --> RPC[Postgres fn: check_and_increment_quota]
  RPC --> D{Pro?}
  D -- Yes --> OK[Allow]
  D -- No --> CNT{today_count < 3?}
  CNT -- Yes --> INC[increment + allow]
  CNT -- No --> BLK[Block + upsell]
```
