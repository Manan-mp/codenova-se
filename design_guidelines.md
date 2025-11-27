# CodeNova Design Guidelines

## Design Approach
**Selected Approach:** Design System - Material Design Foundation with VS Code Interface Patterns

**Justification:** CodeNova is a utility-focused productivity tool requiring stability, accessibility, and information density. Drawing from Material Design's accessibility guidelines and VS Code's proven IDE patterns ensures functional excellence while maintaining WCAG compliance.

**Key Design Principles:**
1. Accessibility First - Every interaction must support keyboard navigation and screen readers
2. Information Clarity - Dense content organized through clear hierarchy
3. Consistent Patterns - Predictable UI reduces cognitive load for learners
4. Flexible Customization - Support diverse user needs through themes and font options

---

## Core Design Elements

### A. Typography System

**Font Families:**
- Primary Code Font: JetBrains Mono (via CDN) - monospace for editor
- UI/Interface Font: Inter (via CDN) - clean sans-serif for all UI elements
- Accessibility Option: OpenDyslexic (via CDN) - user-selectable alternative

**Type Scale:**
- Code Editor: text-sm (14px) - optimal code readability
- UI Labels: text-xs (12px) - compact interface text
- Panel Headers: text-base (16px) font-semibold - section organization
- Page Titles: text-lg (18px) font-semibold - top-level navigation
- Help Content: text-sm (14px) - tutorial/documentation text
- Error Messages: text-sm (14px) font-medium - error console

**Accessibility Requirements:**
- Minimum line-height of 1.5 for all text
- Letter-spacing: tracking-wide for dyslexia-friendly mode
- All font sizes must be user-adjustable (3 size presets: default, large, extra-large)

---

### B. Layout System

**Spacing Primitives:** 
Use Tailwind units: 1, 2, 4, 6, 8, 12 exclusively
- Micro spacing (component internals): p-1, p-2, gap-2
- Standard spacing (between elements): p-4, gap-4, m-4
- Section spacing (major divisions): p-6, p-8
- Page margins: p-12 (desktop only)

**Application Structure:**

**Top Navigation Bar (h-14):**
- Logo/branding (left, px-4)
- Main menu items (center-left, gap-6)
- User profile/settings (right, px-4)
- Consistent across all views
- Border bottom for visual separation

**Main Workspace (calc(100vh - 3.5rem)):**

Split Panel Layout:
- Left Panel (60% width, resizable): Code Editor
- Right Panel (40% width, resizable): Learning Resources/Documentation
- Divider with drag handle between panels
- Each panel has independent scrolling

**Editor Panel Structure:**
- File tabs row (h-10, horizontal scroll if needed)
- Editor toolbar (h-8, px-2) - language selector, run button, settings
- Code area (flex-1) - Monaco Editor container
- Console/Output footer (h-48, resizable) - execution results, errors

**Learning Panel Structure:**
- Search/filter bar (h-10, px-4)
- Content tabs (Documentation, Tutorials, AI Help)
- Scrollable content area (flex-1, px-4, py-6)
- Collapsible sections for different resources

**Responsive Behavior:**
- Desktop (lg+): Side-by-side panels as described
- Tablet (md): Panels stack vertically, editor on top
- Mobile: Single view with tab switching between editor and resources

---

### C. Component Library

**Code Editor (Monaco Integration):**
- Full-height container with no internal padding
- Line numbers gutter (w-12)
- Minimap (optional, user-toggleable, w-24)
- Syntax highlighting maintained by Monaco
- Error squiggles and inline tooltips
- Consistent with layout spacing for surrounding chrome

**Console/Output Panel:**
- Fixed height footer (h-48, resizable with drag handle)
- Tabs: Output, Errors, Terminal
- Monospace font matching editor
- Auto-scroll to latest output
- Clear button (top-right)

