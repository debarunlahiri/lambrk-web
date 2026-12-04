import type { GuideSection } from "./types";

export const deepDives: Record<string, GuideSection[]> = {
  java: [
    {
      id: "example-walkthrough",
      title: "7. Explain the reading-list program",
      paragraphs: [
        "The sample models one entry with a record, filters existing data without mutating it, and prints a derived result. Keep the original list, the stream pipeline, and the final list conceptually separate: a stream is not a reusable collection.",
        "If the finished flag of HTTP basics were false, all three titles would be printed. If every entry were finished, the pending list would be empty and forEach would print nothing. The record’s final fields do not imply that every possible object stored in a record is immutable."
      ],
      walkthrough: [
        {
          lines: "1",
          explanation:
            "Imports List so the example can use the collection interface without a fully qualified name."
        },
        {
          lines: "3–4",
          explanation:
            "Declares the public class and its nested Book record. Each Book carries a title and finished flag with generated accessors."
        },
        {
          lines: "6–11",
          explanation:
            "The JVM enters main. List.of builds three entries and rejects structural modifications to this list."
        },
        {
          lines: "13–16",
          explanation:
            "stream creates a pipeline; filter keeps unfinished entries; map extracts titles; toList materializes an unmodifiable result list."
        },
        {
          lines: "18",
          explanation:
            "Prints each retained title in encounter order: Java fundamentals, then Testing services. These are the expected lines from a manual reading of the program."
        }
      ],
      dryRun: {
        columns: [
          "Entry",
          "finished",
          "After filter",
          "After map"
        ],
        rows: [
          [
            "Java fundamentals",
            "false",
            "Keep",
            "Java fundamentals"
          ],
          [
            "HTTP basics",
            "true",
            "Drop",
            "Not mapped"
          ],
          [
            "Testing services",
            "false",
            "Keep",
            "Testing services"
          ]
        ]
      },
      complexity: {
        time: "O(n) to filter and map, excluding output I/O",
        space: "O(n) for the resulting title list"
      }
    },
    {
      id: "equality-and-keys",
      title: "8. Equality, hashing, and collection keys",
      paragraphs: [
        "Use == for primitive value comparison and object identity. Use equals for domain value equality. When a class overrides equals, its hashCode must agree: equal objects must have equal hash codes. HashMap uses this contract to locate keys.",
        "Avoid mutating fields involved in a key’s equality after inserting it into a hash-based collection. The object may then belong in a different hash bucket while still physically stored in its original bucket, making ordinary lookups surprising."
      ],
      bullets: [
        "A record supplies value-based equals and hashCode using its components.",
        "HashMap does not guarantee key iteration order; LinkedHashMap can preserve insertion or access order.",
        "TreeMap uses comparator or natural ordering to define key placement; keep that ordering consistent with your intended key identity."
      ]
    },
    {
      id: "generics-and-interfaces",
      title: "9. Generics and small contracts",
      paragraphs: [
        "A generic interface lets callers work with a family of types while preserving compile-time checks. List<Book> says more than a raw List: callers know the element type and the compiler can reject incompatible values.",
        "Programming to an interface separates a caller’s needs from a specific implementation. For a book lookup, the caller needs a find operation, rather than knowledge of an in-memory map or SQL query. A constructor can accept that dependency directly, making alternate implementations and isolated checking easier."
      ],
      code: {
        language: "java",
        filename: "BookLookup.java",
        value: `import java.util.Optional;

interface BookLookup {
    Optional<String> findTitle(long id);
}

final class ReadingService {
    private final BookLookup books;

    ReadingService(BookLookup books) {
        this.books = books;
    }

    String titleOrFallback(long id) {
        return books.findTitle(id).orElse("Unknown book");
    }
}`
      },
      walkthrough: [
        {
          lines: "1–5",
          explanation:
            "Optional makes the possibility of a missing title explicit in the lookup contract."
        },
        {
          lines: "7–12",
          explanation:
            "The service receives a collaborator once through its constructor and stores that reference in a final field."
        },
        {
          lines: "14–16",
          explanation:
            "The service asks for a title and chooses a fallback only when the result is empty. It does not need to know how the lookup is implemented."
        }
      ]
    },
    {
      id: "numeric-and-runtime-costs",
      title: "10. Numeric limits and runtime costs",
      paragraphs: [
        "int arithmetic silently wraps when a result leaves its range. Assigning an already-overflowed int expression to long does not repair it; promote an operand before the addition or multiplication. For checked arithmetic, Math.addExact and related methods can signal overflow.",
        "Array access is constant-time, but ArrayList insertion at the front shifts existing elements. A linked list supports local link changes but indexed access walks nodes. Select a data structure using the operations your algorithm actually performs."
      ],
      pitfalls: [
        "String concatenation inside a growing loop can copy accumulated text repeatedly; prefer StringBuilder for that task.",
        "A recursive method can overflow the call stack even when its mathematical recurrence is correct.",
        "A sorting-based stream solution may be O(n log n) while a direct scan for a maximum is O(n)."
      ]
    }
  ],
  "spring-boot": [
    {
      id: "endpoint-walkthrough",
      title: "7. Explain the status endpoint",
      paragraphs: [
        "The application annotation configures the Spring application and the controller annotation makes the HTTP return value a response body. The method does not manually open a socket or write JSON; the web stack handles request dispatch and conversion.",
        "The expected JSON contains service = library and healthy = true. This only confirms the values returned by the example method. A production readiness endpoint must actually check the dependencies required to serve traffic."
      ],
      walkthrough: [
        {
          lines: "1–11",
          explanation:
            "The first file defines the application entry point. SpringApplication.run creates the application context and starts the configured web application."
        },
        {
          lines: "13–21",
          explanation:
            "The second file declares a REST controller and a Status response record. Keep the two public classes in their indicated separate files."
        },
        {
          lines: "23–26",
          explanation:
            "@GetMapping maps GET /api/status to status(). The method constructs a response record, which the configured HTTP message converter serializes to JSON. healthy is hardcoded true; no external dependency is inspected."
        }
      ],
      dryRun: {
        columns: [
          "Step",
          "Input or action",
          "Result"
        ],
        rows: [
          [
            "Routing",
            "GET /api/status",
            "Select status()"
          ],
          [
            "Method",
            "Construct Status record",
            "service=library, healthy=true"
          ],
          [
            "Conversion",
            "Serialize response body",
            "JSON representation"
          ],
          [
            "HTTP",
            "Successful method completion",
            "200 response unless customized"
          ]
        ]
      }
    },
    {
      id: "service-example",
      title: "8. Move a use case into a service",
      paragraphs: [
        "A service gives a business operation one clear home. Constructor injection makes the controller’s dependency explicit and lets a check replace it with a controlled collaborator. The following two files extend a generated Spring Web project in the same package.",
        "This example uses fixed titles so the control flow remains visible. It demonstrates lookup and a missing-resource response, rather than database integration. ResponseStatusException is used here for brevity; a larger application can map domain exceptions at its HTTP boundary."
      ],
      code: {
        language: "java",
        filename: "BookService.java and BookController.java",
        value: `// BookService.java
package com.example.library;

import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class BookService {
    private final Map<Long, String> titles = Map.of(1L, "Java fundamentals");

    public String findTitle(long id) {
        return titles.get(id);
    }
}

// BookController.java
package com.example.library;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class BookController {
    private final BookService books;

    public BookController(BookService books) {
        this.books = books;
    }

    public record BookResponse(long id, String title) {}

    @GetMapping("/api/books/{id}")
    public BookResponse find(@PathVariable("id") long id) {
        String title = books.findTitle(id);
        if (title == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Book not found");
        }
        return new BookResponse(id, title);
    }
}`
      },
      walkthrough: [
        {
          lines: "7–13",
          explanation:
            "Registers the service and exposes a map-backed lookup. A missing key produces null, which this simple contract asks the caller to handle."
        },
        {
          lines: "25–31",
          explanation:
            "Registers the controller and injects its required service using its constructor."
        },
        {
          lines: "33–37",
          explanation:
            "Defines the response shape, maps the path, converts id into a long, and calls the service."
        },
        {
          lines: "38–42",
          explanation:
            "Turns an absent title into a 404 and otherwise returns a response DTO. The framework serializes the DTO."
        }
      ]
    },
    {
      id: "validation-transactions",
      title: "9. Follow validation and transaction boundaries",
      paragraphs: [
        "For a write endpoint, parse the request body into a request DTO, check syntactic constraints, authorize the requested action, and apply business rules before committing state. Field validation cannot establish every rule: a valid-looking book ID can still refer to a missing or inaccessible book.",
        "A transaction makes related database work succeed or fail together, but it does not automatically include an external email or payment request. Keep long network calls out of a database transaction when possible, and design retries and idempotency around the actual operation."
      ],
      bullets: [
        "Validation: required title, allowed size, and valid field formats.",
        "Business rule: the same copy cannot be lent to two readers at once.",
        "Concurrency: use a database constraint or appropriate locking/versioning to enforce shared invariants.",
        "Error contract: return a stable problem shape; keep internal exceptions out of public error details."
      ]
    },
    {
      id: "production-contract",
      title: "10. Review the API as a client would",
      paragraphs: [
        "Document status codes, field names, pagination rules, and how errors are represented. A client needs to distinguish an empty result from a failed request and a validation failure from an authorization failure.",
        "Before adding a cache, define freshness and invalidation. Before adding retries, define which operations are safe to repeat. A POST that creates a resource can create duplicates if it is retried without a deduplication strategy."
      ],
      pitfalls: [
        "Do not expose lazy persistence relationships accidentally through JSON serialization.",
        "CORS config controls browser access; it does not replace authentication or authorization.",
        "Avoid claiming a unit test proves a production database migration or deployment is healthy."
      ]
    }
  ],
  react: [
    {
      id: "search-walkthrough",
      title: "7. Explain each part of the search component",
      paragraphs: [
        "The example has one changing value, query. visibleBooks is derived during rendering, so every render uses a consistent query and matching result list. There is no second state variable to synchronize and no effect needed for filtering.",
        "With an empty query every title matches. Typing spring retains only Spring Boot services. Typing a value that matches no title yields a zero count and an empty list; the count still explains what happened."
      ],
      walkthrough: [
        {
          lines: "1–3",
          explanation:
            "Marks the file as a client entry point for a framework that supports the directive and imports useState."
        },
        {
          lines: "5–9",
          explanation:
            "Defines stable sample data outside the component, including an ID used for React list identity."
        },
        {
          lines: "11–15",
          explanation:
            "Initializes the query to an empty string and derives visibleBooks on each render. Lowercasing and trimming make matching insensitive to case and outer query spaces."
        },
        {
          lines: "18–27",
          explanation:
            "Connects a visible label with the controlled input. The change handler requests a new query state, causing a subsequent render to calculate new results."
        },
        {
          lines: "28–33",
          explanation:
            "Announces the result count and renders rows with stable book IDs. An empty result leaves an empty list; the extension below adds a more explicit empty state."
        }
      ],
      dryRun: {
        columns: [
          "Query",
          "Normalized query",
          "Visible count"
        ],
        rows: [
          [
            "Empty",
            "Empty",
            "3"
          ],
          [
            " JAVA ",
            "java",
            "1"
          ],
          [
            "spring",
            "spring",
            "1"
          ],
          [
            "missing",
            "missing",
            "0"
          ]
        ]
      },
      complexity: {
        time: "O(total title characters scanned) per render",
        space: "O(n) references for the filtered result in the worst case"
      }
    },
    {
      id: "immutable-update",
      title: "8. Update array state without mutation",
      paragraphs: [
        "Create a new array when changing an item, and create a new object for the item that changes. This makes the updated value explicit and avoids modifying an object shared with a previous render or another component.",
        "The functional setter receives the latest queued state. It is useful when the next array depends on the current array, especially when several updates can be queued before the next render."
      ],
      code: {
        language: "tsx",
        filename: "BookProgress.tsx",
        value: `"use client";

import { useState } from "react";

export default function BookProgress() {
  const [books, setBooks] = useState([
    { id: 1, title: "Java fundamentals", finished: false },
    { id: 2, title: "HTTP basics", finished: true },
  ]);

  function toggleBook(id: number) {
    setBooks((current) => current.map((book) => (
      book.id === id ? { ...book, finished: !book.finished } : book
    )));
  }

  const remaining = books.filter((book) => !book.finished).length;

  return (
    <section aria-labelledby="progress-title">
      <h2 id="progress-title">Reading progress</h2>
      <p role="status">{remaining} books remaining</p>
      {books.map((book) => (
        <label key={book.id}>
          <input
            type="checkbox"
            checked={book.finished}
            onChange={() => toggleBook(book.id)}
          />
          {book.title}
        </label>
      ))}
    </section>
  );
}`
      },
      walkthrough: [
        {
          lines: "6–9",
          explanation:
            "Initializes two book objects. A checkbox reads its checked state from each object’s finished flag."
        },
        {
          lines: "11–15",
          explanation:
            "Maps the latest state to a new array. Only the selected book is copied with an inverted flag; other book references are preserved."
        },
        {
          lines: "17",
          explanation: "Derives the remaining count. This value needs no separate setter or effect."
        },
        {
          lines: "19–34",
          explanation:
            "Renders labeled controlled checkboxes using stable IDs. Each change requests a state update for exactly one book."
        }
      ]
    },
    {
      id: "render-and-events",
      title: "9. Separate render, events, and effects",
      paragraphs: [
        "Rendering should calculate UI from inputs without changing external state. Event handlers perform work caused by a particular interaction, such as submitting a form. Effects synchronize a committed component with an external system, such as an event listener.",
        "An effect’s cleanup should undo the synchronization it establishes. When a request or subscription is replaced, ensure an older result cannot overwrite newer state. In development, additional checks may expose missing cleanup, so write setup and teardown as a matching pair."
      ],
      bullets: [
        "Calculate filtered arrays during rendering unless profiling justifies caching the calculation.",
        "Put a user-triggered save in the submit handler, where its cause is explicit.",
        "Keep a single owner for shared state rather than synchronizing competing copies.",
        "Use stable keys so item state follows identity when a list is reordered."
      ]
    },
    {
      id: "frontend-api-contract",
      title: "10. Connect the interface to a backend",
      paragraphs: [
        "Model remote data with explicit loading, success, empty, and error states. A successful HTTP response containing an empty array is different from a failed request. Preserve entered form values when a save fails so the user can retry.",
        "Check response status before treating a fetch response as a success. Use cancellation or an ignore strategy for obsolete searches, and use the framework’s loading and caching facilities where appropriate. A client-side permission check improves presentation but the server must enforce the actual permission."
      ],
      pitfalls: [
        "Do not put secret service credentials in browser code.",
        "Do not update a list with array index keys when rows can move or be removed.",
        "Do not add memoization everywhere; measure the actual expensive path first."
      ]
    }
  ],
  angular: [
    {
      id: "counter-walkthrough",
      title: "7. Explain the reactive counter",
      paragraphs: [
        "The component keeps two writable signals and one computed value. The template reads remaining(), creating a dependency on that value. When finished changes, remaining is invalidated and its next read derives the new count.",
        "The button is disabled at zero and the handler also checks the limit. Keeping the rule in the handler matters because behavior should remain valid even when a method is called from somewhere other than that button."
      ],
      walkthrough: [
        {
          lines: "1",
          explanation: "Imports Angular’s component decorator and reactive state functions."
        },
        {
          lines: "3–7",
          explanation:
            "Declares a standalone component with a selector and inline template. A parent imports this component before using its selector."
        },
        {
          lines: "8–16",
          explanation:
            "Reads remaining() in the template, disables completion at zero, and binds the click event to finishBook()."
        },
        {
          lines: "17–21",
          explanation:
            "Displays a completion message only when the computed remaining count reaches zero."
        },
        {
          lines: "24–29",
          explanation:
            "Initializes total and finished signals, then derives a nonnegative remaining value with computed. The derived value stays synchronized with its dependencies."
        },
        {
          lines: "31–35",
          explanation:
            "Checks the remaining count before incrementing finished through update. This prevents clicks from recording completions beyond the total."
        }
      ],
      dryRun: {
        columns: [
          "Action",
          "finished",
          "remaining",
          "Button"
        ],
        rows: [
          [
            "Initial",
            "0",
            "3",
            "Enabled"
          ],
          [
            "Finish once",
            "1",
            "2",
            "Enabled"
          ],
          [
            "Finish twice",
            "2",
            "1",
            "Enabled"
          ],
          [
            "Finish third",
            "3",
            "0",
            "Disabled"
          ],
          [
            "Call again",
            "3",
            "0",
            "Still disabled"
          ]
        ]
      }
    },
    {
      id: "signal-list",
      title: "8. Use one source of truth for a book list",
      paragraphs: [
        "When a real list exists, derive the count from its finished flags rather than keeping an independently editable count. A single array signal then owns both the rendered list and the value calculated by computed.",
        "This component uses built-in control flow and native checkbox events, so it does not require a forms module. More involved forms can use Angular’s forms facilities, with validation and error feedback appropriate to the selected form approach."
      ],
      code: {
        language: "typescript",
        filename: "book-list.ts",
        value: `import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-book-list',
  standalone: true,
  template: \`
    <h2>Reading list</h2>
    <p role="status">{{ remaining() }} books remaining</p>
    @for (book of books(); track book.id) {
      <label>
        <input
          type="checkbox"
          [checked]="book.finished"
          (change)="toggle(book.id)"
        />
        {{ book.title }}
      </label>
    } @empty {
      <p>Add your first book to get started.</p>
    }
  \`,
})
export class BookList {
  readonly books = signal([
    { id: 1, title: 'Java fundamentals', finished: false },
    { id: 2, title: 'HTTP basics', finished: true },
  ]);

  readonly remaining = computed(() =>
    this.books().filter((book) => !book.finished).length
  );

  toggle(id: number): void {
    this.books.update((current) => current.map((book) => (
      book.id === id ? { ...book, finished: !book.finished } : book
    )));
  }
}`
      },
      walkthrough: [
        {
          lines: "7–20",
          explanation:
            "Renders the derived count and repeats labeled checkboxes by stable book ID. @empty handles the case where no books exist."
        },
        {
          lines: "24–27",
          explanation: "Creates the array signal with two initial book objects."
        },
        {
          lines: "29–31",
          explanation:
            "Defines a computed count from the current array, so changes to finished flags update the count through the same source of truth."
        },
        {
          lines: "33–37",
          explanation:
            "Creates a new array and a new object for the matching ID; returning a new reference makes the signal update explicit."
        }
      ]
    },
    {
      id: "services-and-lifetimes",
      title: "9. Separate state ownership from request lifetimes",
      paragraphs: [
        "A service can own shared operations and inject HttpClient, while a component owns view-specific state. Decide which layer owns cached results and which layer owns transient input before sharing a service across unrelated screens.",
        "HTTP observables and signals solve different problems. An observable describes emissions over time; a signal supplies a current reactive value. If you bridge them, ensure subscriptions are cleaned up with the lifetime of their owner and older responses cannot replace the result of a newer search."
      ],
      bullets: [
        "Configure the HTTP provider before injecting HttpClient.",
        "Represent loading, empty, success, and failure states explicitly.",
        "Keep a server-side authorization check even when the UI hides a forbidden action.",
        "Choose retry behavior based on whether the request can safely be repeated."
      ]
    },
    {
      id: "angular-review",
      title: "10. Review template and component behavior",
      paragraphs: [
        "Track stable identity in repeated content so an item remains associated with the correct DOM and control state. When working with a selected book, use its ID as the durable key rather than its current list position.",
        "Check the whole user flow: initial loading, no data, a successful edit, a failed save, and leaving the page while a request is pending. Accessible labels, visible focus, and concise status messages are part of the component’s behavior."
      ],
      pitfalls: [
        "Do not mutate a nested object and assume every signal consumer will detect the change.",
        "Do not copy computed state into another writable signal through an effect.",
        "Do not leave a long-lived subscription running after the component that needs it has gone away."
      ]
    }
  ]
};
