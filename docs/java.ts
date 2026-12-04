import type { Guide } from "./types";

const guide: Guide = {
  slug: "java",
  title: "Java",
  category: "Language foundations",
  description:
    "Learn the language behind your backend: types, objects, collections, exceptions, and a small working program.",
  prerequisites:
    "Basic programming knowledge and a JDK supporting Java 17 or later for these examples.",
  imageAlt: "Java source is compiled into bytecode, which runs on a Java Virtual Machine.",
  caption:
    "The JDK provides the compiler and development tools. The JVM executes compiled bytecode.",
  sections: [
    {
      id: "getting-started",
      title: "1. Understand the Java toolchain",
      paragraphs: [
        "Java is a statically typed language. A variable has a declared type, and the compiler checks how it is used before the program runs. The JDK contains tools such as javac for compilation and java for launching a program.",
        "Save the example below as ReadingList.java. Compile it with javac ReadingList.java, then launch it with java ReadingList. Keep the filename and public class name identical. An IDE can perform these steps too, but understanding them helps when diagnosing configuration problems."
      ]
    },
    {
      id: "types-and-objects",
      title: "2. Model data with types and objects",
      paragraphs: [
        "Classes combine data and behavior. Constructors initialize instances, while methods describe operations. Interfaces define a contract that different implementations can fulfill. Prefer a small interface when callers need behavior without depending on implementation details.",
        "A record is useful for a compact data carrier. Its components are final, but objects referenced by those components can still be mutable. Use ordinary classes when an object needs a different construction model or evolving internal state."
      ],
      bullets: [
        "Use primitives such as int and boolean for simple values.",
        "Use String for text and equals() for value comparisons.",
        "Keep fields private and expose meaningful operations.",
        "Use BigDecimal with an explicit rounding policy for decimal money calculations."
      ]
    },
    {
      id: "collections",
      title: "3. Work with collections",
      paragraphs: [
        "List represents an ordered sequence, Set represents unique elements, and Map associates keys with values. Generic type arguments describe the elements accepted by a collection, so List<String> prevents accidental insertion of an integer.",
        "Streams describe transformations over data. A pipeline can filter, transform, and collect results without editing the original collection. Keep stream operations free of shared mutable state; a straightforward loop is often clearer for logic with several branches."
      ]
    },
    {
      id: "example",
      title: "4. Build a small reading list",
      paragraphs: [
        "This self-contained example keeps unfinished books, extracts their titles, and prints them. The record models one entry, while the stream expresses the selection. List.of creates an unmodifiable list; it is appropriate here because the program only reads the entries."
      ],
      code: {
        language: "java",
        filename: "ReadingList.java",
        value: `import java.util.List;

public class ReadingList {
    record Book(String title, boolean finished) {}

    public static void main(String[] args) {
        List<Book> books = List.of(
            new Book("Java fundamentals", false),
            new Book("HTTP basics", true),
            new Book("Testing services", false)
        );

        List<String> pending = books.stream()
            .filter(book -> !book.finished())
            .map(Book::title)
            .toList();

        pending.forEach(System.out::println);
    }
}`
      }
    },
    {
      id: "errors",
      title: "5. Handle failures deliberately",
      paragraphs: [
        "Exceptions communicate failures to callers. Catch an exception where the program can recover or add useful context. Silently catching every exception hides the original problem and can leave the program in an invalid state."
      ],
      bullets: [
        "Validate required values at the boundary of your program.",
        "Use try-with-resources for files and other AutoCloseable resources.",
        "Preserve the original cause when wrapping an exception.",
        "Never write passwords or access tokens into diagnostic messages."
      ]
    },
    {
      id: "practice",
      title: "6. Practice and check your understanding",
      paragraphs: [
        "Extend the reading list with an author and a page count. Add a method that returns unfinished books above a minimum length. Separate that method from console output so it can be checked independently."
      ],
      bullets: [
        "An empty list should return an empty result.",
        "A finished book should never appear in the pending list.",
        "Decide how to handle a missing title and a negative page count.",
        "Next, use the same model inside a Spring Boot service."
      ]
    }
  ],
  resources: [
    {
      title: "Java learning paths",
      href: "https://dev.java/learn/"
    },
    {
      title: "Collections framework",
      href: "https://dev.java/learn/api/collections-framework/"
    }
  ]
};

export default guide;
