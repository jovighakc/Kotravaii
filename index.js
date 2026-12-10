import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { User, Record, KnowledgeVote } from './models.js';
import { loginSchema, recordSchema, registerSchema } from './validation.js';

const app = express();
const port = Number(process.env.PORT || 5000);
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/kottravai';
const jwtSecret = process.env.JWT_SECRET;
const allowedResources = new Set([
  'orders', 'customers', 'materials', 'inventory', 'suppliers', 'production', 'workflow',
  'quality', 'artisans', 'attendance', 'payments', 'insights', 'settings', 'knowledge',
]);
const artisanReadable = new Set(['orders', 'production', 'workflow', 'attendance', 'quality', 'settings', 'knowledge']);
const pythonFile = fileURLToPath(new URL('../ai/predict.py', import.meta.url));

app.disable('x-powered-by');
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || true }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));

function validate(schema, input) {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const error = new Error(parsed.error.issues.map((issue) => `${issue.path.join('.') || 'input'}: ${issue.message}`).join('; '));
    error.status = 400;
    throw error;
  }
  return parsed.data;
}

function authenticate(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token || !jwtSecret) return res.status(401).json({ message: 'Please sign in to continue.' });
  try {
    req.auth = jwt.verify(token, jwtSecret);
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.auth.role)) return res.status(403).json({ message: 'You do not have permission to do that.' });
    return next();
  };
}

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const input = validate(registerSchema, req.body);
    const role = 'Admin';
    const workspaceId = new mongoose.Types.ObjectId();
    const password = await bcrypt.hash(input.password, 12);
    const user = await User.create({ name: input.name, email: input.email, password, role, workspaceId });
    const token = jwt.sign({ sub: user.id, role, workspaceId: workspaceId.toString() }, jwtSecret, { expiresIn: '12h' });
    res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email, role } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
    return next(error);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const input = validate(loginSchema, req.body);
    const user = await User.findOne({ email: input.email.toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(input.password, user.password))) return res.status(401).json({ message: 'Email or password is incorrect.' });
    const token = jwt.sign({ sub: user.id, role: user.role, workspaceId: user.workspaceId.toString() }, jwtSecret, { expiresIn: '12h' });
    return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) { return next(error); }
});

app.use('/api', authenticate);

app.get('/api/team', authorize('Admin'), async (req, res, next) => {
  try {
    const users = await User.find({ workspaceId: req.auth.workspaceId }).select('name email role').sort({ name: 1 }).lean();
    return res.json({ users: users.map(({ _id, name, email, role }) => ({ id: _id, name, email, role })) });
  } catch (error) { return next(error); }
});

app.post('/api/team', authorize('Admin'), async (req, res, next) => {
  try {
    const input = validate(registerSchema, req.body);
    if (!['Manager', 'Artisan'].includes(input.role)) return res.status(400).json({ message: 'Team members must be a Manager or Artisan.' });
    const password = await bcrypt.hash(input.password, 12);
    const user = await User.create({
      name: input.name,
      email: input.email,
      password,
      role: input.role,
      workspaceId: req.auth.workspaceId,
    });
    return res.status(201).json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
    return next(error);
  }
});

app.get('/api/records/:resource', async (req, res, next) => {
  try {
    const { resource } = req.params;
    if (!allowedResources.has(resource)) return res.status(404).json({ message: 'This module does not exist.' });
    if (req.auth.role === 'Artisan' && !artisanReadable.has(resource)) return res.status(403).json({ message: 'This module is for managers.' });
    const limit = Math.min(Math.max(Number(req.query.limit) || 250, 1), 500);
    const records = await Record.find({ resource, workspaceId: req.auth.workspaceId }).sort({ createdAt: -1 }).limit(limit).lean();
    const votedIds = resource === 'knowledge' && records.length
      ? new Set((await KnowledgeVote.find({
        workspaceId: req.auth.workspaceId,
        userId: req.auth.sub,
        recordId: { $in: records.map((record) => record._id) },
      }).select('recordId').lean()).map((vote) => vote.recordId.toString()))
      : new Set();
    return res.json({ records: records.map(({ _id, data, createdAt, updatedAt }) => ({
      ...data,
      _id,
      createdAt,
      updatedAt,
      ...(resource === 'knowledge' ? { hasVoted: votedIds.has(_id.toString()) } : {}),
    })) });
  } catch (error) { return next(error); }
});

