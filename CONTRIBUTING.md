# Contributing to IntelliExt (Community Edition)

First off, thank you for considering contributing to IntelliExt! 🎉

## 📢 Important Note

**IntelliExt Community Edition** is in **maintenance mode**. This means:

- ✅ **We accept:** Critical bug fixes, security patches, documentation improvements
- ❌ **We do NOT accept:** New features, major refactoring, UI redesigns

**Why?** Active feature development has moved to **IntelliExt Pro** (private repository). The Community Edition remains free and open source as a stable, fully-functional version.

---

## 🐛 Reporting Bugs

### Before Submitting a Bug Report

1. **Check existing issues** - Your bug might already be reported
2. **Use the latest version** - Make sure you're running v1.0.0 or later
3. **Test with a clean profile** - Disable other extensions to rule out conflicts

### How to Submit a Bug Report

Create an issue with:

- **Clear title** - "Bug: Summary not generating on videos with..."
- **Steps to reproduce** - Numbered list of exact steps
- **Expected behavior** - What should happen
- **Actual behavior** - What actually happens
- **Environment**
  - Chrome version
  - Operating system
  - Extension version
  - YouTube video URL (if applicable)
- **Screenshots/logs** - If relevant

**Severity Levels:**

- 🔴 **Critical** - Security issues, data loss, crashes (we WILL fix these)
- 🟡 **Medium** - Features not working as documented
- 🟢 **Low** - Minor UI issues, typos, small inconsistencies

> **Note:** Only Critical and some Medium bugs will be addressed in Community Edition.

---

## 🔧 Submitting Bug Fixes

We welcome pull requests for critical bug fixes!

### Process

1. **Fork the repository**
   ```bash
   git clone https://github.com/intelgi-lab/intelliext.git
   cd intelliext
   ```

2. **Create a branch**
   ```bash
   git checkout -b fix/critical-issue-description
   ```

3. **Make your changes**
   - Fix the bug
   - Test thoroughly
   - Follow existing code style
   - Add comments if logic is complex

4. **Commit your changes**
   ```bash
   git commit -m "Fix: Brief description of the fix"
   ```
   
   Commit message format:
   - `Fix: [description]` - Bug fixes
   - `Docs: [description]` - Documentation changes
   - `Security: [description]` - Security patches

5. **Push to your fork**
   ```bash
   git push origin fix/critical-issue-description
   ```

6. **Open a Pull Request**
   - Title: Same as commit message
   - Description: 
     - What was the bug?
     - How did you fix it?
     - How did you test it?
   - Link to related issue (if exists)

### Code Style Guidelines

- **JavaScript**: Follow existing patterns, use `async/await` for promises
- **HTML**: Semantic markup, proper indentation (2 spaces)
- **CSS**: BEM-like naming, organize by component
- **Comments**: Explain "why", not "what"
- **i18n**: Update both `_locales/en/` and `_locales/es/` for text changes

---

## 📝 Documentation Improvements

Documentation contributions are **always welcome**!

### What We Accept

- ✅ Fixing typos and grammatical errors
- ✅ Clarifying confusing sections
- ✅ Adding missing information
- ✅ Improving code examples
- ✅ Translating documentation to other languages

### How to Contribute Docs

1. Edit the relevant `.md` file (README.md, CONTRIBUTING.md, etc.)
2. Submit a PR with title: `Docs: [what you improved]`
3. No issue required for minor doc fixes

---

## 🌍 Translations

Want to see IntelliExt in your language?

### Adding a New Language

1. Copy `_locales/en/messages.json` to `_locales/[language_code]/messages.json`
2. Translate all `"message"` values (keep `"description"` in English)
3. Update `manifest.json` if needed
4. Test the extension with your language
5. Submit a PR: `i18n: Add [Language] translation`

**Current Languages:**
- 🇬🇧 English (en)
- 🇪🇸 Spanish (es)

---

## ❌ What We Don't Accept

To keep Community Edition stable and maintainable, we **cannot accept**:

- **New Features** - Feature development happens in IntelliExt Pro
- **UI/UX Redesigns** - Current design is final for Community Edition
- **Dependency Updates** - Unless critical security issue
- **Major Refactoring** - Code architecture is stable
- **Performance Optimizations** - Unless fixing a critical bottleneck

### Why?

The Community Edition is a **stable, reference implementation**. Major changes could:
- Introduce new bugs
- Break existing functionality
- Create maintenance burden
- Diverge from the stable version users rely on

**Want to build features?** Consider:
1. Forking IntelliExt for your own use (MIT License allows this!)
2. Checking out IntelliExt Pro (when available)

---

## 🔒 Security Issues

**Do NOT open public issues for security vulnerabilities.**

Instead, email: **security@intelgilab.com** (or create a private security advisory)

Include:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if you have one)

We will respond within 48 hours and work with you to resolve the issue.

---

## 📜 Code of Conduct

### Our Standards

- **Be respectful** - Treat everyone with respect
- **Be constructive** - Focus on the code, not the person
- **Be patient** - Remember this is maintained on limited time
- **Be understanding** - Not all suggestions can be accepted

### Unacceptable Behavior

- Harassment, discrimination, or offensive language
- Spam or self-promotion
- Demanding features or faster responses
- Aggressive or entitled behavior

**Enforcement:** Violators will be warned, then banned from the project.

---

## ❓ Questions?

- **Usage Questions** - Open a [Discussion](https://github.com/intelgi-lab/intelliext/discussions)
- **Bug Reports** - Open an [Issue](https://github.com/intelgi-lab/intelliext/issues)
- **General Chat** - Use Discussions (Q&A category)

**Please don't:**
- Email maintainers directly (use public channels)
- Ask for ETAs on fixes (we work on our schedule)
- Request features (Community Edition is feature-complete)

---

## 🙏 Thank You!

Every contribution, no matter how small, is appreciated. By contributing to IntelliExt, you're helping keep a quality, free, and open source tool available to everyone.

**Happy Contributing!** 🚀

---

<p align="center">
  <a href="README.md">Back to README</a> •
  <a href="LICENSE">View License</a> •
  <a href="https://github.com/intelgi-lab/intelliext/issues">Report Bug</a>
</p>
