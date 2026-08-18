const fs = require('fs');
let code = fs.readFileSync('src/mobile/MobileBoxManagement.tsx', 'utf-8');

code = code.replace("import React from 'react';", "import React, { useState } from 'react';\nimport { MobileScanner } from './MobileScanner';");

code = code.replace(
  "const { boxes, machines, removeMachineFromBox, addToast } = useWarehouse();",
  "const { boxes, machines, removeMachineFromBox, addToast } = useWarehouse();\n  const [isScannerOpen, setIsScannerOpen] = useState(false);"
);

code = code.replace(
  `        <button 
          onClick={() => {
            addToast('Scanner active', 'Ready to add machine', 'info');
            navigateTo('scan');
          }}`,
  `        <button 
          onClick={() => {
            setIsScannerOpen(true);
          }}`
);

code = code.replace(
  `    <div className="p-4 space-y-4">`,
  `    <>
      {isScannerOpen && <MobileScanner onClose={() => setIsScannerOpen(false)} navigateTo={navigateTo} />}
      <div className="p-4 space-y-4">`
);

code = code.replace(
  `    </div>
  );
};`,
  `    </div>
    </>
  );
};`
);

fs.writeFileSync('src/mobile/MobileBoxManagement.tsx', code);