app.post('/api/records/:resource', async (req, res, next) => {
  try {
    const { resource } = req.params;
    if (!allowedResources.has(resource)) return res.status(404).json({ message: 'This module does not exist.' });
    if (!['Admin', 'Manager'].includes(req.auth.role) && !(req.auth.role === 'Artisan' && resource === 'knowledge')) {
      return res.status(403).json({ message: 'You do not have permission to add a record here.' });
    }
    const data = validate(recordSchema, req.body);
    if (req.auth.role === 'Artisan') {
      const artisan = await User.findById(req.auth.sub).select('name').lean();
      if (!artisan) return res.status(401).json({ message: 'Your account could not be verified. Please sign in again.' });
      data.artisan = artisan.name;
    }
    const record = await Record.create({ resource, data, createdBy: req.auth.sub, workspaceId: req.auth.workspaceId });
    return res.status(201).json({ record: { ...record.data, _id: record.id, createdAt: record.createdAt } });
  } catch (error) { return next(error); }
});

app.put('/api/records/:resource/:id', authorize('Admin', 'Manager'), async (req, res, next) => {
  try {
    const { resource, id } = req.params;
    if (!allowedResources.has(resource)) return res.status(404).json({ message: 'This module does not exist.' });
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: 'Invalid record ID.' });
    const data = validate(recordSchema, req.body);
    const record = await Record.findOneAndUpdate({ _id: id, resource, workspaceId: req.auth.workspaceId }, { $set: { data } }, { new: true, runValidators: true }).lean();
    if (!record) return res.status(404).json({ message: 'Record not found.' });
    return res.json({ record: { ...record.data, _id: record._id, createdAt: record.createdAt, updatedAt: record.updatedAt } });
  } catch (error) { return next(error); }
});

app.put('/api/workflow/:id/status', authorize('Artisan'), async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: 'Invalid task ID.' });
    const input = validate(z.object({
      stage: z.enum(['Not started', 'In progress', 'Completed', 'Needs help']),
      completedQuantity: z.coerce.number().finite().min(0),
    }), req.body);
    const artisan = await User.findById(req.auth.sub).select('name').lean();
    if (!artisan) return res.status(401).json({ message: 'Your account could not be verified. Please sign in again.' });
    const record = await Record.findOne({ _id: id, resource: 'workflow', workspaceId: req.auth.workspaceId });
    if (!record) return res.status(404).json({ message: 'Workflow task not found.' });
    if (record.data.artisan !== artisan.name) return res.status(403).json({ message: 'You can only update tasks assigned to you.' });
    const assignedQuantity = Number(record.data.assignedQuantity);
    if (!Number.isFinite(assignedQuantity) || input.completedQuantity > assignedQuantity) {
      return res.status(400).json({ message: 'Completed quantity cannot exceed the assigned amount.' });
    }
    if (input.stage === 'Completed' && input.completedQuantity < assignedQuantity) {
      return res.status(400).json({ message: 'Record the full assigned quantity before completing this task.' });
    }
    record.data.stage = input.stage;
    record.data.completedQuantity = input.completedQuantity;
    record.data.progress = assignedQuantity ? Math.round(input.completedQuantity / assignedQuantity * 100) : 0;
    record.markModified('data');
    await record.save();
    return res.json({ record: { ...record.data, _id: record.id, createdAt: record.createdAt, updatedAt: record.updatedAt } });
  } catch (error) { return next(error); }
});

