# 08_AI_CODING_GUIDELINES.md

## Goal

Ensure all AI-generated code follows one consistent architecture.

---

# Rules

- Never hardcode business rules.
- Never duplicate logic.
- Keep controllers thin.
- Business logic belongs in services.
- Validate every request.
- Write typed DTOs.
- Use dependency injection.
- Add tests for new business logic.
- Follow feature-first folder structure.
- Keep functions small and focused.
- Prefer composition over inheritance.

---

# Before Generating Code

AI must:

1. Read SRS.
2. Read PRD.
3. Read System Architecture.
4. Read Database Design.
5. Read API Contract.

Then implement exactly one feature at a time.

---

# Review Checklist

- Compiles
- Linted
- Tested
- No dead code
- No TODOs in production path
- No hardcoded configuration
