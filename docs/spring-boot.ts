import type { Guide } from "./types";

const guide: Guide = {
  slug: "spring-boot",
  title: "Spring Boot",
  category: "Backend development",
  description:
    "Follow an HTTP request through a Java service and learn controllers, dependency injection, validation, persistence, and testing.",
  prerequisites:
    "Java fundamentals, a compatible JDK, and Maven or Gradle. Check the requirements of the Spring Boot version you select.",
  imageAlt:
    "An HTTP client calls a controller, which delegates to a service and then a repository.",
  caption:
    "A common backend design keeps HTTP handling, business decisions, and persistence in separate layers.",
  sections: [
    {
      id: "getting-started",
      title: "1. Create a focused application",
      paragraphs: [
        "Spring Boot helps configure and start Spring applications with sensible defaults. Use Spring Initializr to generate a Java project with Spring Web and your preferred build tool. Choose a supported release and a compatible JDK rather than copying version numbers from an older tutorial.",
        "Keep the class annotated with @SpringBootApplication in a root package such as com.example.library. Place application components beneath it so default component scanning can discover them. Organizing by feature keeps related controllers, services, and data types close together."
      ]
    },
    {
      id: "request-flow",
      title: "2. Separate responsibilities",
      paragraphs: [
        "A controller translates HTTP input and output. A service implements a use case, such as lending a book. A repository handles storage. This is a useful design convention, rather than a requirement to add layers to every small endpoint."
      ],
      bullets: [
        "Use constructor injection to declare required collaborators.",
        "Keep business rules out of controllers.",
        "Return response DTOs instead of exposing persistence entities directly.",
        "Place transactional boundaries around operations that must succeed together."
      ]
    },
    {
      id: "example",
      title: "3. Add a JSON endpoint",
      paragraphs: [
        "After generating a project with Spring Web, add these two files under src/main/java/com/example/library. The controller returns a record, which the web stack serializes to JSON. A GET request to /api/status should return {\"service\":\"library\",\"healthy\":true}. This endpoint demonstrates wiring, not a database health check."
      ],
      code: {
        language: "java",
        filename: "LibraryApplication.java and StatusController.java",
        value: `// LibraryApplication.java
package com.example.library;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class LibraryApplication {
    public static void main(String[] args) {
        SpringApplication.run(LibraryApplication.class, args);
    }
}

// StatusController.java
package com.example.library;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class StatusController {
    public record Status(String service, boolean healthy) {}

    @GetMapping("/api/status")
    public Status status() {
        return new Status("library", true);
    }
}`
      }
    },
    {
      id: "validation",
      title: "4. Design a predictable API",
      paragraphs: [
        "For a create-book endpoint, accept a request DTO and validate it before saving. With the validation dependency installed, constraints such as @NotBlank and @Valid can reject invalid request bodies. Map known failures to consistent error responses using controller advice."
      ],
      bullets: [
        "Return 201 and a Location header when creating an addressable resource.",
        "Return 404 when a requested book does not exist.",
        "Use 400 for invalid input and avoid exposing stack traces to clients.",
        "Treat authentication and authorization as separate checks."
      ]
    },
    {
      id: "persistence",
      title: "5. Add storage and configuration",
      paragraphs: [
        "When the API needs durable data, add a database driver and an appropriate persistence integration such as Spring Data JPA. Keep schema changes in versioned migrations, and use DTOs to control what crosses the API boundary.",
        "Externalize environment-specific settings. Supply credentials through your deployment environment or a secret store. A local profile can simplify development, but production should use explicit database, logging, and access settings."
      ]
    },
    {
      id: "testing",
      title: "6. Verify behavior at each boundary",
      paragraphs: [
        "Start with plain unit tests for business rules. Add MVC tests for request validation, JSON shape, and status codes. Use integration tests with a representative database for persistence behavior that a mocked repository cannot establish."
      ],
      bullets: [
        "Check success, missing resources, and invalid payloads.",
        "Verify that unauthorized users cannot modify protected resources.",
        "Check rollback behavior when a multi-step operation fails.",
        "Add a real health check before using health status for deployment decisions."
      ]
    }
  ],
  resources: [
    {
      title: "Build a RESTful service",
      href: "https://spring.io/guides/gs/rest-service/"
    },
    {
      title: "Structure a Spring Boot application",
      href: "https://docs.spring.io/spring-boot/reference/using/structuring-your-code.html"
    }
  ]
};

export default guide;
