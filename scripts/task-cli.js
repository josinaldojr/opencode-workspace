#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');
const tasksRoot = path.join(root, '.tmp', 'tasks');
const activeDir = path.join(tasksRoot, 'active');
const completedDir = path.join(tasksRoot, 'completed');

function fail(message) {
  console.error(message);
  process.exit(1);
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function ensureLayout() {
  ensureDir(activeDir);
  ensureDir(completedDir);
}

function slugify(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function normalizeId(value) {
  const normalized = slugify(value);
  if (!normalized) {
    fail('Task id must contain at least one alphanumeric character.');
  }
  return normalized;
}

function hasArg(args, key) {
  return Object.prototype.hasOwnProperty.call(args, key);
}

function parseArgs(argv) {
  const result = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const part = argv[i];
    if (!part.startsWith('--')) {
      result._.push(part);
      continue;
    }

    const key = part.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith('--')) {
      result[key] = 'true';
      continue;
    }

    result[key] = next;
    i += 1;
  }
  return result;
}

function toArray(value) {
  if (!value) {
    return [];
  }

  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function clearFields(task, value) {
  const fields = toArray(value);
  for (const field of fields) {
    switch (field) {
      case 'goal':
        task.goal = '';
        break;
      case 'paths':
        task.relevant_paths = [];
        break;
      case 'current-state':
        task.current_state = '';
        break;
      case 'next-step':
        task.next_step = '';
        break;
      case 'blockers':
        task.blockers = [];
        break;
      case 'last-decision':
        task.last_decision = '';
        break;
      case 'validation':
        task.validation_pending = [];
        break;
      case 'spec-paths':
        task.spec_artifacts = [];
        break;
      case 'handoff-paths':
        task.handoff_artifacts = [];
        break;
      default:
        fail(`Unsupported clear field: ${field}`);
    }
  }
}

function normalizeOwner(value) {
  const owner = String(value || 'unassigned').trim();
  if (!owner) {
    return 'unassigned';
  }

  if (/^agent-[a-z0-9-]+$/i.test(owner) || owner === 'unassigned') {
    return owner;
  }

  fail('Owner must be an execution agent id like agent-developer or unassigned.');
}

function taskFile(dir, id) {
  return path.join(dir, `${normalizeId(id)}.json`);
}

function readTaskFromAny(id) {
  const safeId = normalizeId(id);
  const activeFile = taskFile(activeDir, safeId);
  if (fs.existsSync(activeFile)) {
    return { filePath: activeFile, dir: activeDir, task: JSON.parse(fs.readFileSync(activeFile, 'utf8')) };
  }

  const completedFile = taskFile(completedDir, safeId);
  if (fs.existsSync(completedFile)) {
    return { filePath: completedFile, dir: completedDir, task: JSON.parse(fs.readFileSync(completedFile, 'utf8')) };
  }

  fail(`Task not found: ${safeId}`);
}

function writeTask(dir, task) {
  ensureLayout();
  const filePath = taskFile(dir, task.id);
  fs.writeFileSync(filePath, `${JSON.stringify(task, null, 2)}\n`, 'utf8');
  return filePath;
}

function now() {
  return new Date().toISOString();
}

function printTask(task) {
  console.log(JSON.stringify(task, null, 2));
}

function init() {
  ensureLayout();
  console.log('Created:');
  console.log(`- ${activeDir}`);
  console.log(`- ${completedDir}`);
}

function startTask(args) {
  ensureLayout();
  const id = normalizeId(args.id || slugify(args.goal) || `task-${Date.now()}`);
  const filePath = taskFile(activeDir, id);
  if (fs.existsSync(filePath)) {
    fail(`Task already exists: ${id}`);
  }

  const task = {
    id,
    request_id: id,
    status: 'active',
    owner: normalizeOwner(args.owner),
    task_type: args['task-type'] || 'general',
    spec_mode: args['spec-mode'] || 'quick',
    spec_status: args['spec-status'] || 'not-needed',
    spec_artifacts: toArray(args['spec-paths']),
    handoff_artifacts: toArray(args['handoff-paths']),
    goal: args.goal || '',
    relevant_paths: toArray(args.paths),
    current_state: args['current-state'] || 'created',
    next_step: args['next-step'] || '',
    blockers: toArray(args.blockers),
    last_decision: args['last-decision'] || '',
    validation_pending: toArray(args.validation),
    updated_at: now(),
    created_at: now()
  };

  writeTask(activeDir, task);
  printTask(task);
}

function updateTask(args) {
  const rawId = args.id || args._[0];
  if (!rawId) {
    fail('Usage: update <id> [--owner ...] [--current-state ...] [--next-step ...]');
  }
  const id = normalizeId(rawId);

  const record = readTaskFromAny(id);
  if (record.dir !== activeDir) {
    fail(`Task is not active: ${id}`);
  }

  const task = record.task;
  if (hasArg(args, 'owner')) task.owner = normalizeOwner(args.owner);
  if (hasArg(args, 'task-type')) task.task_type = args['task-type'];
  if (hasArg(args, 'spec-mode')) task.spec_mode = args['spec-mode'];
  if (hasArg(args, 'spec-status')) task.spec_status = args['spec-status'];
  if (hasArg(args, 'spec-paths')) task.spec_artifacts = toArray(args['spec-paths']);
  if (hasArg(args, 'handoff-paths')) task.handoff_artifacts = toArray(args['handoff-paths']);
  if (hasArg(args, 'goal')) task.goal = args.goal;
  if (hasArg(args, 'paths')) task.relevant_paths = toArray(args.paths);
  if (hasArg(args, 'current-state')) task.current_state = args['current-state'];
  if (hasArg(args, 'next-step')) task.next_step = args['next-step'];
  if (hasArg(args, 'blockers')) task.blockers = toArray(args.blockers);
  if (hasArg(args, 'last-decision')) task.last_decision = args['last-decision'];
  if (hasArg(args, 'validation')) task.validation_pending = toArray(args.validation);
  if (hasArg(args, 'clear')) clearFields(task, args.clear);
  task.updated_at = now();

  writeTask(activeDir, task);
  printTask(task);
}

function completeTask(args) {
  const rawId = args.id || args._[0];
  if (!rawId) {
    fail('Usage: complete <id> [--current-state ...] [--next-step ...]');
  }
  const id = normalizeId(rawId);

  const record = readTaskFromAny(id);
  if (record.dir !== activeDir) {
    fail(`Task is not active: ${id}`);
  }

  const task = record.task;
  if (hasArg(args, 'owner')) task.owner = normalizeOwner(args.owner);
  if (hasArg(args, 'current-state')) task.current_state = args['current-state'];
  if (hasArg(args, 'last-decision')) task.last_decision = args['last-decision'];
  task.next_step = '';
  task.blockers = [];
  task.validation_pending = [];
  task.status = 'completed';
  task.completed_at = now();
  task.updated_at = now();

  const completedFile = writeTask(completedDir, task);
  fs.unlinkSync(record.filePath);
  printTask(task);
  console.error(`Moved to ${completedFile}`);
}

function showTask(args) {
  const rawId = args.id || args._[0];
  if (!rawId) {
    fail('Usage: show <id>');
  }
  const id = normalizeId(rawId);

  const record = readTaskFromAny(id);
  printTask(record.task);
}

function listTasks(args) {
  ensureLayout();
  const target = args.completed === 'true' ? completedDir : activeDir;
  const items = fs
    .readdirSync(target)
    .filter((name) => name.endsWith('.json'))
    .map((name) => JSON.parse(fs.readFileSync(path.join(target, name), 'utf8')))
    .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)));

  console.log(JSON.stringify(items, null, 2));
}

