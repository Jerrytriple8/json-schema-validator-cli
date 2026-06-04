#!/usr/bin/env node

import { Command } from 'commander';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import chalk from 'chalk';
import { glob } from 'glob';
import * as fs from 'fs';
import * as path from 'path';

interface ValidationResult {
  file: string;
  valid: boolean;
  errors?: any[];
}

interface ValidationOptions {
  schema: string;
  output?: string;
  verbose?: boolean;
  strict?: boolean;
}

class JSONSchemaValidator {
  private ajv: Ajv;

  constructor(strict: boolean = false) {
    this.ajv = new Ajv({
      allErrors: true,
      verbose: true,
      strict: strict ? true : 'log',
      allowUnionTypes: true
    });
    addFormats(this.ajv);
  }

  validateFile(jsonFile: string, schemaFile: string): ValidationResult {
    try {
      const jsonData = JSON.parse(fs.readFileSync(jsonFile, 'utf-8'));
      const schemaData = JSON.parse(fs.readFileSync(schemaFile, 'utf-8'));
      
      const validate = this.ajv.compile(schemaData);
      const valid = validate(jsonData);

      return {
        file: jsonFile,
        valid: valid,
        errors: validate.errors || undefined
      };
    } catch (error: any) {
      return {
        file: jsonFile,
        valid: false,
        errors: [{ message: error.message }]
      };
    }
  }

  async validateDirectory(pattern: string, schemaFile: string): Promise<ValidationResult[]> {
    const files = await glob(pattern);
    return files.map(file => this.validateFile(file, schemaFile));
  }
}

function formatPrettyOutput(results: ValidationResult[], verbose: boolean): string {
  let output = '';
  let validCount = 0;
  let invalidCount = 0;

  results.forEach(result => {
    if (result.valid) {
      validCount++;
      output += chalk.green('✓ ') + chalk.white(result.file) + chalk.green(' - Valid\n');
    } else {
      invalidCount++;
      output += chalk.red('✗ ') + chalk.white(result.file) + chalk.red(' - Invalid\n');
      
      if (result.errors && result.errors.length > 0) {
        result.errors.forEach(error => {
          const instancePath = error.instancePath || '/';
          const message = error.message || 'Unknown error';
          output += chalk.red('  └─ ') + chalk.yellow(instancePath) + chalk.red(': ') + message + '\n';
          
          if (verbose && error.params) {
            output += chalk.gray('     Params: ') + JSON.stringify(error.params) + '\n';
          }
        });
      }
    }
  });

  output += '\n' + chalk.cyan('Summary: ');
  output += chalk.green(`${validCount} valid`) + chalk.white(', ');
  output += chalk.red(`${invalidCount} invalid`) + '\n';

  return output;
}

function formatJsonOutput(results: ValidationResult[]): string {
  return JSON.stringify({
    summary: {
      total: results.length,
      valid: results.filter(r => r.valid).length,
      invalid: results.filter(r => !r.valid).length
    },
    results: results
  }, null, 2);
}

function formatJunitOutput(results: ValidationResult[]): string {
  const total = results.length;
  const failures = results.filter(r => !r.valid).length;
  
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += `<testsuite name="JSON Schema Validation" tests="${total}" failures="${failures}">\n`;
  
  results.forEach(result => {
    xml += `  <testcase name="${result.file}" classname="validation">\n`;
    if (!result.valid) {
      xml += '    <failure message="Schema validation failed">\n';
      if (result.errors) {
        result.errors.forEach(error => {
          xml += `      ${error.instancePath || '/'}: ${error.message || 'Unknown error'}\n`;
        });
      }
      xml += '    </failure>\n';
    }
    xml += '  </testcase>\n';
  });
  
  xml += '</testsuite>\n';
  return xml;
}

const program = new Command();

program
  .name('json-schema-validator')
  .description('Fast CLI tool to validate JSON files against JSON Schema')
  .version('1.0.0');

program
  .command('validate')
  .description('Validate a JSON file against a schema')
  .argument('<file>', 'JSON file to validate')
  .requiredOption('-s, --schema <schema>', 'JSON Schema file')
  .option('-o, --output <format>', 'Output format: pretty, json, junit', 'pretty')
  .option('-v, --verbose', 'Verbose output with detailed error information', false)
  .option('--strict', 'Enable strict mode for schema validation', false)
  .action(async (file: string, options: ValidationOptions) => {
    const validator = new JSONSchemaValidator(options.strict);
    const result = validator.validateFile(file, options.schema);
    
    let output: string;
    switch (options.output) {
      case 'json':
        output = formatJsonOutput([result]);
        break;
      case 'junit':
        output = formatJunitOutput([result]);
        break;
      default:
        output = formatPrettyOutput([result], options.verbose || false);
    }
    
    console.log(output);
    process.exit(result.valid ? 0 : 1);
  });

program
  .command('batch')
  .description('Validate multiple JSON files in a directory')
  .argument('<pattern>', 'Glob pattern for JSON files (e.g., "data/*.json")')
  .requiredOption('-s, --schema <schema>', 'JSON Schema file')
  .option('-o, --output <format>', 'Output format: pretty, json, junit', 'pretty')
  .option('-v, --verbose', 'Verbose output with detailed error information', false)
  .option('--strict', 'Enable strict mode for schema validation', false)
  .action(async (pattern: string, options: ValidationOptions) => {
    const validator = new JSONSchemaValidator(options.strict);
    const results = await validator.validateDirectory(pattern, options.schema);
    
    if (results.length === 0) {
      console.log(chalk.yellow('No files found matching pattern: ') + pattern);
      process.exit(0);
    }
    
    let output: string;
    switch (options.output) {
      case 'json':
        output = formatJsonOutput(results);
        break;
      case 'junit':
        output = formatJunitOutput(results);
        break;
      default:
        output = formatPrettyOutput(results, options.verbose || false);
    }
    
    console.log(output);
    
    const hasInvalid = results.some(r => !r.valid);
    process.exit(hasInvalid ? 1 : 0);
  });

program.parse();
