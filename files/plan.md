# Implementation Plan: Modernist Interactive Portfolio & AI Agent

This plan outlines the step-by-step, TDD-driven construction of the Next.js 14 portfolio using **`pnpm`**, **`shadcn/ui`**, **Tailwind CSS**, and **Next.js Server Actions** with the **Google Gemini API**. All designs and behaviors reference artifacts in the `references/` directory.

---

## Task 1: Project Setup & Testing Infrastructure

**Target Files**: `package.json`, `jest.config.js`, `tsconfig.json`, `__tests__/sanity.test.ts`

**Goal**: Initialize a Next.js 14 TypeScript project configured with `pnpm`, Jest, and React Testing Library.

**Test to Write First (RED)**:

```typescript
// __tests__/sanity.test.ts
describe('Environment Sanity', () => {
  it('runs Jest test suite correctly', () => {
    expect(true).toBe(true);
  });
});
```

**Implementation (GREEN)**:

1. Initialize Next.js app using `pnpm create next-app . --typescript --tailwind --app --src-dir=false`.
2. Install testing packages: `pnpm add -D jest @testing-library/react @testing-library/jest-dom jest-environment-jsdom ts-node @types/jest`.
3. Configure `jest.config.js` to support App Router module resolution aliases (`@/*`).
4. **Verification**: `pnpm test`

---

## Task 2: Configure shadcn/ui with Modernist CSS Tokens

**Target Files**: `components.json`, `tailwind.config.ts`, `app/globals.css`, `__tests__/theme.test.ts`