**Learning Resource Cards:**
- Structured card layout (border rounded-lg, p-4, gap-4)
- Icon/logo (w-8 h-8) + source label
- Title (text-base font-semibold)
- Description/snippet (text-sm, line-clamp-3)
- "View Full" link
- Hover state: subtle elevation change

**Button System:**
- Primary Action: px-4 py-2, rounded-md, font-medium
- Secondary Action: px-4 py-2, rounded-md, border
- Icon Buttons: w-8 h-8, rounded, flex items-center justify-center
- Run Code Button: px-6 py-2, prominent placement in editor toolbar
- All buttons must have clear focus indicators (2px outline offset)

**Navigation:**
- Top bar items: px-4 py-2, text-sm font-medium
- Dropdown menus: min-w-48, py-2, rounded-lg shadow-lg
- Menu items: px-4 py-2, hover background
- Active state: visual indicator (underline or background)

**Forms (File Management, Settings):**
- Input fields: px-3 py-2, border rounded-md, focus:ring-2
- Labels: text-sm font-medium, mb-2
- Form groups: gap-4 vertical stacking
- Checkbox/radio: w-4 h-4 with associated label
- All form elements must have visible focus states

**Error Display:**
- Inline tooltips: rounded-md, px-3 py-2, shadow-md, text-sm
- Error list items: px-4 py-2, border-l-4 (error accent)
- Click to navigate to error line in code

**Theme Selector:**
- Dropdown in settings/toolbar
- Options: Light, Dark, High Contrast Light, High Contrast Dark
- Preview thumbnails in dropdown

**Accessibility Controls Panel:**
- Font size slider (3 presets)
- Font family toggle (Standard/Dyslexic)
- Theme selector
- Keyboard shortcuts reference link
- Screen reader announcement toggle

---

### D. Accessibility Patterns

**Keyboard Navigation:**
- Tab order: Top nav → Editor → Learning panel → Console
- Editor shortcuts: Ctrl/Cmd+S (save), Ctrl/Cmd+R (run), Ctrl/Cmd+/ (comment)
- Panel focus: Ctrl/Cmd+1 (editor), Ctrl/Cmd+2 (learning), Ctrl/Cmd+3 (console)
- Escape to close modals/dropdowns
- Arrow keys for menu navigation

**Screen Reader Support:**
- All interactive elements have aria-labels
- Status announcements for code execution (aria-live regions)
- Error messages read automatically
- Panel state changes announced
- Skip links to main content areas

**Visual Accessibility:**
- Focus indicators: 2px outline, high contrast
- Minimum contrast ratio 4.5:1 (WCAG AA)
- High contrast mode: 7:1 contrast ratio
- No color-only information (use icons + text)
- Resizable text without breaking layout

**Motor Accessibility:**
- Large click targets (min 44×44px for primary actions)
- Draggable panel dividers at least 8px wide
- Generous padding on all interactive elements
- No precise pointer requirements

---

## Images

**No Hero Image:** This is a web application, not a marketing site. The interface launches directly into the code editor workspace.

**Icon Library:** Use Heroicons (via CDN) consistently throughout
- Navigation: Code, Book, Settings, User icons
- Editor toolbar: Play (run), Save, Upload, Download icons
- Learning resources: External link, Search, Filter icons
- Status indicators: Check, Alert, Info icons

**Educational Content Images:** Learning resources may include embedded diagrams/screenshots from scraped content - these are dynamically loaded and displayed within cards with max-w-full, rounded borders

---

## Critical Implementation Notes

- All theme variations (light/dark/high-contrast) affect only the surrounding UI chrome, not Monaco Editor's built-in themes
- Panel resize handles must be keyboard accessible (arrow keys to adjust)
- Loading states for code execution and web scraping must be clearly communicated
- Error boundaries around editor and panels to prevent full app crashes
- Consistent spacing using defined primitives - no arbitrary values
- Every interactive element must pass WCAG 2.1 AA compliance minimum