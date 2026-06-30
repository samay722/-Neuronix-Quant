<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# IMPORTANT: Architecture Rules (MUST Follow)

1. No Direct API Calls in Components
   - NEVER import 'fetch' or 'axios' in React components.
   - NEVER use 'use client' to bypass server components.
   - API logic MUST be in server-side 'lib/api-client.ts' or route handlers.

2. Correct Data Fetching Pattern
   - Components should be simple UI wrappers.
   - Fetch data in 'page.tsx' or server actions.
   - Use server-side rendering (SSR) or incremental static regeneration (ISR).

3. Routing Architecture
   - All authentication routes must be in '/app/auth/'.
   - All dashboard routes must be in '/app/dashboard/' or subfolders.
   - Public routes (login, signup) should not be in protected paths.

4. State Management
   - Use React Context only for UI state (theme, sidebar, modals).
   - Use Server Actions for data mutations (forms, saves, updates).
   - Avoid client-side state for business logic.

5. Component Structure
   - All reusable UI components go in 'components/ui/'.
   - Strategy-specific components go in 'components/strategies/' or feature folders.
   - Keep components small and focused on a single responsibility.

6. Server Actions Pattern
   - Use 'use server' directive for all data mutations.
   - Wrap API calls in server actions for proper error handling and caching.
   - Use 'revalidatePath' or 'revalidateTag' after mutations to update UI.

7. API Client Pattern
   - Create 'lib/api-client.ts' for all API calls.
   - Use 'fetch' with proper headers and error handling.
   - Return typed response objects.

8. Security Best Practices
   - Never expose API keys in client-side code.
   - Always use environment variables for API endpoints.
   - Implement proper authentication checks in server actions.

9. State Management
   - Use React Context only for UI state (theme, sidebar, modals).
   - Use Server Actions for data mutations (forms, saves, updates).
   - Avoid client-side state for business logic.

10. When Using Auth0
   - Use 'server-actions' for all auth operations.
   - Use 'getSession' from 'next-auth/next' for server-side auth checks.
   - Use 'useSession' hook in client components only for UI purposes.   

11. Handling Protected Routes
   - All dashboard pages must be protected.
   - Use 'auth.requiresAuth()' wrapper in page.tsx.
   - Redirect to '/auth/login' if user is not authenticated.
   - Do NOT rely on frontend conditional rendering alone.

12. API Gateway Pattern
   - Use environment variables for API endpoint:
     - 'NEXT_PUBLIC_API_URL' for frontend
     - 'BACKEND_URL' for server-side
   - All API calls must go through 'lib/api-client.ts'
   - Use 'try-catch' blocks for proper error handling.

13. Authentication in Server Actions
   - Get user session using 'await getSession()'.
   - Extract user ID from session: 'session.user.id'.
   - Pass user ID to API calls as header or payload.

14. Data Fetching Patterns
   - Server Components (page.tsx): Fetch data directly using async functions.
   - Client Components: Use custom hooks that wrap API calls in server actions.
   - Avoid using 'useEffect' for data fetching in server components.

15. Error Handling
   - Wrap all API calls in 'try-catch' blocks.
   - Use 'toast.error()' for user-facing errors.
   - Log errors to console for debugging.
   - Return meaningful error messages from server actions.

16. Code Quality Standards
   - Use TypeScript for type safety.
   - Add JSDoc comments for all functions and components.
   - Follow the 'clean code' principles.
   - Keep functions small and focused on a single responsibility.

17. Performance Optimization
   - Use server-side rendering (SSR) for initial page loads.
   - Use incremental static regeneration (ISR) for dynamic data.
   - Use memoization for expensive computations.
   - Avoid unnecessary re-renders in client components.

18. Testing Requirements
   - All new components must have unit tests in the '__tests__' folder.
   - All server actions must have integration tests.
   - Use 'vitest' for testing.
   - Aim for at least 80% code coverage.

19. TypeScript Configuration
   - Use 'strict: true' in 'tsconfig.json' for type safety.
   - Use 'noImplicitAny: true' to prevent implicit any types.
   - Use 'strictNullChecks: true' for better null/undefined handling.

20. Linting and Formatting
   - Use 'eslint' and 'prettier' for code quality.
   - Use 'stylelint' for CSS linting.
   - Fix all linting errors before committing.

21. Git Conventions
   - Use 'conventional commits' for commit messages.
   - Use 'feat:' for new features.
   - Use 'fix:' for bug fixes.
   - Use 'docs:' for documentation changes.
   - Use 'style:' for formatting changes.
   - Use 'refactor:' for code refactoring.
   - Use 'test:' for test changes.

22. Commit Message Format
   - Subject: <type>: <description> (max 50 characters)
   - Body: Optional description of changes
   - Footer: Optional breaking changes or issue references

23. Branch Naming Conventions
   - Use 'feature/...' for feature branches.
   - Use 'fix/...' for bug fix branches.
   - Use 'chore/...' for maintenance branches.
   - Use 'docs/...' for documentation branches.

24. Pull Request (PR) Guidelines
   - Create PRs for all feature branches.
   - PR title should follow the commit message format.
   - Include a description of changes.
   - Request at least one review.
   - Fix all review comments before merging.

25. Testing Requirements
   - All new components must have unit tests in the '__tests__' folder.
   - All server actions must have integration tests.
   - Use 'vitest' for testing.
   - Aim for at least 80% code coverage.