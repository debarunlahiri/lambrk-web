import type { Guide } from "./types";

const guide: Guide = {
  slug: "react",
  title: "React",
  category: "Frontend development",
  description:
    "Build interfaces from components, manage state, handle forms, and understand when effects help.",
  prerequisites:
    "HTML, CSS, JavaScript functions, arrays, and ES modules. The example belongs in an existing React project.",
  imageAlt:
    "A React event updates state, rendering calculates the next UI, and React commits changes to the screen.",
  caption: "State describes the interface at a point in time. Events request the next state.",
  sections: [
    {
      id: "components",
      title: "1. Think in components",
      paragraphs: [
        "React lets you describe an interface with reusable components. A function component receives props and returns JSX. Begin by splitting a page into useful pieces: a reading-list page could contain a search field, a list, and a book row.",
        "Props carry values from parent to child. Treat them as read-only. Keep a component focused on one responsibility so its inputs and behavior remain easy to understand. JSX uses JavaScript expressions inside braces and className for CSS classes."
      ]
    },
    {
      id: "state",
      title: "2. Choose the smallest state",
      paragraphs: [
        "State holds information that changes through interaction. For a searchable list, store the query and the original data; calculate matching rows while rendering. Storing both the query and a second filtered list creates two values that must stay synchronized.",
        "If two components need to edit the same value, move that state into their closest shared parent and pass values and callbacks down. Use a functional update when the next value depends on the previous one."
      ]
    },
    {
      id: "example",
      title: "3. Build an interactive reading list",
      paragraphs: [
        "This component uses a controlled input and derives visible books from the current query. Stable IDs identify list items. In a Next.js App Router project, keep the client directive because this component uses state and event handlers."
      ],
      code: {
        language: "tsx",
        filename: "ReadingList.tsx",
        value: `"use client";

import { useState } from "react";

const books = [
  { id: 1, title: "Java fundamentals" },
  { id: 2, title: "Building accessible interfaces" },
  { id: 3, title: "Spring Boot services" },
];

export default function ReadingList() {
  const [query, setQuery] = useState("");
  const visibleBooks = books.filter((book) =>
    book.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <section aria-labelledby="reading-list-title">
      <h2 id="reading-list-title">Reading list</h2>
      <label htmlFor="book-search">Search books</label>
      <input
        id="book-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <p role="status">{visibleBooks.length} books found</p>
      <ul>
        {visibleBooks.map((book) => (
          <li key={book.id}>{book.title}</li>
        ))}
      </ul>
    </section>
  );
}`
      }
    },
    {
      id: "effects",
      title: "4. Use effects for synchronization",
      paragraphs: [
        "An effect is useful when a component must synchronize with an external system, such as a browser event listener or a connection. Return cleanup logic for subscriptions and connections. Keep effect dependencies aligned with the reactive values the effect reads.",
        "A filtered array or a full name can usually be calculated during rendering. A form submission belongs in its event handler. Avoid using effects to copy props into state or to maintain values that can be derived directly."
      ]
    },
    {
      id: "data-and-forms",
      title: "5. Plan forms and remote data",
      paragraphs: [
        "Before adding a request, decide what the interface shows while loading, after an error, and when the response contains no items. Use the data-loading facilities of your framework or a suitable cache when they fit the application."
      ],
      bullets: [
        "Keep inputs labeled and validation messages near the relevant field.",
        "Prevent duplicate submissions while a save is pending.",
        "Handle non-success HTTP responses explicitly.",
        "Cancel or ignore obsolete responses when a newer request replaces them."
      ]
    },
    {
      id: "practice",
      title: "6. Extend and verify the interface",
      paragraphs: [
        "Add a finished toggle and a filter for unfinished books. Keep each book ID stable when a title changes. Check the user-visible behavior rather than details of how hooks are arranged."
      ],
      bullets: [
        "Searching should ignore letter case and surrounding spaces.",
        "An unmatched query should show a useful empty state.",
        "The search input and controls should work with a keyboard.",
        "A failed save should preserve the user’s input and offer a retry."
      ]
    }
  ],
  resources: [
    {
      title: "React quick start",
      href: "https://react.dev/learn"
    },
    {
      title: "Thinking in React",
      href: "https://react.dev/learn/thinking-in-react"
    },
    {
      title: "When effects are unnecessary",
      href: "https://react.dev/learn/you-might-not-need-an-effect"
    }
  ]
};

export default guide;
