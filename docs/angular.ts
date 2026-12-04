import type { Guide } from "./types";

const guide: Guide = {
  slug: "angular",
  title: "Angular",
  category: "Frontend development",
  description:
    "Explore standalone components, templates, signals, dependency injection, and the structure of an Angular application.",
  prerequisites:
    "HTML, CSS, JavaScript, and basic TypeScript. Use a supported Angular project for the component example.",
  imageAlt:
    "An Angular event updates a writable signal, a computed signal derives data, and the template displays it.",
  caption: "Signals hold reactive values. Computed signals derive values that templates can read.",
  sections: [
    {
      id: "components",
      title: "1. Start with a standalone component",
      paragraphs: [
        "Angular combines TypeScript classes with templates and dependency injection. A component defines a selector, a template, and optional styles. Standalone components declare their own template dependencies through imports, making those dependencies visible near the component.",
        "Group code around features such as books or account settings. A feature can contain its route components, forms, and data services. Keep reusable presentation components small and give them explicit inputs and outputs."
      ]
    },
    {
      id: "templates",
      title: "2. Connect the template to data",
      paragraphs: [
        "Interpolation displays values in text. Property binding sets an element or component property, and event binding invokes behavior in response to interaction. Built-in control flow such as @if and @for expresses conditions and repeated content."
      ],
      bullets: [
        "Use a stable identifier in an @for track expression.",
        "Keep complex business decisions out of template expressions.",
        "Use real buttons for actions and links for navigation.",
        "Label form controls and associate validation feedback with the field."
      ]
    },
    {
      id: "signals",
      title: "3. Model local state with signals",
      paragraphs: [
        "A writable signal stores a value and notifies its consumers when it changes. Read a signal by calling it, use set to replace its value, and use update when the next value depends on the previous one.",
        "Use computed for derived values such as a remaining count. Keep derivation pure. Effects are more appropriate for synchronization with external APIs than for copying one signal into another. Prefer immutable updates to arrays and objects so changes have a new reference."
      ]
    },
    {
      id: "example",
      title: "4. Build a reactive reading counter",
      paragraphs: [
        "Add this standalone component to an existing Angular application and import it into a parent component before using <app-reading-counter />. The computed count updates as books are marked finished; the counter stops at zero."
      ],
      code: {
        language: "typescript",
        filename: "reading-counter.ts",
        value: `import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-reading-counter',
  standalone: true,
  template: \`
    <section aria-labelledby="reading-title">
      <h2 id="reading-title">Reading progress</h2>
      <p role="status">{{ remaining() }} books remaining</p>
      <button
        type="button"
        [disabled]="remaining() === 0"
        (click)="finishBook()"
      >
        Finish a book
      </button>
      @if (remaining() === 0) {
        <p>Your reading list is complete.</p>
      }
    </section>
  \`,
})
export class ReadingCounter {
  readonly total = signal(3);
  readonly finished = signal(0);
  readonly remaining = computed(() =>
    Math.max(0, this.total() - this.finished())
  );

  finishBook(): void {
    if (this.remaining() > 0) {
      this.finished.update((value) => value + 1);
    }
  }
}`
      }
    },
    {
      id: "services",
      title: "5. Share behavior through services",
      paragraphs: [
        "Use dependency injection for collaborators such as data services. A component should coordinate the interface while a service handles reusable operations. Keep API response types explicit and map transport data into the shape the interface needs.",
        "Angular HttpClient is a common option for HTTP requests; configure its provider before injecting it. Plan subscription lifetime, loading and error states, and cancellation of obsolete requests. Signals describe reactive state, while Observable streams can model asynchronous events."
      ]
    },
    {
      id: "practice",
      title: "6. Add a real feature",
      paragraphs: [
        "Replace the fixed total with a list of books. Give each book a stable ID, title, and finished flag. Derive the remaining count from that list so there is one source of truth."
      ],
      bullets: [
        "Verify that finishing one book changes only that book.",
        "Check the empty list and an already completed list.",
        "Show a recoverable error if loading or saving fails.",
        "Verify keyboard focus and accessible names for all controls."
      ]
    }
  ],
  resources: [
    {
      title: "Angular essentials",
      href: "https://angular.dev/essentials"
    },
    {
      title: "Angular signals",
      href: "https://angular.dev/guide/signals"
    },
    {
      title: "Angular HTTP client",
      href: "https://angular.dev/guide/http"
    }
  ]
};

export default guide;
