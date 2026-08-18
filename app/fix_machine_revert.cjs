const fs = require('fs');
let code = fs.readFileSync('src/components/PrintLabelModal.tsx', 'utf-8');

const machineNewTmplStart = `<div className="w-full h-full flex flex-col p-8 bg-white box-border border-0">`;
const machineOldTmplStart = `<div className="w-full h-full flex flex-col border border-slate-300 p-4 bg-white box-border">`;

code = code.replace(machineNewTmplStart, machineOldTmplStart);

fs.writeFileSync('src/components/PrintLabelModal.tsx', code);