app.delete('/api/records/:resource/:id', authorize('Admin', 'Manager'), async (req, res, next) => {
  try {
    const { resource, id } = req.params;
    if (!allowedResources.has(resource)) return res.status(404).json({ message: 'This module does not exist.' });
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: 'Invalid record ID.' });
    const deleted = await Record.findOneAndDelete({ _id: id, resource, workspaceId: req.auth.workspaceId });
    if (!deleted) return res.status(404).json({ message: 'Record not found.' });
    if (resource === 'knowledge') await KnowledgeVote.deleteMany({ recordId: id, workspaceId: req.auth.workspaceId });
    return res.json({ message: 'Record deleted.' });
  } catch (error) { return next(error); }
});

app.post('/api/knowledge/:id/helpful', async (req, res, next) => {
  let vote;
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: 'Invalid knowledge note ID.' });
    const workspaceId = new mongoose.Types.ObjectId(req.auth.workspaceId);
    const record = await Record.findOne({ _id: id, resource: 'knowledge', workspaceId }).lean();
    if (!record) return res.status(404).json({ message: 'Knowledge note not found.' });
    vote = await KnowledgeVote.create({ workspaceId, recordId: id, userId: req.auth.sub });
    const updated = await Record.findOneAndUpdate(
      { _id: id, resource: 'knowledge', workspaceId },
      { $inc: { 'data.helpfulVotes': 1 } },
      { new: true },
    ).lean();
    if (!updated) {
      await KnowledgeVote.deleteOne({ _id: vote._id });
      return res.status(404).json({ message: 'Knowledge note not found.' });
    }
    return res.json({ helpfulVotes: Number(updated.data.helpfulVotes) || 0 });
  } catch (error) {
    if (vote) await KnowledgeVote.deleteOne({ _id: vote._id });
    if (error.code === 11000) return res.status(409).json({ message: 'You have already marked this note helpful.' });
    return next(error);
  }
});

