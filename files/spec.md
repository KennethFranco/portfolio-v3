# Software Specification: Modernist Interactive Portfolio & AI Agent

## 1. Executive Summary

### 1.1 Overview

This document specifies the architecture for Kenneth Franco's portfolio website based on the audited Modernist Design System prototype (`references/Portfolio.dc.html`). The site will be built as a high-performance **Next.js 14+ (App Router)** application managed with **`pnpm`**, styled via **Tailwind CSS** and **`shadcn/ui`** customized to adhere strictly to Modernist CSS design system tokens (`references/styles.css`).

Key visual design tenets include:
* **0px border radius** across all surfaces, buttons, tags, badges, and inputs.
* **2px solid dividers** (`border-[#201e1d]/40`) separating layout modules.
* **Archivo typography** across headings and body text.
* **#ec3013 primary accent red** on a `#f3f2f2` light ground.
* Pure black-and-white **`.grayscale` image treatment**.

The platform features a **Tri-Mode View Architecture**:

1. **`default` Mode**: A high-density, 12-column architectural grid showcase featuring Hero, About, Experience, Skills, Projects, and Contact sections.
2. **`terminal` Mode**: An in-browser UNIX-like shell CLI powered by a browser-persisted virtual filesystem (`localStorage`) supporting commands (`help`, `about`, `experience`, `projects`, `skills`, `contact`, `resume`, `whoami`, `pwd`, `ls`, `cd`, `cat`, `mkdir`, `touch`, `rm`, `echo`, `clear`, `theme`).
3. **`ai` Mode ("ASK KENNETH — AI")**: An interactive assistant powered by the **Google Gemini API** invoked securely via **Next.js Server Actions** (`'use server'`), featuring:
   * **Q&A (`ask` sub-mode)**: Real-time contextual Q&A with dynamic jump-links back to classic portfolio sections.
   * **Job Description Matcher (`jd` sub-mode)**: A recruiter-facing tool that evaluates job posting text against Kenneth's profile.
   * **Interactive Utilities**: Suggested prompt chips, follow-up prompt pills, and conversation transcript copying.

---

### 1.2 Goals vs. Non-Goals

#### Goals

* **Next.js 14+ App Router Port**: Complete migration from static `<x-dc>` prototypes to clean React Server and Client Components using `pnpm`.
* **Public API Avoidance via Next.js Server Actions**: Utilize Server Actions (`chatAction`, `matchJdAction`) rather than public HTTP endpoints (`/api/...`), hiding API boundaries and keys from client inspection.
* **Strict Modernist Design System Integrity**: 100% token adherence via `shadcn/ui` + Tailwind CSS mapped to `references/styles.css`.
* **Google Gemini API Integration**: Direct SDK invocation within Server Actions utilizing structured JSON context (`data/profile.json`) for low-latency responses.
* **Cross-Mode State Synchronization**: Smooth transition from AI conversation suggestions directly to target DOM anchors in the `default` portfolio layout.
* **Virtual Browser Shell**: Fully functioning terminal CLI with stateful filesystem operations, tab-completion, and command history.
* **Reference Context Adherence**: Build scripts and components must align with assets placed in the `references/` directory.

#### Non-Goals

* **Public REST/GraphQL API Routes**: No HTTP `/api/` endpoints will be exposed to prevent public endpoint scanning or direct API abuse.
* **Vector Database / RAG Overhead**: Pinecone/Supabase PGVector setup is intentionally excluded as structured JSON context fits cleanly within Gemini's context window.
* **External CMS**: No headless CMS (e.g., Sanity/Strapi); `/data/profile.json` remains the single source of truth for resume data.
* **Multi-User Backend Auth**: No login required; terminal and AI interactions operate in guest mode.

---

## 2. System Architecture & Data Schemas

### 2.1 Component & Server Action Architecture Diagram

```
+-------------------------------------------------------------------------+
|                        Next.js 14 App (pnpm)                            |
|                                                                         |
|  +-------------------------------------------------------------------+  |
|  |             Header Mode Switcher (Sticky Island Bar)              |  |
|  |             [ default ]    [ terminal ]    [ ai ]                 |  |
|  +-------------------------------------------------------------------+  |
|                                  |                                      |
|          +-----------------------+-----------------------+              |
|          |                       |                       |              |
|          v                       v                       v              |
|   +--------------+       +---------------+       +---------------+    |
|   | default View |       | terminal View |       |    ai View    |    |
|   | (12-Col Grid |       | (CLI Shell +  |       | (Chat / JD +  |    |
|   | + shadcn)    |       | localStorage) |       |  shadcn UI)   |    |
|   +--------------+       +---------------+       +-------+-------+    |
|                                                          |              |
|                                           (Server Action Invocation)    |
|                                                          v              |
|                                                 +---------------+       |
|                                                 | Server Actions|       |
|                                                 | ('use server')|       |
|                                                 |  - chatAction |       |
|                                                 |  - matchJdAction      |
|                                                 +-------+-------+       |
|                                                         |               |
|                                                         v               |
|                                                 +---------------+       |
|                                                 | Google Gemini |       |
|                                                 | API (1.5)     |       |
|                                                 +---------------+       |
+-------------------------------------------------------------------------+
```

