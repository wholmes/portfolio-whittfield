# Contributing to Portfolio CMS

Thank you for your interest in contributing to Portfolio CMS! This document provides guidelines and instructions for contributing.

## 🤝 How to Contribute

### Reporting Bugs

If you find a bug, please create an issue with:

- **Clear title and description** - What went wrong?
- **Steps to reproduce** - How can we reproduce the issue?
- **Expected behavior** - What should happen?
- **Actual behavior** - What actually happened?
- **Environment** - Node.js version, OS, database type
- **Screenshots** - If applicable

### Suggesting Features

We welcome feature suggestions! Please create an issue with:

- **Clear description** - What feature would you like?
- **Use case** - Why is this feature useful?
- **Possible implementation** - Any ideas on how to implement it?

### Pull Requests

1. **Fork the repository**
   ```bash
   git clone https://github.com/yourusername/portfolio-cms.git
   cd portfolio-cms
   ```

2. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/your-bug-fix
   ```

3. **Make your changes**
   - Write clear, readable code
   - Follow existing code style
   - Add comments for complex logic
   - Update documentation if needed

4. **Test your changes**
   ```bash
   npm test  # if tests exist
   npm start # manually test
   ```

5. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: add new feature"  # or "fix: fix bug"
   ```
   Use conventional commit messages:
   - `feat:` for new features
   - `fix:` for bug fixes
   - `docs:` for documentation
   - `style:` for formatting
   - `refactor:` for code restructuring
   - `test:` for tests
   - `chore:` for maintenance

6. **Push and create PR**
   ```bash
   git push origin feature/your-feature-name
   ```
   Then create a pull request on GitHub.

## 📋 Code Style

### JavaScript/Node.js

- Use ES6+ features
- Follow existing code formatting
- Use meaningful variable names
- Add JSDoc comments for functions
- Keep functions focused and small

### Example

```javascript
/**
 * Fetches hero content from the database
 * @returns {Promise<Object>} Hero content object
 */
async function getHeroContent() {
  // Implementation
}
```

## 🧪 Testing

Before submitting a PR:

1. **Test locally**
   ```bash
   npm run init-db
   npm start
   ```

2. **Test all features**
   - Admin login/logout
   - CRUD operations
   - File uploads
   - API endpoints

3. **Test edge cases**
   - Invalid inputs
   - Missing data
   - Error handling

## 📝 Documentation

When adding features:

- Update `README.md` if needed
- Add JSDoc comments
- Update API documentation
- Add examples if applicable

## 🎯 Areas for Contribution

We especially welcome contributions in:

- **Testing** - Add unit tests, integration tests
- **Documentation** - Improve docs, add examples
- **Performance** - Optimize queries, caching
- **Security** - Security improvements, audits
- **Features** - New functionality, enhancements
- **Bug Fixes** - Fix reported issues
- **UI/UX** - Admin interface improvements

## 🔍 Code Review Process

1. All PRs require review
2. Maintainers will review within a few days
3. Address feedback promptly
4. PRs will be merged after approval

## 📜 License

By contributing, you agree that your contributions will be licensed under the MIT License.

## 💬 Questions?

Feel free to:
- Open an issue for questions
- Start a discussion
- Reach out to maintainers

Thank you for contributing! 🎉

