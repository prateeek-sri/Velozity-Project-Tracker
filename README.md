# Velozity Project Tracker

A high-performance, multi-view project management interface built from scratch for the **Velozity Global Solutions** Technical Hiring Assessment.

## 🚀 Live Demo
[Link to your Vercel/Netlify deployment here]

## 🛠️ Tech Stack
- **Framework**: React with TypeScript (Build with Vite)
- **Styling**: Tailwind CSS (Zero external UI libraries)
- **State Management**: React Context + useReducer (Standard, library-free)
- **Icons**: Lucide React
- **Date Handling**: date-fns

---

## 🧠 Architectural Decisions

I chose the native **Context API + useReducer** to ensure the codebase remains simple, standard, and zero-dependency:
- **Built-in Power**: leveraging React's core primitives makes the code easier to follow and maintain for standard React developers.
- **Normalization**: Even without an external store, we maintain a normalized data structure (`tasks: Record<string, Task>`). This makes operations like Drag-and-Drop $O(1)$ and ensures efficient state updates.
- **Memoization**: To prevent the classic Context "re-render everything" issue, the state value is memoized, and downstream components use individual values carefully.
- **URL Synchronization**: The state remains easily syncable with `URLSearchParams` using standard React hooks.

### 2. Custom Drag-and-Drop (No Libraries)
The DnD system is built using the **Pointer Events API** (for unified mouse and touch support). 
- **Ghosting**: On `pointerdown`, we clone the target element and position it absolutely on the document body. 
- **Non-Shift Layout**: Instead of removing the original card (which causes layout shift), we replace it with a **responsive placeholder** of identical height and toggle the original card's visibility to `hidden`.
- **Snap-back**: If a drop occurs outside a valid status column, we use CSS Transitions on the `transform` property to smoothly return the ghost to the initial coordinates before cleanup.

### 3. Custom Virtual Scrolling
The List View implements a custom **fixed-row-height virtualization engine**.
- **Windowing**: We calculate the `scrollTop` to determine the start and end indices of visible rows.
- **Buffer**: A 5-row overscan buffer is maintained above and below the viewport to prevent flickering during high-speed scrolling.
- **Total Depth**: A hidden "spacer" div within the scroll container maintains the correct scrollbar proportions based on the total task count (500+).

### 4. Timeline (Gantt) Implementation
The timeline is mapped using a **time-to-pixel coordinate system**.
- **Mapping**: Each day is allocated 120 pixels. Task bars are positioned using `marginLeft` and `width` derived from the date range within the current month.
- **Responsiveness**: The view uses a horizontally scrollable container with a sticky header to keep dates visible while navigating large time spans.

---

## 📊 Performance & Lighthouse
The application is designed for **maximum Lighthouse scores (85+)**:
- **Component Memoization**: Heavy components like `TaskCard` and `TaskTable` are memoized to avoid re-renders during state transitions.
- **Optimized Data Flow**: 500+ tasks are seeded and processed only on initial load or filtered change.
- **CSS-Zero**: No heavy UI libraries means a smaller JS bundle and faster Time-to-Interactive.

---

## 📝 Setup Instructions
1. Clone the repository
2. Run `npm install`
3. Run `npm run dev` to start the development server
4. Run `npm run build` for production-ready artifacts

---

## 💡 Reflection (Explanation for Evaluators)

**The Hardest UI Problem:**
Implementing the **Drag-and-Drop placeholder logic** without causing layout shift was the biggest challenge. Most native DnD implementations shift "under" the cursor when the dragged item is removed. To solve this, I used a twin-component strategy: the original card remains in the DOM as a hidden placeholder while a floating 'ghost' clone follows the cursor. This ensures the column height remains constant.

**Refactoring with more time:**
If given more time, I would implement **variable-height virtualization** for the list view to support expanded task descriptions, and add a **History state** to enable Undo/Redo across all three board views.