---

### 2.2 Data Schemas

#### A. Master Candidate Profile (`data/profile.json`)

```json
{
  "personal": {
    "name": "Kenneth Franco",
    "title": "Software Engineer",
    "email": "hello@kennethfranco.com",
    "bio": "Lorem ipsum dolor sit amet, consectetur adipiscing elit...",
    "stats": [
      { "label": "Years Experience", "value": "+3" },
      { "label": "Completed Projects", "value": "+12" },
      { "label": "Internships Completed", "value": "+2" }
    ],
    "socials": {
      "github": "https://github.com",
      "linkedin": "https://linkedin.com"
    }
  },
  "experience": [
    {
      "id": "company-one",
      "period": "2024 — Present",
      "company": "Company Name One",
      "role": "Senior Engineer",
      "description": "Lorem ipsum dolor sit amet consectetur adipiscing elit...",
      "tags": ["Lorem", "Ipsum", "Dolor"]
    },
    {
      "id": "company-two",
      "period": "2023 — 2024",
      "company": "Company Name Two",
      "role": "Software Engineer",
      "description": "Ut enim ad minim veniam quis nostrud exercitation...",
      "tags": ["Sitamet", "Consectetur"]
    }
  ],
  "skills": ["Lorem", "Ipsum", "Dolor", "Sitamet", "Consectetur", "Adipiscing", "Eiusmod", "Tempor", "Incididunt"],
  "projects": [
    {
      "id": "lorem-ipsum-app",
      "title": "Lorem Ipsum App",
      "description": "Web app, lorem ipsum stack.",
      "stack": ["Lorem", "Ipsum"],
      "demoUrl": "https://example.com",
      "repoUrl": "https://github.com"
    }
  ]
}
```

#### B. Terminal Virtual Filesystem Schema (`types/terminal.ts`)

```typescript
export type FSNodeType = 'file' | 'dir';

export interface FSNode {
  type: FSNodeType;
  content?: string;
  children?: Record<string, FSNode>;
}

export interface TerminalHistoryEntry {
  cmd: string | null;
  output: string;
  links?: Array<{ label: string; href: string }>;
}
```

#### C. AI Assistant Message Schema (`types/ai.ts`)

```typescript
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  tag?: 'from resume' | 'general' | null;
  jumpSection?: 'about' | 'experience' | 'skills' | 'contact' | 'projects' | null;
  seen?: boolean;
  timestamp: number;
}
```

---

## 3. API & Function Interfaces

### 3.1 Next.js Server Actions (`app/actions/*`)

#### Action 1: `chatAction(messages: ChatMessage[])`

**File**: `app/actions/chat.ts` (`'use server'`)

**Purpose**: Invokes Google Gemini API with system instructions containing `data/profile.json` to respond to user Q&A queries.

**Input**:

```typescript
export interface ChatActionInput {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
}
```

**Output**:

```typescript
export interface ChatActionOutput {
  success: boolean;
  reply?: string;
  tag?: 'from resume' | 'general';
  jumpSection?: 'about' | 'experience' | 'skills' | 'contact' | 'projects' | null;
  error?: string;
}
```

#### Action 2: `matchJdAction(jdText: string)`

**File**: `app/actions/matchJd.ts` (`'use server'`)

**Purpose**: Analyzes job posting text against candidate profile JSON and returns concise matching analysis.

**Input**: `jdText: string`

**Output**:

```typescript
export interface MatchJdOutput {
  success: boolean;
  reply?: string;
  error?: string;
}
```

---

## 4. Edge Cases & Error Handling Strategy

| Scenario / Edge Case | Risk Level | Mitigation & Strategy |
|---|---|---|
| Server Action Rate Limiting / API Failure | High | Wrap Gemini calls inside Server Actions with try/catch. Return `{ success: false, error: "Assistant temporarily unavailable." }` without exposing internal stack traces. |
| Prompt Injection Attacks | High | System instructions in Server Action mandate strict adherence to candidate JSON context and instruct Gemini to refuse non-portfolio prompts. |
| SSR / LocalStorage Hydration Mismatch | Medium | Mount terminal filesystem client-side inside `useEffect` after checking `typeof window !== 'undefined'`. |
| AI Jump Link Clicked in AI View | Low | Custom event handler toggles state mode to `default`, waits 100ms for DOM render, then executes smooth scroll: `window.scrollTo({ top: el.offsetTop - 20, behavior: 'smooth' })`. |
| Malformed Terminal Commands | Low | Catch invalid paths in `cd`, `cat`, or `rm` and output standard UNIX-style errors (e.g., `cd: no such file or directory: foo`). |

---
