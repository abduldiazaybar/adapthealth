import fs from 'fs';
let code = fs.readFileSync('src/context/WarehouseContext.tsx', 'utf-8');

// Add udiConfirmation state
code = code.replace(
  "export interface UnknownModelModalState {",
  `export interface UDIConfirmationState {
  isOpen: boolean;
  model: string;
  category: string;
  manufacturer: string;
  sn: string;
  lot?: string;
  di: string;
  source: string;
}

export interface UnknownModelModalState {`
);

// Add to context type
code = code.replace(
  "  unknownModelModal: UnknownModelModalState;",
  "  unknownModelModal: UnknownModelModalState;\n  udiConfirmation: UDIConfirmationState;"
);

// Add to context functions
code = code.replace(
  "  closeUnknownModelModal: () => void;",
  "  closeUnknownModelModal: () => void;\n  setUdiConfirmation: (state: UDIConfirmationState) => void;\n  confirmUdiMachine: () => void;"
);

// Add state to provider
code = code.replace(
  "  const [unknownModelModal, setUnknownModelModal] = useState<UnknownModelModalState>({ isOpen: false });",
  "  const [unknownModelModal, setUnknownModelModal] = useState<UnknownModelModalState>({ isOpen: false });\n  const [udiConfirmation, setUdiConfirmation] = useState<UDIConfirmationState>({ isOpen: false, model: '', category: '', manufacturer: '', sn: '', di: '', source: '' });"
);

// Add confirm function
code = code.replace(
  "  const closeUnknownModelModal = () => setUnknownModelModal({ isOpen: false });",
  `  const closeUnknownModelModal = () => setUnknownModelModal({ isOpen: false });
  const confirmUdiMachine = () => {
    createMachineIntake({
       sn: udiConfirmation.sn,
       gtin: udiConfirmation.di,
       lotNumber: udiConfirmation.lot,
       model: udiConfirmation.model,
       category: udiConfirmation.category,
       manufacturer: udiConfirmation.manufacturer
    });
    addToast('Confirmed', \`Created Intake for \${udiConfirmation.sn}\`, 'success');
    
    // Notify via backend
    fetch('/api/notify-processed', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ machine: { sn: udiConfirmation.sn, model: udiConfirmation.model, di: udiConfirmation.di } })
    }).catch(console.error);
    
    setUdiConfirmation(prev => ({ ...prev, isOpen: false }));
  };`
);

// Modify scanCode logic
const oldUdiLogic = `        // Create Intake
        createMachineIntake({
           sn: gs1.serialNumber,
           gtin: gs1.deviceIdentifier,
           ref: gs1.lotNumber,
           model: modelName,
           manufacturer: manufacturer
        });
        
        addToast('FDA UDI Verified', \`Identified \${modelName}. Created Intake.\`, 'success');
        return { success: true, message: \`Intake Created for SN \${gs1.serialNumber}\`, view: 'cleaning' as ViewMode };`;

const newUdiLogic = `        // Show Confirmation
        setUdiConfirmation({
           isOpen: true,
           model: modelName,
           category: 'APAP', // Fallback
           manufacturer: manufacturer,
           sn: gs1.serialNumber,
           lot: gs1.lotNumber,
           di: gs1.deviceIdentifier,
           source: 'FDA UDI'
        });
        return { success: true, message: \`Confirm model for \${gs1.serialNumber}\`, view: currentView };`;

code = code.replace(oldUdiLogic, newUdiLogic);

// Add to context value
code = code.replace(
  "        unknownModelModal,",
  "        unknownModelModal,\n        udiConfirmation,"
);
code = code.replace(
  "        closeUnknownModelModal,",
  "        closeUnknownModelModal,\n        setUdiConfirmation,\n        confirmUdiMachine,"
);

fs.writeFileSync('src/context/WarehouseContext.tsx', code);
