# Kiro-Quote 기술 아키텍처 문서

## 1. Architecture design

```mermaid
graph TD
  A[User Browser] --> B[React Frontend Application]
  B --> C[Flask/FastAPI Backend]
  C --> D[SQLite Database]
  
  subgraph "Frontend Layer"
    B
  end
  
  subgraph "Backend Layer"
    C
  end
  
  subgraph "Data Layer"
    D
  end
```

## 2. Technology Description

* Frontend: React\@18 + tailwindcss\@3 + vite

* Backend: Python Flask\@2.3 + SQLite3

* Database: SQLite (파일 기반 데이터베이스)

## 3. Route definitions

| Route            | Purpose                                  |
| ---------------- | ---------------------------------------- |
| /                | 메인 견적 요청 페이지, 웹사이트 종류/페이지 수/디자인 방식/기능 선택 |
| /quote-result    | 견적 결과 페이지, 선택 항목 요약 및 최종 견적 표시           |
| /admin/login     | 관리자 로그인 페이지                              |
| /admin/dashboard | 관리자 대시보드, 견적 항목 관리 및 요청 내역 조회            |

## 4. API definitions

### 4.1 Core API

견적 항목 조회

```
GET /api/options
```

Response:

| Param Name          | Param Type | Description                                  |
| ------------------- | ---------- | -------------------------------------------- |
| options             | array      | 견적 항목 리스트                                    |
| options\[].id       | integer    | 항목 고유 ID                                     |
| options\[].category | string     | 항목 분류 (website\_type, design, feature, page) |
| options\[].name     | string     | 항목 이름                                        |
| options\[].price    | integer    | 항목 가격                                        |

Example

```json
{
  "options": [
    {
      "id": 1,
      "category": "website_type",
      "name": "회사 소개 사이트",
      "price": 500000
    },
    {
      "id": 2,
      "category": "feature",
      "name": "회원가입/로그인",
      "price": 200000
    }
  ]
}
```

견적 계산

```
POST /api/calculate-quote
```

Request:

| Param Name        | Param Type | isRequired | Description   |
| ----------------- | ---------- | ---------- | ------------- |
| selected\_options | array      | true       | 선택된 옵션 ID 리스트 |
| page\_count       | integer    | true       | 페이지 수         |

Response:

| Param Name   | Param Type | Description |
| ------------ | ---------- | ----------- |
| total\_price | integer    | 총 견적 금액     |
| breakdown    | array      | 항목별 상세 내역   |

Example

```json
{
  "selected_options": [1, 2, 5],
  "page_count": 8
}
```

견적 저장

```
POST /api/quotes
```

Request:

| Param Name        | Param Type | isRequired | Description       |
| ----------------- | ---------- | ---------- | ----------------- |
| selected\_options | array      | true       | 선택된 옵션 ID 리스트     |
| total\_price      | integer    | true       | 총 견적 금액           |
| user\_email       | string     | false      | 사용자 이메일 (상담 신청 시) |

Response:

| Param Name | Param Type | Description |
| ---------- | ---------- | ----------- |
| quote\_id  | integer    | 생성된 견적 ID   |
| success    | boolean    | 저장 성공 여부    |

관리자 인증

```
POST /api/admin/login
```

Request:

| Param Name | Param Type | isRequired | Description |
| ---------- | ---------- | ---------- | ----------- |
| username   | string     | true       | 관리자 아이디     |
| password   | string     | true       | 관리자 비밀번호    |

Response:

| Param Name | Param Type | Description |
| ---------- | ---------- | ----------- |
| success    | boolean    | 로그인 성공 여부   |
| token      | string     | 인증 토큰       |

견적 항목 관리 (CRUD)

```
GET /api/admin/options
POST /api/admin/options
PUT /api/admin/options/{id}
DELETE /api/admin/options/{id}
```

견적 요청 내역 조회

```
GET /api/admin/quotes
```

## 5. Server architecture diagram

```mermaid
graph TD
  A[Client / Frontend] --> B[Controller Layer]
  B --> C[Service Layer]
  C --> D[Repository Layer]
  D --> E[(SQLite Database)]
  
  subgraph Server
    B
    C
    D
  end
```

## 6. Data model

### 6.1 Data model definition

```mermaid
erDiagram
  OPTIONS ||--o{ QUOTE_OPTIONS : contains
  QUOTES ||--o{ QUOTE_OPTIONS : includes
  
  OPTIONS {
    integer id PK
    string category
    string name
    integer price
    datetime created_at
  }
  
  QUOTES {
    integer id PK
    text selected_options
    integer total_price
    datetime created_at
    string user_email
  }
  
  QUOTE_OPTIONS {
    integer quote_id FK
    integer option_id FK
  }
```

### 6.2 Data Definition Language

견적 항목 테이블 (options)

```sql
-- create table
CREATE TABLE options (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL CHECK (category IN ('website_type', 'design', 'feature', 'page')),
    name TEXT NOT NULL,
    price INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- create index
CREATE INDEX idx_options_category ON options(category);
CREATE INDEX idx_options_price ON options(price);

-- init data
INSERT INTO options (category, name, price) VALUES
('website_type', '회사 소개 사이트', 500000),
('website_type', '쇼핑몰', 1500000),
('website_type', '포트폴리오 사이트', 800000),
('website_type', '블로그', 400000),
('design', '템플릿 기반 디자인', 200000),
('design', '맞춤형 디자인', 800000),
('feature', '회원가입/로그인', 200000),
('feature', '게시판 (공지사항, Q&A)', 300000),
('feature', '결제 시스템 연동', 500000),
('feature', '갤러리/포트폴리오', 250000),
('feature', '예약 시스템', 400000),
('feature', 'SNS 로그인 연동', 150000),
('feature', '반응형 웹 디자인', 300000),
('page', '추가 페이지당', 50000);
```

사용자 견적 요청 내역 테이블 (quotes)

```sql
-- create table
CREATE TABLE quotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    selected_options TEXT NOT NULL, -- JSON 형태로 저장
    total_price INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    user_email TEXT
);

-- create index
CREATE INDEX idx_quotes_created_at ON quotes(created_at DESC);
CREATE INDEX idx_quotes_total_price ON quotes(total_price DESC);
CREATE INDEX idx_quotes_user_email ON quotes(user_email);
```

관리자 계정 테이블 (admin\_users)

```sql
-- create table
CREATE TABLE admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- init data (기본 관리자 계정: admin/admin123)
INSERT INTO admin_users (username, password_hash) VALUES
('admin', 'pbkdf2:sha256:260000$salt$hash'); -- 실제 구현시 해시화된
```

