import 'dotenv/config';
import mongoose from 'mongoose';
import { Record } from './models.js';

const dateOffset = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};
const year = new Date().getFullYear();

const examples = {
  orders: [
    { orderNumber: `KT-${year}-084`, customer: 'Meena Handlooms', product: 'Cotton table runner', quantity: 120, amount: 38400, dueDate: dateOffset(9), status: 'In production' },
    { orderNumber: `KT-${year}-083`, customer: 'Earth & Loom Co.', product: 'Woven storage basket', quantity: 80, amount: 25600, dueDate: dateOffset(7), status: 'Quality check' },
    { orderNumber: `KT-${year}-082`, customer: 'Ananya Living', product: 'Palm leaf tray set', quantity: 200, amount: 42000, dueDate: dateOffset(5), status: 'Ready' },
    { orderNumber: `KT-${year}-081`, customer: 'Good Roots Market', product: 'Natural dye scarf', quantity: 60, amount: 19800, dueDate: dateOffset(3), status: 'In production' },
  ],
  customers: [
    { name: 'Meena Handlooms', phone: '+91 98400 12345', location: 'Chennai', email: 'orders@meenahandlooms.in', orders: 12, status: 'Active' },
    { name: 'Earth & Loom Co.', phone: '+91 98400 88220', location: 'Bengaluru', email: 'hello@earthandloom.in', orders: 8, status: 'Active' },
    { name: 'Ananya Living', phone: '+91 98400 67210', location: 'Puducherry', email: 'buy@ananyaliving.in', orders: 5, status: 'Active' },
  ],
  materials: [
    { name: 'Natural indigo dye', category: 'Textile dye', stock: 2.4, unit: 'kg', minimum: 10, supplier: 'Marudham Naturals' },
    { name: 'Organic cotton yarn', category: 'Textile', stock: 8.2, unit: 'kg', minimum: 26, supplier: 'Co-op Spinners' },
    { name: 'Palm leaves', category: 'Natural fibre', stock: 48, unit: 'bundles', minimum: 20, supplier: 'Local growers' },
  ],
  inventory: [
    { name: 'Cotton table runner', sku: 'CTR-001', stock: 34, unit: 'pieces', location: 'Finished goods shelf A', status: 'In stock' },
    { name: 'Palm leaf tray set', sku: 'PLT-004', stock: 12, unit: 'sets', location: 'Finished goods shelf B', status: 'Reserved' },
  ],
  suppliers: [
    { name: 'Marudham Naturals', contact: 'Ravi Kumar', phone: '+91 98400 55661', materials: 'Natural dyes', location: 'Madurai', status: 'Active' },
    { name: 'Co-op Spinners', contact: 'Selvi M.', phone: '+91 98400 11223', materials: 'Organic cotton yarn', location: 'Erode', status: 'Active' },
  ],
  production: [
    { product: 'Cotton table runner', orderNumber: `KT-${year}-084`, quantity: 120, artisan: 'Lakshmi Devi', startDate: dateOffset(-4), dueDate: dateOffset(9), stage: 'In progress' },
    { product: 'Woven storage basket', orderNumber: `KT-${year}-083`, quantity: 80, artisan: 'Kavitha R.', startDate: dateOffset(-3), dueDate: dateOffset(7), stage: 'In progress' },
  ],
  workflow: [
    { task: 'Weave table runner panels', orderNumber: `KT-${year}-084`, artisan: 'Lakshmi Devi', stage: 'In progress', progress: 65, dueDate: dateOffset(6) },
    { task: 'Inspect storage basket handles', orderNumber: `KT-${year}-083`, artisan: 'Kavitha R.', stage: 'Not started', progress: 0, dueDate: dateOffset(5) },
  ],
  quality: [
    { product: 'Woven storage basket', orderNumber: `KT-${year}-083`, inspector: 'M. Ravi', date: dateOffset(0), result: 'Accepted', notes: 'Handle stitching and finish meet standard.' },
    { product: 'Natural dye scarf', orderNumber: `KT-${year}-081`, inspector: 'M. Ravi', date: dateOffset(-1), result: 'Needs rework', notes: 'Check colour consistency at the edge.' },
  ],
  artisans: [
    { name: 'Lakshmi Devi', craft: 'Handloom weaving', phone: '+91 98765 43210', location: 'Thiruvannamalai', rate: 650, status: 'Active' },
    { name: 'Kavitha R.', craft: 'Basket weaving', phone: '+91 98765 43321', location: 'Villupuram', rate: 600, status: 'Active' },
  ],
  attendance: [
    { artisan: 'Lakshmi Devi', date: dateOffset(0), checkIn: '08:00', checkOut: '16:30', hours: 8, status: 'Present' },
    { artisan: 'Kavitha R.', date: dateOffset(0), checkIn: '08:30', checkOut: '16:30', hours: 7.5, status: 'Present' },
  ],
  payments: [
    { artisan: 'Lakshmi Devi', period: 'This week', amount: 4550, dueDate: dateOffset(3), method: 'Bank transfer', status: 'Pending' },
    { artisan: 'Kavitha R.', period: 'Last week', amount: 3900, dueDate: dateOffset(-2), method: 'Bank transfer', status: 'Paid' },
  ],
};

try {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/kottravai');
  const user = await mongoose.connection.collection('users').findOne({ role: 'Admin' });
  if (!user) throw new Error('Register the first workspace account in the app before seeding sample records.');
  const existingRecords = await Record.countDocuments({ workspaceId: user.workspaceId });
  if (existingRecords) throw new Error('Sample data can only be loaded into an empty workspace. Existing records were left unchanged.');
  const records = Object.entries(examples).flatMap(([resource, items]) => items.map((data) => ({ resource, data, createdBy: user._id, workspaceId: user.workspaceId })));
  await Record.insertMany(records);
  console.log(`Added ${records.length} sample records to the first workspace.`);
} catch (error) {
  console.error(`Unable to seed sample data: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
