# Lambrk developer documentation

The public documentation lives at `/docs`, with individual guides at:

- `/docs/java`
- `/docs/spring-boot`
- `/docs/react`
- `/docs/angular`
- `/docs/dsa`

Each topic file in this folder contains the guide text, prerequisites, code example,
practice checklist, and links to official documentation. `types.ts` describes the
content structure and `index.ts` controls the navigation order.

Main topics expand directly from their titles in the sidebar. Overview cards
offer a Contents menu. Each entry links directly to its
section using `/docs/<slug>#<section-id>`. These lists use the same section data
as the guide and its table of contents, including the foundation deep dives.

The web pages are in `src/app/docs`. Local SVG diagrams are in `public/docs`.
The documentation is public and uses a separate reading layout without the social
app's authentication providers or navigation.

To add a guide, create a typed topic file, export it through `index.ts`, and add a
matching `public/docs/<slug>.svg` diagram. Section IDs must be unique within a guide
because they are used by the table of contents. Code examples are displayed as
text; the documentation site does not execute them.

Examples are educational starting points. Follow the linked official documentation
for the selected framework version and production setup.

The DSA guide includes worked traces for 14 algorithms.

Code examples use an editor-style panel with syntax colors, source line numbers,
copy controls, and a scrollable reading area. The local highlighter supports Java,
TypeScript, and TSX without executing the examples. Algorithm notes, dry runs,
complexity, and pitfalls accompany the source; generated line-by-line explanation
panels are not displayed.

Documentation navigation uses a route template to replay a short page entrance
while keeping the sidebar in place. Cards and reading panels have subtle entrance
animations; menus animate when opened and, in supporting browsers, when closed.
All decorative motion respects the reader's reduced-motion preference.

The 45-chapter learning path is split by subject. Chapters 1-16 (Core Java and
Software Design Principles) appear under the Java guide; chapters 17-45 (Spring,
Spring Boot, persistence, security, microservices, testing, DevOps, and system
design) appear under the Spring Boot guide. The split is defined in
`docs/roadmap/index.ts`.

The Java Stream API guide (`/docs/java-stream-api`) holds 200 questions and
solutions in `docs/codebooks/java-stream-api.json`.

The SQL guide (`/docs/sql`, Oracle syntax) lives in `docs/codebooks/sql.json`.

Guides with more than 40 items are split into pages of 20 (`docs/paginate.ts`),
loaded by infinite scroll. `/docs/<slug>/page/<n>` starts reading at batch n.
