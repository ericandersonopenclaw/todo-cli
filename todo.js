#!/usr/bin/env node
/**
 * todo - Simple todo list CLI
 * Usage: todo <command> [args]
 */

const fs = require('fs');
const path = require('path');
const TODO_FILE = path.join(process.env.HOME || process.env.USERPROFILE, '.todo.json');

function load() {
  try {
    return fs.existsSync(TODO_FILE) ? JSON.parse(fs.readFileSync(TODO_FILE, 'utf8')) : [];
  } catch { return []; }
}

function save(todos) {
  fs.writeFileSync(TODO_FILE, JSON.stringify(todos, null, 2));
}

const args = process.argv.slice(2);
const cmd = args[0];

if (!cmd || cmd === '--help' || cmd === '-h') {
  console.log(`todo 🦞 - Simple todo list

Usage: todo <command> [args]

Commands:
  todo list              Show all todos
  todo add <task>       Add new todo
  todo done <id>        Mark todo as done
  todo rm <id>         Delete todo

Examples:
  todo list
  todo add "Buy milk"
  todo done 1
  todo rm 2
`);
  process.exit(0);
}

const todos = load();

if (cmd === 'list' || cmd === 'ls') {
  if (todos.length === 0) {
    console.log('📝 No todos. Add one: todo add "task"');
    return;
  }
  console.log('📝 Your todos:\n');
  todos.forEach((t, i) => {
    const status = t.done ? '✅' : '⬜';
    console.log(`  ${i + 1}. ${status} ${t.task}`);
  });
} else if (cmd === 'add' || cmd === 'new') {
  const task = args.slice(1).join(' ');
  if (!task) {
    console.log('❌ Provide a task: todo add "task"');
    process.exit(1);
  }
  todos.push({ task, done: false, created: new Date().toISOString() });
  save(todos);
  console.log(`✅ Added: ${task}`);
} else if (cmd === 'done' || cmd === 'check') {
  const id = parseInt(args[1]) - 1;
  if (isNaN(id) || !todos[id]) {
    console.log('❌ Invalid ID');
    process.exit(1);
  }
  todos[id].done = true;
  save(todos);
  console.log(`✅ Done: ${todos[id].task}`);
} else if (cmd === 'rm' || cmd === 'delete') {
  const id = parseInt(args[1]) - 1;
  if (isNaN(id) || !todos[id]) {
    console.log('❌ Invalid ID');
    process.exit(1);
  }
  const removed = todos.splice(id, 1)[0];
  save(todos);
  console.log(`🗑️  Deleted: ${removed.task}`);
} else {
  console.log('Unknown command. Run todo --help');
}
