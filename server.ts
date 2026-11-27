import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FactoryDatabase } from './src/server/db.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DB_PATH =
  process.env.FACTORYFLOW_DB_PATH || path.join(__dirname, 'data', 'factoryflow.db');

const db = new FactoryDatabase(DB_PATH);
const app = express();
app.use(express.json());

app.get('/api/state', (_req, res) => {
  res.json(db.getState());
});

app.post('/api/orders', (req, res) => {
  try {
    const order = db.createOrder({
      salesmanName: String(req.body?.salesmanName || ''),
      customerId: String(req.body?.customerId || ''),
      productId: String(req.body?.productId || ''),
      qty: Number(req.body?.qty),
      orderDate: req.body?.orderDate ? String(req.body.orderDate) : undefined,
      notes: req.body?.notes ? String(req.body.notes) : '',
    });
    res.status(201).json({ order, state: db.getState() });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to create order' });
  }
});

app.post('/api/orders/:id/verify', (req, res) => {
  try {
    const decision = req.body?.decision === 'reject' ? 'reject' : 'approve';
    const order = db.verifyOrder(
      req.params.id,
      decision,
      String(req.body?.rejectionReason || ''),
    );
    res.json({ order, state: db.getState() });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Verification failed' });
  }
});

app.post('/api/orders/:id/invoice', (req, res) => {
  try {
    const invoice = db.generateGstInvoice(req.params.id);
    res.status(201).json({ invoice, state: db.getState() });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Invoice generation failed' });
  }
});

app.post('/api/orders/:id/dispatch', (req, res) => {
  try {
    const order = db.dispatchOrder(req.params.id, String(req.body?.dispatchRef || ''));
    res.json({ order, state: db.getState() });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Dispatch failed' });
  }
});

app.post('/api/payments', (req, res) => {
  try {
    const payment = db.recordPayment({
      invoiceId: String(req.body?.invoiceId || ''),
      amount: Number(req.body?.amount),
      mode: (req.body?.mode || 'UPI') as 'UPI' | 'NEFT' | 'Cash' | 'Cheque',
      paymentDate: req.body?.paymentDate ? String(req.body.paymentDate) : undefined,
      referenceNo: req.body?.referenceNo ? String(req.body.referenceNo) : '',
      notes: req.body?.notes ? String(req.body.notes) : '',
    });
    res.status(201).json({ payment, state: db.getState() });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Payment recording failed' });
  }
});

app.post('/api/raw-materials/receipt', (req, res) => {
  try {
    const movement = db.recordRmReceipt({
      rawMaterialId: String(req.body?.rawMaterialId || ''),
      supplierName: String(req.body?.supplierName || ''),
      qty: Number(req.body?.qty),
      unitCost: Number(req.body?.unitCost),
      movementDate: req.body?.movementDate ? String(req.body.movementDate) : undefined,
      referenceNo: req.body?.referenceNo ? String(req.body.referenceNo) : '',
      notes: req.body?.notes ? String(req.body.notes) : '',
    });
    res.status(201).json({ movement, state: db.getState() });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Receipt failed' });
  }
});

app.post('/api/raw-materials/issue', (req, res) => {
  try {
    const movement = db.recordRmIssue({
      rawMaterialId: String(req.body?.rawMaterialId || ''),
      qty: Number(req.body?.qty),
      movementDate: req.body?.movementDate ? String(req.body.movementDate) : undefined,
      referenceNo: req.body?.referenceNo ? String(req.body.referenceNo) : '',
      notes: req.body?.notes ? String(req.body.notes) : '',
    });
    res.status(201).json({ movement, state: db.getState() });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Material issue failed' });
  }
});

app.post('/api/production-runs', (req, res) => {
  try {
    const run = db.recordProductionRun({
      productId: String(req.body?.productId || ''),
      runDate: req.body?.runDate ? String(req.body.runDate) : undefined,
      plannedPackets: Number(req.body?.plannedPackets),
      goodPackets: Number(req.body?.goodPackets),
      wastagePackets: Number(req.body?.wastagePackets),
      wastageReason: req.body?.wastageReason ? String(req.body.wastageReason) : '',
      actualInputs: Array.isArray(req.body?.actualInputs) ? req.body.actualInputs : [],
      labourCost: Number(req.body?.labourCost || 0),
      energyCost: Number(req.body?.energyCost || 0),
    });
    res.status(201).json({ run, state: db.getState() });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Production run failed' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FactoryFlow server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
