#!/usr/bin/env node

/**
 * Code Quality Check Script
 * Runs various code quality checks before SonarQube analysis
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔍 Running Code Quality Checks...\n');

// 1. Check for hardcoded secrets
console.log('1. Checking for hardcoded secrets...');
const secretPatterns = [
  /api[_-]?key[_-]?=.+/gi,
  /secret[_-]?key[_-]?=.+/gi,
  /password[_-]?=.+/gi,
  /token[_-]?=.+/gi,
  /https:\/\/[a-zA-Z0-9.-]+\.supabase\.co/gi,
  /eyJ[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*/gi, // JWT tokens
];

function checkForSecrets(dir) {
  const files = fs.readdirSync(dir);
  const issues = [];

  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory() && !['node_modules', '.git', '.expo', 'android', 'ios'].includes(file)) {
      issues.push(...checkForSecrets(filePath));
    } else if (file.endsWith('.js') || file.endsWith('.jsx') || file.endsWith('.ts') || file.endsWith('.tsx')) {
      const content = fs.readFileSync(filePath, 'utf8');
      
      secretPatterns.forEach(pattern => {
        const matches = content.match(pattern);
        if (matches) {
          issues.push({
            file: filePath,
            issue: 'Potential hardcoded secret found',
            matches: matches
          });
        }
      });
    }
  });

  return issues;
}

const secretIssues = checkForSecrets('.');
if (secretIssues.length > 0) {
  console.log('❌ Found potential hardcoded secrets:');
  secretIssues.forEach(issue => {
    console.log(`   ${issue.file}: ${issue.issue}`);
  });
} else {
  console.log('✅ No hardcoded secrets found');
}

// 2. Check for TODO/FIXME comments
console.log('\n2. Checking for TODO/FIXME comments...');
function checkForTodos(dir) {
  const files = fs.readdirSync(dir);
  const todos = [];

  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory() && !['node_modules', '.git', '.expo', 'android', 'ios'].includes(file)) {
      todos.push(...checkForTodos(filePath));
    } else if (file.endsWith('.js') || file.endsWith('.jsx') || file.endsWith('.ts') || file.endsWith('.tsx')) {
      const content = fs.readFileSync(filePath, 'utf8');
      const lines = content.split('\n');
      
      lines.forEach((line, index) => {
        if (line.includes('TODO') || line.includes('FIXME')) {
          todos.push({
            file: filePath,
            line: index + 1,
            content: line.trim()
          });
        }
      });
    }
  });

  return todos;
}

const todos = checkForTodos('.');
if (todos.length > 0) {
  console.log(`⚠️  Found ${todos.length} TODO/FIXME comments:`);
  todos.slice(0, 10).forEach(todo => {
    console.log(`   ${todo.file}:${todo.line} - ${todo.content}`);
  });
  if (todos.length > 10) {
    console.log(`   ... and ${todos.length - 10} more`);
  }
} else {
  console.log('✅ No TODO/FIXME comments found');
}

// 3. Check for console.log statements
console.log('\n3. Checking for console.log statements...');
function checkForConsoleLog(dir) {
  const files = fs.readdirSync(dir);
  const consoleLogs = [];

  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory() && !['node_modules', '.git', '.expo', 'android', 'ios'].includes(file)) {
      consoleLogs.push(...checkForConsoleLog(filePath));
    } else if (file.endsWith('.js') || file.endsWith('.jsx') || file.endsWith('.ts') || file.endsWith('.tsx')) {
      const content = fs.readFileSync(filePath, 'utf8');
      const lines = content.split('\n');
      
      lines.forEach((line, index) => {
        const trimmedLine = line.trim();
        // Only flag active console statements, not commented ones
        if ((trimmedLine.includes('console.log') || trimmedLine.includes('console.warn') || trimmedLine.includes('console.error'))
            && !trimmedLine.startsWith('//') && !trimmedLine.startsWith('*') && !trimmedLine.startsWith('/*')) {
          consoleLogs.push({
            file: filePath,
            line: index + 1,
            content: trimmedLine
          });
        }
      });
    }
  });

  return consoleLogs;
}

const consoleLogs = checkForConsoleLog('.');
if (consoleLogs.length > 0) {
  console.log(`⚠️  Found ${consoleLogs.length} console statements:`);
  consoleLogs.slice(0, 5).forEach(log => {
    console.log(`   ${log.file}:${log.line} - ${log.content}`);
  });
  if (consoleLogs.length > 5) {
    console.log(`   ... and ${consoleLogs.length - 5} more`);
  }
} else {
  console.log('✅ No console statements found');
}

// 4. Check environment variables
console.log('\n4. Checking environment configuration...');
const envExample = fs.existsSync('.env.example');
const envFile = fs.existsSync('.env');
const gitignoreContent = fs.readFileSync('.gitignore', 'utf8');

if (envExample) {
  console.log('✅ .env.example file exists');
} else {
  console.log('❌ .env.example file missing');
}

if (gitignoreContent.includes('.env')) {
  console.log('✅ .env files are in .gitignore');
} else {
  console.log('❌ .env files not properly ignored in git');
}

// 5. Summary
console.log('\n📊 Code Quality Summary:');
console.log(`   Potential secrets: ${secretIssues.length}`);
console.log(`   TODO/FIXME comments: ${todos.length}`);
console.log(`   Console statements: ${consoleLogs.length}`);
console.log(`   Environment config: ${envExample && gitignoreContent.includes('.env') ? '✅' : '❌'}`);

const totalIssues = secretIssues.length + (consoleLogs.length > 0 ? 1 : 0);
if (totalIssues === 0) {
  console.log('\n🎉 Code quality checks passed!');
  process.exit(0);
} else {
  console.log(`\n⚠️  Found ${totalIssues} critical issues that should be fixed before SonarQube analysis`);
  process.exit(1);
}
