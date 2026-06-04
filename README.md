# JSON Schema Validator CLI

Fast CLI tool to validate JSON files against JSON Schema with colored output and batch processing.

## Features

- ✅ Validate single JSON files against JSON Schema
- 📁 Batch validate multiple files using glob patterns
- 🎨 Colored terminal output (green for valid, red for invalid)
- 📊 Multiple output formats: pretty (default), JSON, JUnit XML
- 🔍 Verbose mode with detailed error information
- ⚡ Fast validation using Ajv (Another JSON Schema Validator)
- 📋 Support for JSON Schema Draft 2020-12
- 🔧 Strict mode for schema validation
- 🎯 Custom error messages with instance paths

## Installation

### Global Installation

```bash
npm install -g json-schema-validator-cli
```

### Local Installation

```bash
npm install json-schema-validator-cli
```

### From Source

```bash
git clone https://github.com/Jerrytriple8/json-schema-validator-cli.git
cd json-schema-validator-cli
npm install
npm run build
npm link
```

## Usage

The tool provides two main commands: `validate` for single files and `batch` for multiple files.

### Validate Single File

```bash
json-schema-validator validate <file> -s <schema>
```

**Options:**
- `-s, --schema <schema>` - JSON Schema file (required)
- `-o, --output <format>` - Output format: pretty, json, junit (default: pretty)
- `-v, --verbose` - Show detailed error information
- `--strict` - Enable strict mode for schema validation

**Examples:**

```bash
# Basic validation
json-schema-validator validate data.json -s schema.json

# Verbose output
json-schema-validator validate data.json -s schema.json -v

# JSON output format
json-schema-validator validate data.json -s schema.json -o json

# JUnit XML output (useful for CI/CD)
json-schema-validator validate data.json -s schema.json -o junit
```

### Batch Validation

```bash
json-schema-validator batch <pattern> -s <schema>
```

**Options:**
- `-s, --schema <schema>` - JSON Schema file (required)
- `-o, --output <format>` - Output format: pretty, json, junit (default: pretty)
- `-v, --verbose` - Show detailed error information
- `--strict` - Enable strict mode for schema validation

**Examples:**

```bash
# Validate all JSON files in a directory
json-schema-validator batch "data/*.json" -s schema.json

# Validate with verbose output
json-schema-validator batch "data/**/*.json" -s schema.json -v

# Generate JUnit report for CI/CD
json-schema-validator batch "test-data/*.json" -s schema.json -o junit > report.xml
```

### Short Command

You can also use the shorter `jsv` command:

```bash
jsv validate data.json -s schema.json
jsv batch "data/*.json" -s schema.json
```

## Output Formats

### Pretty (Default)

Colored terminal output with checkmarks and error details:

```
✓ data/valid-user.json - Valid
✗ data/invalid-user.json - Invalid
  └─ /email: must match format "email"
  └─ /age: must be >= 0

Summary: 1 valid, 1 invalid
```

### JSON

Machine-readable JSON output:

```json
{
  "summary": {
    "total": 2,
    "valid": 1,
    "invalid": 1
  },
  "results": [
    {
      "file": "data/valid-user.json",
      "valid": true
    },
    {
      "file": "data/invalid-user.json",
      "valid": false,
      "errors": [...]
    }
  ]
}
```

### JUnit XML

Standard JUnit XML format for CI/CD integration:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<testsuite name="JSON Schema Validation" tests="2" failures="1">
  <testcase name="data/valid-user.json" classname="validation">
  </testcase>
  <testcase name="data/invalid-user.json" classname="validation">
    <failure message="Schema validation failed">
      /email: must match format "email"
    </failure>
  </testcase>
</testsuite>
```

## Examples

The `examples/` directory contains sample schemas and JSON files:

### User Schema Example

```bash
# Validate valid user
json-schema-validator validate examples/valid-user.json -s examples/user-schema.json

# Validate invalid user
json-schema-validator validate examples/invalid-user.json -s examples/user-schema.json -v

# Batch validate all users
json-schema-validator batch "examples/*.json" -s examples/user-schema.json
```

## CI/CD Integration

### GitHub Actions

```yaml
- name: Validate JSON files
  run: |
    npm install -g json-schema-validator-cli
    json-schema-validator batch "data/*.json" -s schema.json -o junit > test-results.xml
```

### GitLab CI

```yaml
validate:
  script:
    - npm install -g json-schema-validator-cli
    - json-schema-validator batch "data/*.json" -s schema.json -o junit > report.xml
  artifacts:
    reports:
      junit: report.xml
```

## Exit Codes

- `0` - All files are valid
- `1` - One or more files are invalid or an error occurred

## JSON Schema Support

This tool uses Ajv validator and supports:
- JSON Schema Draft 2020-12
- JSON Schema Draft-07
- JSON Schema Draft-06
- JSON Schema Draft-04
- Additional formats via ajv-formats (email, uri, date-time, etc.)

## Requirements

- Node.js >= 14.0.0

## License

MIT License - see LICENSE file for details

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Repository

https://github.com/Jerrytriple8/json-schema-validator-cli

## Author

Jerrytriple8
