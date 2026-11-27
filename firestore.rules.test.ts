import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const rulesText = fs.readFileSync(rulesPath, 'utf8');

test('Firestore security rules enforce the Eight Pillars, RBAC, Customer Isolation, and Demo Workspace Isolation', () => {
  // Pillar 1 & Global Safety Net
  assert.match(rulesText, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);

  // Pillar 2 & 3: Path ID poisoning guard & Validation blueprints
  assert.match(rulesText, /function isValidId\(id\)/);
  assert.match(rulesText, /function isValidProduct\(data\)/);
  assert.match(rulesText, /function isValidSalesOrder\(data\)/);
  assert.match(rulesText, /function isValidInvoice\(data\)/);
  assert.match(rulesText, /function isValidEmployeeRecord\(data\)/);
  assert.match(rulesText, /function isValidCustomerAccount\(data\)/);
  assert.match(rulesText, /function isValidProductionRequirement\(data\)/);
  assert.match(rulesText, /function isValidNotification\(data\)/);

  // Pillar 4 & 5: Role isolation, anti-self-escalation, and verified email enforcement
  assert.match(rulesText, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesText, /request\.auth\.token\.email == '25ad120@drngpit\.ac\.in'/);
  assert.match(rulesText, /\(!isBootstrappedOwner\(\) && incoming\(\)\.role == 'auditor'\)/);
  assert.match(rulesText, /incoming\(\)\.uid != request\.auth\.uid \|\| incoming\(\)\.role == existing\(\)\.role/);

  // Pillar 6: PII isolation in private subcollection and recipient-scoped notifications
  assert.match(rulesText, /match \/private\/\{docId\}/);
  assert.match(rulesText, /match \/customer_accounts\/\{uid\}/);
  assert.match(rulesText, /match \/notifications\/\{notifId\}[\s\S]*existing\(\)\.recipientUid == request\.auth\.uid/);
  assert.match(rulesText, /match \/routing_directory\/\{docId\}/);

  // Workspace isolation between factoryflow_main and factoryflow_demo
  assert.match(rulesText, /data\.workspaceId in \['factoryflow_main', 'factoryflow_demo'\]/);
  assert.match(rulesText, /data\.workspaceId == 'factoryflow_demo'/);

  // Pillar 7: Atomicity / referential integrity & server timestamps
  assert.match(rulesText, /existsAfter\(/);
  assert.match(rulesText, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesText, /incoming\(\)\.updatedAt == request\.time/);

  // Pillar 8: Immutable stock ledger & terminal state locking
  assert.match(rulesText, /match \/stock_ledger\/\{entryId\}[\s\S]*allow update: if false;/);
  assert.match(rulesText, /!\(existing\(\)\.status in \['dispatched', 'rejected'\]\)/);
});
