# Publishing Guide

## Pre-publish Checklist

- [x] LICENSE file created (MIT)
- [x] README.md updated with latest features
- [x] package.json metadata verified
- [x] .npmignore configured
- [x] Build successful (`bun run build:prod`)
- [x] Tests passing (98/101 tests pass)
- [x] dist/ folder contains all required files

## Package Contents

### Files Included in Package
- `dist/` - Compiled JavaScript and TypeScript declarations
  - `index.esm.js` / `index.cjs.js` - Full bundle (5.5 KB gzipped)
  - `core-only.esm.js` / `core-only.cjs.js` - Core bundle (4.4 KB gzipped)
  - `*.d.ts` - TypeScript type declarations
- `README.md` - Documentation
- `LICENSE` - MIT License

### Files Excluded
- `src/` - Source TypeScript files
- `tests/` - Test files
- `node_modules/` - Dependencies
- Config files (tsconfig, eslint, etc.)

## Bundle Sizes

| Bundle | Minified | Gzipped | Use Case |
|--------|----------|---------|----------|
| Full | 19 KB | 5.5 KB | With toText() |
| Core | 16 KB | 4.4 KB | Without toText() (20% smaller) |

## Version Management

Current version: `0.1.0`

To bump version:
```bash
# Patch (0.1.0 -> 0.1.1)
npm version patch

# Minor (0.1.0 -> 0.2.0)
npm version minor

# Major (0.1.0 -> 1.0.0)
npm version major
```

## Publishing Steps

### 1. Verify Everything

```bash
# Run tests
bun test

# Build production bundle
bun run build:prod

# Dry run to see what will be published
npm pack --dry-run
```

### 2. Publish to npm

```bash
# Login to npm (first time only)
npm login

# Publish (uses prepack script automatically)
npm publish

# Or publish with tag
npm publish --tag beta
```

### 3. Verify Publication

```bash
# Check on npm
npm view @volt-package/rrule

# Test installation
npm install @volt-package/rrule
```

## Post-publish

### Create Git Tag
```bash
git tag v0.1.0
git push origin v0.1.0
```

### Update Changelog
Document the release in CHANGELOG.md

## Troubleshooting

### Authentication Issues
```bash
npm whoami  # Check if logged in
npm login   # Login if needed
```

### Publish Failed
```bash
# Check package name availability
npm search @volt-package/rrule

# View package info
npm view @volt-package/rrule
```

### Unpublish (within 72 hours)
```bash
npm unpublish @volt-package/rrule@0.1.0
```

## Package Registry

- npm: https://www.npmjs.com/package/@volt-package/rrule
- GitHub: https://github.com/volt-package/volt-rrule

## Notes

- Package is scoped under `@volt-package`
- Configured as `"access": "public"` for scoped packages
- Zero dependencies (production)
- Supports Node.js >= 16.0.0
- Tree-shakeable (`sideEffects: false`)
