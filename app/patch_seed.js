import fs from 'fs';
let code = fs.readFileSync('server.ts', 'utf-8');

const seedCode = `
  const machineCount = db.prepare('SELECT COUNT(*) as count FROM machines').get().count;
  if (machineCount === 0) {
    db.exec(\`
      INSERT INTO machines (sn, model, hours, inventoryClass, condition, status, cleaningStatus) VALUES ('23251105870', 'AirSense 11 AutoSet', 412, 'Refurbished', 'Working', 'In Stock', 'Cleaned');
      INSERT INTO machines (sn, model, hours, inventoryClass, condition, status, cleaningStatus) VALUES ('23254790116', 'AirCurve 10 VAuto', 1284, 'Refurbished', 'Working', 'In Stock', 'Cleaned');
      INSERT INTO machines (sn, model, hours, inventoryClass, condition, status, cleaningStatus) VALUES ('23251105899', 'AirSense 11 AutoSet', 0, 'New', 'Working', 'In Stock', 'Cleaned');
    \`);
    db.exec(\`
      INSERT INTO boxes (id, location, status) VALUES ('BX-615582', 'Zone A', 'STAGED');
      INSERT INTO box_items (boxId, sn) VALUES ('BX-615582', '23251105870');
      INSERT INTO box_items (boxId, sn) VALUES ('BX-615582', '23254790116');
    \`);
  }
`;

code = code.replace(/app\.get\('\/api\/machines',/m, seedCode + "\n  app.get('/api/machines',");
fs.writeFileSync('server.ts', code);
