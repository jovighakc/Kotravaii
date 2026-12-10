const day = (offset = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
};

const demoRow = (record) => ({ ...record, _demo: true });

export const demoData = {
  orders: [
    { orderNumber: 'KT-2026-084', customer: 'Meena Handlooms', product: 'Cotton table runner', quantity: 120, amount: 38400, orderDate: day(-8), dueDate: day(7), status: 'In production' },
    { orderNumber: 'KT-2026-083', customer: 'Earth & Loom Co.', product: 'Woven storage basket', quantity: 80, amount: 25600, orderDate: day(-6), dueDate: day(5), status: 'Quality check' },
    { orderNumber: 'KT-2026-082', customer: 'Ananya Living', product: 'Palm leaf tray set', quantity: 200, amount: 42000, orderDate: day(-3), dueDate: day(3), status: 'Ready' },
    { orderNumber: 'KT-2026-081', customer: 'Good Roots Market', product: 'Natural dye scarf', quantity: 60, amount: 19800, orderDate: day(-2), dueDate: day(10), status: 'In production' },
  ].map(demoRow),
  customers: [
    { name: 'Meena Handlooms', phone: '+91 98400 12345', email: 'orders@meenahandlooms.in', location: 'Chennai', orders: 12, status: 'Active' },
    { name: 'Earth & Loom Co.', phone: '+91 98400 88220', email: 'hello@earthandloom.in', location: 'Bengaluru', orders: 8, status: 'Active' },
    { name: 'Ananya Living', phone: '+91 98400 67210', email: 'buy@ananyaliving.in', location: 'Puducherry', orders: 5, status: 'Active' },
  ].map(demoRow),
  materials: [
    { name: 'Natural indigo dye', category: 'Textile dye', stock: 2.4, required: 8, unit: 'kg', unitPrice: 420, minimum: 10, supplier: 'Marudham Naturals' },
    { name: 'Organic cotton yarn', category: 'Textile', stock: 8.2, required: 18, unit: 'kg', unitPrice: 310, minimum: 26, supplier: 'Co-op Spinners' },
    { name: 'Palm leaves', category: 'Natural fibre', stock: 48, required: 22, unit: 'bundles', unitPrice: 75, minimum: 20, supplier: 'Local growers' },
  ].map(demoRow),
  inventory: [
    { name: 'Cotton table runner', sku: 'CTR-001', stock: 34, reserved: 12, unit: 'pieces', location: 'Shelf A', status: 'In stock' },
    { name: 'Palm leaf tray set', sku: 'PLT-004', stock: 26, reserved: 18, unit: 'sets', location: 'Shelf B', status: 'Reserved' },
    { name: 'Natural dye scarf', sku: 'NDS-008', stock: 9, reserved: 2, unit: 'pieces', location: 'Shelf C', status: 'Low stock' },
  ].map(demoRow),
  suppliers: [
    { name: 'Marudham Naturals', contact: 'Ravi Kumar', phone: '+91 98400 55661', materials: 'Natural dyes', location: 'Madurai', status: 'Active' },
    { name: 'Co-op Spinners', contact: 'Selvi M.', phone: '+91 98400 11223', materials: 'Organic cotton yarn', location: 'Erode', status: 'Active' },
    { name: 'Local growers collective', contact: 'Murugan P.', phone: '+91 98400 66772', materials: 'Palm leaves', location: 'Villupuram', status: 'Active' },
  ].map(demoRow),
  production: [
    { product: 'Cotton table runner', orderNumber: 'KT-2026-084', quantity: 120, completed: 78, artisan: 'Lakshmi Devi', startDate: day(-4), dueDate: day(7), stage: 'In progress' },
    { product: 'Woven storage basket', orderNumber: 'KT-2026-083', quantity: 80, completed: 68, artisan: 'Kavitha R.', startDate: day(-6), dueDate: day(5), stage: 'Quality check' },
    { product: 'Palm leaf tray set', orderNumber: 'KT-2026-082', quantity: 200, completed: 200, artisan: 'Meena S.', startDate: day(-8), dueDate: day(3), stage: 'Ready' },
  ].map(demoRow),
  workflow: [
    { task: 'Weave table runner panels', product: 'Cotton table runner', orderNumber: 'KT-2026-084', artisan: 'Lakshmi Devi', assignedQuantity: 24, completedQuantity: 18, progress: 75, stage: 'In progress', dueDate: day(4) },
    { task: 'Finish storage basket handles', product: 'Woven storage basket', orderNumber: 'KT-2026-083', artisan: 'Kavitha R.', assignedQuantity: 16, completedQuantity: 16, progress: 100, stage: 'Completed', dueDate: day(1) },
    { task: 'Prepare natural dye bath', product: 'Natural dye scarf', orderNumber: 'KT-2026-081', artisan: 'Meena S.', assignedQuantity: 12, completedQuantity: 4, progress: 33, stage: 'In progress', dueDate: day(6) },
  ].map(demoRow),
  quality: [
    { product: 'Woven storage basket', orderNumber: 'KT-2026-083', artisan: 'Kavitha R.', inspector: 'M. Ravi', date: day(-1), result: 'Accepted', notes: 'Handle stitching and finish meet standard.' },
    { product: 'Natural dye scarf', orderNumber: 'KT-2026-081', artisan: 'Meena S.', inspector: 'M. Ravi', date: day(0), result: 'Needs rework', notes: 'Check colour consistency at the edge.' },
    { product: 'Palm leaf tray set', orderNumber: 'KT-2026-082', artisan: 'Rani K.', inspector: 'S. Devi', date: day(-2), result: 'Accepted', notes: 'Weave is even; edges are smooth.' },
  ].map(demoRow),
  artisans: [
    { name: 'Lakshmi Devi', craft: 'Handloom weaving', skills: 'Cotton weaving, natural dye', experienceYears: 12, completedTasks: 84, rate: 650, location: 'Thiruvannamalai', status: 'Active' },
    { name: 'Kavitha R.', craft: 'Basket weaving', skills: 'Palm leaf, bamboo, finishing', experienceYears: 9, completedTasks: 67, rate: 600, location: 'Villupuram', status: 'Active' },
    { name: 'Meena S.', craft: 'Natural dyeing', skills: 'Indigo, plant dye, colour matching', experienceYears: 7, completedTasks: 53, rate: 580, location: 'Madurai', status: 'Active' },
    { name: 'Selvi P.', craft: 'Hand embroidery', skills: 'Embroidery, cotton finishing', experienceYears: 5, completedTasks: 39, rate: 550, location: 'Erode', status: 'Active' },
    { name: 'Rani K.', craft: 'Palm leaf weaving', skills: 'Palm leaf, tray weaving', experienceYears: 11, completedTasks: 71, rate: 620, location: 'Cuddalore', status: 'Active' },
  ].map(demoRow),
  attendance: [
    { artisan: 'Lakshmi Devi', date: day(0), checkIn: '08:00', checkOut: '16:30', hours: 8, status: 'Present' },
    { artisan: 'Kavitha R.', date: day(0), checkIn: '08:15', checkOut: '16:15', hours: 7.5, status: 'Present' },
    { artisan: 'Meena S.', date: day(0), checkIn: '—', checkOut: '—', hours: 0, status: 'Leave' },
    { artisan: 'Selvi P.', date: day(0), checkIn: '08:10', checkOut: '16:20', hours: 7.7, status: 'Present' },
    { artisan: 'Rani K.', date: day(0), checkIn: '—', checkOut: '—', hours: 0, status: 'Absent' },
  ].map(demoRow),
  payments: [
    { artisan: 'Lakshmi Devi', period: 'This week', quantity: 42, rate: 110, amount: 4620, dueDate: day(2), method: 'Bank transfer', status: 'Pending' },
    { artisan: 'Kavitha R.', period: 'This week', quantity: 36, rate: 100, amount: 3600, dueDate: day(1), method: 'Cash', status: 'Pending' },
    { artisan: 'Meena S.', period: 'Last week', quantity: 40, rate: 105, amount: 4200, dueDate: day(-2), method: 'Bank transfer', status: 'Paid' },
  ].map(demoRow),
  knowledge: [
    { title: 'Preventing indigo from fading at the edges', artisan: 'Lakshmi Devi', category: 'Natural dyeing', technique: 'Pre-soak cotton edges before the final indigo dip', problem: 'The edges of a scarf were lighter than the center after drying.', solution: 'Pre-soak the edges and rotate the cloth evenly between dips.', materials: 'Cotton scarf, indigo dye, clean water', timeTaken: 25, date: day(-2), helpfulVotes: 12 },
    { title: 'A stronger palm-leaf basket base', artisan: 'Kavitha R.', category: 'Basket weaving', technique: 'Cross-lock the first four strips before shaping', problem: 'The base loosened when heavier items were placed inside.', solution: 'Cross-lock the first four strips and keep the tension even.', materials: 'Dried palm leaves, water', timeTaken: 18, date: day(-5), helpfulVotes: 9 },
    { title: 'Smooth finish on woven handles', artisan: 'Rani K.', category: 'Finishing', technique: 'Soften and fold the final strand under two rows', problem: 'Customers reported a rough spot on the handle edge.', solution: 'Soften the final strand, fold it under two rows, then trim.', materials: 'Palm leaves, small finishing knife', timeTaken: 12, date: day(-8), helpfulVotes: 7 },
  ].map(demoRow),
};

export const demoInsights = [
  { category: 'Demand forecast', title: 'Cotton table runners are a popular repeat order', description: 'Illustrative demo: 120 units are currently in the order sample. Use your workspace order history for a real forecast.', priority: 'Medium', source: 'Demo example' },
  { category: 'Inventory watch', title: 'Natural indigo dye is below its sample minimum', description: 'Illustrative demo: 2.4 kg is available against a 10 kg minimum. Check live stock and supplier lead time before reordering.', priority: 'High', source: 'Demo example' },
  { category: 'Production planning', title: 'A small work split can balance the queue', description: 'Illustrative demo: distribute a 50-unit sample order across available artisans by skill and current assigned work.', priority: 'Low', source: 'Demo example' },
];