app.get('/api/dashboard', async (req, res, next) => {
  try {
    const resources = ['orders', 'customers', 'materials', 'inventory', 'production', 'artisans', 'payments'];
    const counts = await Record.aggregate([
      { $match: { resource: { $in: resources }, workspaceId: new mongoose.Types.ObjectId(req.auth.workspaceId) } },
      { $group: { _id: '$resource', count: { $sum: 1 }, records: { $push: { data: '$data', createdAt: '$createdAt' } } } },
    ]);
    const summary = Object.fromEntries(counts.map(({ _id, count, records }) => [_id, { count, records: records.map((record) => record.data), datedRecords: records }]));
    const materials = summary.materials?.records || [];
    const payments = summary.payments?.records || [];
    const inventory = summary.inventory?.records || [];
    const production = summary.production?.records || [];
    const orders = summary.orders?.datedRecords || [];
    const productionBuckets = [
      { name: 'Design', fill: '#87a779', matches: (stage) => stage.includes('design') },
      { name: 'In progress', fill: '#426d4c', matches: (stage) => stage.includes('progress') || stage.includes('production') || stage.includes('scheduled') },
      { name: 'Quality check', fill: '#d8ad67', matches: (stage) => stage.includes('quality') || stage.includes('rework') },
      { name: 'Ready', fill: '#d6e0d1', matches: (stage) => stage.includes('ready') || stage.includes('completed') || stage.includes('delivered') },
    ];
    const productionProgress = productionBuckets.map(({ name, fill, matches }) => ({
      name,
      fill,
      value: production.length ? Math.round(production.filter((item) => matches(String(item.stage || item.status || '').toLowerCase())).length / production.length * 100) : 0,
    }));
    const monthlySales = Array.from({ length: 12 }, (_value, offset) => {
      const month = new Date();
      month.setMonth(month.getMonth() - (11 - offset), 1);
      month.setHours(0, 0, 0, 0);
      const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
      const sales = orders.reduce((total, order) => {
        const created = new Date(order.createdAt);
        const orderMonth = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, '0')}`;
        return total + (orderMonth === key ? Number(order.data.amount) || 0 : 0);
      }, 0);
      return { month: month.toLocaleString('en', { month: 'short' }), sales: Math.round(sales) };
    });
    const salesCutoff = new Date();
    salesCutoff.setMonth(salesCutoff.getMonth() - 11, 1);
    salesCutoff.setHours(0, 0, 0, 0);
    const salesYearTotal = orders.reduce((total, order) => (
      new Date(order.createdAt) >= salesCutoff ? total + (Number(order.data.amount) || 0) : total
    ), 0);
    return res.json({
      totals: {
        ...Object.fromEntries(resources.map((resource) => [resource, summary[resource]?.count || 0])),
        customers: summary.customers?.records.filter((item) => item.status === 'Active').length || 0,
        inventoryStock: inventory.reduce((total, item) => total + (Number(item.stock) || 0), 0),
        ongoingProduction: production.filter((item) => !['Completed', 'Delivered'].includes(item.stage || item.status)).length,
        completedProducts: production.filter((item) => ['Completed', 'Delivered'].includes(item.stage || item.status)).reduce((total, item) => total + (Number(item.quantity) || 0), 0),
      },
      lowStock: materials.filter((item) => Number(item.stock) <= Number(item.minimum)).length,
      pendingPayments: payments.filter((item) => ['Pending', 'Overdue'].includes(item.status)).length,
      pendingPaymentValue: payments.filter((item) => ['Pending', 'Overdue'].includes(item.status)).reduce((total, item) => total + (Number(item.amount) || 0), 0),
      monthlySales,
      salesYearTotal,
      productionProgress,
      productionTotal: production.length,
    });
  } catch (error) { return next(error); }
});

app.get('/api/ai/insights', async (req, res, next) => {
  try {
    const records = await Record.find({ workspaceId: req.auth.workspaceId, resource: { $in: ['orders', 'materials', 'production', 'quality'] } }).select('resource data createdAt').limit(2000).lean();
    const input = JSON.stringify(records.map(({ resource, data, createdAt }) => ({ resource, ...data, createdAt })));
    const prediction = await runPython(input);
    return res.json(prediction);
  } catch (error) { return next(error); }
});

function runPython(input) {
  return new Promise((resolve, reject) => {
    const command = process.env.PYTHON_PATH || (process.platform === 'win32' ? 'py' : 'python3');
    const args = command === 'py' ? ['-3', pythonFile] : [pythonFile];
    const child = spawn(command, args, { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', (error) => reject(new Error(`Unable to start the Python insights module: ${error.message}`)));
    child.on('close', (code) => {
      if (code !== 0) return reject(new Error(`Python insights module failed: ${stderr || `exit code ${code}`}`));
      try { return resolve(JSON.parse(stdout)); }
      catch { return reject(new Error('Python insights module returned invalid JSON.')); }
    });
    child.stdin.end(input);
  });
}

app.use('/api', (_req, res) => res.status(404).json({ message: 'API route not found.' }));
const clientBuild = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
app.use(express.static(clientBuild));
app.get('*', (_req, res, next) => res.sendFile(path.join(clientBuild, 'index.html'), (error) => error && next()));
app.use((error, _req, res, _next) => {
  console.error(error);
  return res.status(error.status || 500).json({ message: error.status ? error.message : 'The server could not complete your request.' });
});

async function start() {
  if (!jwtSecret || jwtSecret.length < 32) throw new Error('Set JWT_SECRET to a random value of at least 32 characters.');
  await mongoose.connect(mongoUri);
  app.listen(port, () => console.log(`Kottravai API listening on http://localhost:${port}`));
}

if (process.env.NODE_ENV !== 'test') start().catch((error) => {
  console.error(`Unable to start Kottravai API: ${error.message}`);
  process.exitCode = 1;
});

export { app };
