# Contributing to TechForum

Thank you for your interest in contributing to TechForum! This document provides guidelines for contributing.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them learn
- Give constructive feedback
- Focus on what is best for the community

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in Issues
2. If not, create a new issue with:

   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots if applicable
   - Environment details (OS, Node version, etc.)

### Suggesting Features

1. Check if the feature has been requested
2. Create a new issue with:

   - Clear description of the feature
   - Use cases and benefits
   - Possible implementation approach

### Pull Requests

1. **Fork the repository**
2. **Create a feature branch**

   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **Make your changes**

   - Follow the code style
   - Add tests for new features
   - Update documentation

4. **Commit your changes**

   ```bash
   git commit -m "feat: add amazing feature"
   ```

   Use [Conventional Commits](https://www.conventionalcommits.org/):

   - `feat`: New feature
   - `fix`: Bug fix
   - `docs`: Documentation changes
   - `style`: Code formatting
   - `refactor`: Code restructuring
   - `test`: Adding tests
   - `chore`: Maintenance tasks

5. **Push to your fork**

   ```bash
   git push origin feature/amazing-feature
   ```

6. **Open a Pull Request**

   - Describe what you changed and why
   - Link related issues
   - Request review

## Development Setup

See [DEVELOPMENT.md](./docs/DEVELOPMENT.md) for detailed setup instructions.

## Code Style

- Use TypeScript
- Follow ESLint and Prettier configurations
- Write self-documenting code
- Add comments for complex logic
- Keep functions small and focused

## Testing

- Write unit tests for utilities
- Write component tests for UI
- Write integration tests for API
- Ensure tests pass before submitting PR

```bash
npm run test
```

## Documentation

- Update README.md if needed
- Update API.md for API changes
- Add JSDoc comments for public functions
- Update relevant docs in /docs folder

## Review Process

1. Maintainers will review your PR
2. Address any requested changes
3. Once approved, PR will be merged
4. Your contribution will be recognized!

## Questions?

Feel free to ask questions in:

- GitHub Discussions
- Discord community
- Issue comments

Thank you for contributing! 🎉
