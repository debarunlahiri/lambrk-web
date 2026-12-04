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

The web pages are in `src/app/docs`. Local SVG diagrams are in `public/docs`.
The documentation is public and uses a separate reading layout without the social
app's authentication providers or navigation.

To add a guide, create a typed topic file, export it through `index.ts`, and add a
matching `public/docs/<slug>.svg` diagram. Section IDs must be unique within a guide
because they are used by the table of contents. Code examples are displayed as
text; the documentation site does not execute them.

Examples are educational starting points. Follow the linked official documentation
for the selected framework version and production setup.

The DSA guide includes worked traces for all 14 algorithms in `Main.java`.
Six linked codebooks contain the original author notes and numbered reading
aids. Their metadata is in `docs/codebooks` and the complete downloads are in
`public/docs/source`. Both are checked into the project so the website can
render them without access to the original DSA folder.

To refresh the snapshots after updating the Java examples, run
`python3 docs/scripts/import_dsa.py /path/to/DSA` and review the generated changes.