**Goal**: Set up shadcn/ui with custom Tailwind configuration matching `references/styles.css` (0px corner radius, Archivo font, #ec3013 accent, 2px borders).

**Test to Write First (RED)**:

```typescript
// __tests__/theme.test.ts
import config from '../tailwind.config';

describe('Modernist Theme Config', () => {
  it('enforces zero border radius and Archivo font family', () => {
    const themeExtend = config.theme?.extend;
    expect(themeExtend?.borderRadius?.DEFAULT).toBe('0px');
    expect(themeExtend?.fontFamily?.sans).toContain('Archivo');
  });
});
```

**Implementation (GREEN)**:

1. Initialize shadcn/ui via `pnpm dlx shadcn@latest init`.
2. In `tailwind.config.ts`, define:
   - Colors (#ec3013 accent, #f3f2f2 bg, #201e1d text)
   - Set `borderRadius` to `0px`
   - Set font family to Archivo
3. Import Modernist variables from `references/styles.css` into `app/globals.css`.
4. **Verification**: `pnpm test __tests__/theme.test.ts`

---

## Task 3: Candidate Profile Data Module

**Target Files**: `data/profile.json`, `lib/profile.ts`, `__tests__/profile.test.ts`

**Goal**: Create a typed profile loader module that reads Kenneth Franco's portfolio data extracted from `references/Portfolio.dc.html`.

**Test to Write First (RED)**:

```typescript
// __tests__/profile.test.ts
import { getProfile } from '@/lib/profile';

describe('Profile Loader', () => {
  it('returns typed profile with personal, experience, and skills data', () => {
    const profile = getProfile();
    expect(profile.personal.name).toBe('Kenneth Franco');
    expect(profile.experience.length).toBeGreaterThan(0);
    expect(profile.skills.length).toBeGreaterThan(0);
  });
});
```

**Implementation (GREEN)**:

1. Populate `data/profile.json` using content extracted from `references/Portfolio.dc.html`.
2. Create `lib/profile.ts` exporting TypeScript interfaces (`Profile`, `Experience`, `Project`, `Skill`) and the `getProfile()` helper.
3. **Verification**: `pnpm test __tests__/profile.test.ts`

---

## Task 4: Modernist shadcn/ui Button Component

**Target Files**: `components/ui/button.tsx`, `__tests__/components/Button.test.tsx`

**Goal**: Implement shadcn/ui Button variant tailored to Modernist rules (flush-left alignment, 0px radius, 2px focus rings).

**Test to Write First (RED)**:

```typescript
// __tests__/components/Button.test.tsx
import { render, screen } from '@testing-library/react';
import { Button } from '@/components/ui/button';

describe('Modernist Button Component', () => {
  it('renders with flush-left alignment and 0px corner radius', () => {
    render(<Button variant="default">View resume</Button>);
    const btn = screen.getByRole('button', { name: /view resume/i });
    expect(btn).toBeInTheDocument();
    expect(btn.className).toContain('rounded-none');
  });
});
```

**Implementation (GREEN)**:

1. Add button primitive: `pnpm dlx shadcn@latest add button`.
2. Modify `components/ui/button.tsx` using `cva` with:
   - Primary accent (`bg-[#ec3013]`)
   - Secondary outline (`border-2 border-[#201e1d]/40`)
   - `rounded-none`
3. **Verification**: `pnpm test __tests__/components/Button.test.tsx`

---

## Task 5: Sticky Mode Switcher Header

**Target Files**: `components/Header.tsx`, `__tests__/components/Header.test.tsx`

**Goal**: Build the sticky top segmented mode switcher (default, terminal, ai) matching `references/Portfolio.dc.html`.

**Test to Write First (RED)**:

```typescript
// __tests__/components/Header.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Header } from '@/components/Header';

describe('Header Mode Switcher', () => {
  it('switches active mode on button click', () => {
    const onModeChange = jest.fn();
    render(<Header activeMode="default" onModeChange={onModeChange} />);
    fireEvent.click(screen.getByRole('button', { name: /terminal/i }));
    expect(onModeChange).toHaveBeenCalledWith('terminal');
  });
});
```

**Implementation (GREEN)**:

1. Build `components/Header.tsx` using shadcn button primitives with:
   - Sticky positioning (`sticky top-4 z-50`)
   - 2px solid border frame
   - Active red fill state
2. **Verification**: `pnpm test __tests__/components/Header.test.tsx`

---

## Task 6: Classic View - Hero & Sidebar Sections

**Target Files**: `components/sections/Sidebar.tsx`, `components/sections/Hero.tsx`, `__tests__/sections/Hero.test.tsx`

**Goal**: Build the classic grid hero section and left sticky navigation sidebar matching Turn 2a layout in `references/Portfolio Options.dc.html`.

**Test to Write First (RED)**:

```typescript
// __tests__/sections/Hero.test.tsx
import { render, screen } from '@testing-library/react';
import { Hero } from '@/components/sections/Hero';

describe('Hero Section', () => {
  it('renders candidate title, bio snippet, and grayscale portrait placeholder', () => {
    render(<Hero />);
    expect(screen.getByText(/Kenneth Franco/i)).toBeInTheDocument();
    expect(screen.getByText(/Software Engineer/i)).toBeInTheDocument();
  });
});
```

**Implementation (GREEN)**:

1. Implement `Sidebar.tsx` and `Hero.tsx` with:
   - Tailwind 12-column CSS grid
   - 2px solid dividers (`border-b-2 border-[#201e1d]/40`)
   - `.grayscale` image container
2. **Verification**: `pnpm test __tests__/sections/Hero.test.tsx`

---

## Task 7: Classic View - Experience & Skills Sections

**Target Files**: `components/sections/Experience.tsx`, `components/sections/Skills.tsx`, `components/ui/badge.tsx`, `__tests__/sections/Experience.test.tsx`

**Goal**: Display work history items with tech stack tags and skill badges using shadcn Badge components.

**Test to Write First (RED)**:

```typescript
// __tests__/sections/Experience.test.tsx
import { render, screen } from '@testing-library/react';
import { Experience } from '@/components/sections/Experience';

describe('Experience Section', () => {
  it('renders experience entries with year ranges and tech tags', () => {
    render(<Experience />);
    expect(screen.getByText(/03 — Experience/i)).toBeInTheDocument();
    expect(screen.getByText(/Company Name One/i)).toBeInTheDocument();
  });
});
```

**Implementation (GREEN)**:

1. Add badge component: `pnpm dlx shadcn@latest add badge`.
2. Build `Experience.tsx` and `Skills.tsx` importing profile data from `lib/profile.ts`.
3. Customize `badge.tsx` with Modernist borders and accent colors.
4. **Verification**: `pnpm test __tests__/sections/Experience.test.tsx`

---

## Task 8: Terminal Virtual Filesystem Engine

**Target Files**: `lib/terminal.ts`, `__tests__/terminal.test.ts`

**Goal**: Implement terminal filesystem logic (ls, cd, cat, mkdir, touch, rm, echo) with localStorage persistence.

**Test to Write First (RED)**:

```typescript
// __tests__/terminal.test.ts
import { executeCommand, defaultFs } from '@/lib/terminal';

describe('Terminal Engine', () => {
  it('executes ls and cat commands correctly', () => {
    const fs = defaultFs();
    const res = executeCommand('cat about.txt', fs, ['home', 'guest'], []);
    expect(res.output).toContain('Software engineer');
  });
});
```

**Implementation (GREEN)**:

1. Write `lib/terminal.ts` containing:
   - Virtual tree traversal
   - Path resolution
   - Command parsing logic
   - Matching `references/Portfolio.dc.html` script specifications
2. **Verification**: `pnpm test __tests__/terminal.test.ts`

---

## Task 9: Terminal Component Interface

**Target Files**: `components/terminal/Terminal.tsx`, `__tests__/components/Terminal.test.tsx`

**Goal**: Render the full-screen interactive CLI shell with command typing, tab completion, history navigation, and theme toggling.

**Test to Write First (RED)**:

```typescript
// __tests__/components/Terminal.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Terminal } from '@/components/terminal/Terminal';

describe('Terminal Component', () => {
  it('accepts command input and appends output to history', () => {
    render(<Terminal />);
    const input = screen.getByPlaceholderText(/type a command/i);
    fireEvent.change(input, { target: { value: 'help' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByText(/Available commands/i)).toBeInTheDocument();
  });
});
```

**Implementation (GREEN)**:

1. Build `Terminal.tsx` with:
   - Auto-scrolling terminal body
   - Prompt line (`guest@kennethfranco:~$`)
   - Key listeners for ArrowUp/ArrowDown/Tab
   - localStorage syncing
2. **Verification**: `pnpm test __tests__/components/Terminal.test.tsx`

---

## Task 10: Gemini API Chat Server Action

**Target Files**: `app/actions/chat.ts`, `__tests__/actions/chat.test.ts`

**Goal**: Implement Next.js Server Action (`'use server'`) invoking Google Gemini API with system prompt sandboxing and profile JSON context.

**Test to Write First (RED)**:

```typescript
// __tests__/actions/chat.test.ts
import { chatAction } from '@/app/actions/chat';

describe('chatAction Server Action', () => {
  it('returns error result when user query messages are empty', async () => {
    const res = await chatAction({ messages: [] });
    expect(res.success).toBe(false);
  });
});
```

**Implementation (GREEN)**:

1. Install Google AI SDK: `pnpm add @google/generative-ai`.
2. Create `app/actions/chat.ts` with `'use server'`.
3. Initialize `@google/generative-ai` (gemini-1.5-flash).
4. Inject `data/profile.json` as system instruction context.
5. Return structured object: `{ success: true, reply, tag, jumpSection }`.
6. **Verification**: `pnpm test __tests__/actions/chat.test.ts`

---

## Task 11: Gemini API Job Description Matcher Server Action

**Target Files**: `app/actions/matchJd.ts`, `__tests__/actions/matchJd.test.ts`

**Goal**: Implement Next.js Server Action (`'use server'`) that compares pasted job descriptions against Kenneth Franco's candidate profile.

**Test to Write First (RED)**:

```typescript
// __tests__/actions/matchJd.test.ts
import { matchJdAction } from '@/app/actions/matchJd';

describe('matchJdAction Server Action', () => {
  it('returns error result when job description text is blank', async () => {
    const res = await matchJdAction('');
    expect(res.success).toBe(false);
  });
});
```

**Implementation (GREEN)**:

1. Create `app/actions/matchJd.ts` with `'use server'`.
2. Execute Gemini prompt comparing `jdText` against skills/experience in `data/profile.json`.
3. Return concise evaluation under 4 sentences.
4. **Verification**: `pnpm test __tests__/actions/matchJd.test.ts`

---

## Task 12: AI Mode Component with shadcn Integration

**Target Files**: `components/ai/AIAssistant.tsx`, `components/ui/card.tsx`, `components/ui/input.tsx`, `components/ui/textarea.tsx`, `__tests__/components/AIAssistant.test.tsx`

**Goal**: Implement AI View supporting Q&A (ask) and Job Match (jd) modes, calling Server Actions (`chatAction`, `matchJdAction`), rendering prompt chips, follow-up pills, transcript copying, and section jump links.

**Test to Write First (RED)**:

```typescript
// __tests__/components/AIAssistant.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { AIAssistant } from '@/components/ai/AIAssistant';

describe('AI Assistant View', () => {
  it('switches between Ask a Question and Match Job Description tabs', () => {
    render(<AIAssistant onJumpToSection={jest.fn()} />);
    fireEvent.click(screen.getByText(/Match a job description/i));
    expect(screen.getByPlaceholderText(/Paste a job description/i)).toBeInTheDocument();
  });
});
```

**Implementation (GREEN)**:

1. Install primitives: `pnpm dlx shadcn@latest add card input textarea`.
2. Build `AIAssistant.tsx` invoking `chatAction` and `matchJdAction` client-side.
3. Add:
   - Prompt chips
   - Follow-up pills
   - Section jump link handlers (→ Jump to Experience)
4. **Verification**: `pnpm test __tests__/components/AIAssistant.test.tsx`

---

## Task 13: Main Page Mode Orchestrator & Smooth Scroll Integration

**Target Files**: `app/page.tsx`, `__tests__/app/Page.test.tsx`

**Goal**: Assemble main view container to switch between default, terminal, and ai views, handling section jump links smoothly.

**Test to Write First (RED)**:

```typescript
// __tests__/app/Page.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import Page from '@/app/page';

describe('Portfolio Main Page', () => {
  it('renders mode header and toggles between classic view and terminal', () => {
    render(<Page />);
    expect(screen.getByText(/Kenneth Franco/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /terminal/i }));
    expect(screen.getByText(/kennethfranco.com — terminal/i)).toBeInTheDocument();
  });
});
```

**Implementation (GREEN)**:

1. Build `app/page.tsx` maintaining active mode state (`default` | `terminal` | `ai`).
2. Implement `handleJumpSection` to:
   - Switch mode to `default`
   - Trigger `window.scrollTo` to DOM IDs (#about, #experience, #skills, #contact)
3. **Verification**: `pnpm test` and `pnpm run build`

---