function usage() {
  console.log('Usage:');
  console.log('  node .opencode/scripts/task-cli.js init');
  console.log('  node .opencode/scripts/task-cli.js start --goal "..." [--id task-id] [--owner agent-name] [--task-type type] [--spec-mode quick|brief|full] [--spec-status not-needed|pending|created] [--spec-paths "a,b"] [--handoff-paths "a,b"] [--paths "a,b"] [--current-state "..."] [--next-step "..."] [--blockers "a,b"] [--last-decision "..."] [--validation "a,b"]');
  console.log('  node .opencode/scripts/task-cli.js update <id> [--owner agent-name] [--task-type type] [--spec-mode quick|brief|full] [--spec-status not-needed|pending|created] [--spec-paths "a,b"] [--handoff-paths "a,b"] [--goal "..."] [--paths "a,b"] [--current-state "..."] [--next-step "..."] [--blockers "a,b"] [--last-decision "..."] [--validation "a,b"] [--clear "paths,next-step,blockers,validation,spec-paths,handoff-paths"]');
  console.log('  node .opencode/scripts/task-cli.js complete <id> [--owner agent-name] [--current-state "..."] [--last-decision "..."]');
  console.log('  node .opencode/scripts/task-cli.js show <id>');
  console.log('  node .opencode/scripts/task-cli.js list [--completed]');
}

const command = process.argv[2];
const args = parseArgs(process.argv.slice(3));

if (command === 'init') {
  init();
} else if (command === 'start') {
  startTask(args);
} else if (command === 'update') {
  updateTask(args);
} else if (command === 'complete') {
  completeTask(args);
} else if (command === 'show') {
  showTask(args);
} else if (command === 'list') {
  listTasks(args);
} else {
  usage();
  process.exit(1);
}
