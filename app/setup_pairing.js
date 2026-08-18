import fs from 'fs';

// Add the Pair with Computer modal inside MobileScanHub.tsx
const mobileScanHubPath = 'src/mobile/MobileScanHub.tsx';
if (fs.existsSync(mobileScanHubPath)) {
  let code = fs.readFileSync(mobileScanHubPath, 'utf-8');
  
  const pairingUI = `
  const [showPairing, setShowPairing] = useState(false);
  const [pairingCode, setPairingCode] = useState('');
  
  const handlePair = async () => {
    const ws = new WebSocket('ws://' + window.location.host);
    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'PAIR_PHONE', code: pairingCode }));
    };
    ws.onmessage = (msg) => {
      const data = JSON.parse(msg.data);
      if (data.type === 'PAIRED_SUCCESS') {
        alert('Paired successfully!');
        setShowPairing(false);
      }
    };
  };

  return (
    <div className="p-4 space-y-4">
      {showPairing ? (
        <div className="bg-white p-4 border border-slate-200 rounded-sm space-y-3">
          <h2 className="font-bold text-slate-900">Pair with Computer</h2>
          <input type="text" value={pairingCode} onChange={e => setPairingCode(e.target.value)} className="border p-2 w-full text-center tracking-widest text-lg font-mono" placeholder="123456" />
          <button onClick={handlePair} className="w-full bg-blue-700 text-white font-bold py-3 rounded-sm">Confirm Pairing</button>
          <button onClick={() => setShowPairing(false)} className="w-full text-slate-500 py-2">Cancel</button>
        </div>
      ) : (
        <button onClick={() => setShowPairing(true)} className="w-full border border-blue-700 text-blue-700 font-bold py-3 rounded-sm">Pair with Computer</button>
      )}
  `;
  
  // Replace the first return ( with the pairing UI roughly (doing a safe replace)
  code = code.replace(/return \(\s*<div className="flex flex-col gap-4 p-4">/m, pairingUI.replace('return (', 'return (\n<div className="flex flex-col gap-4 p-4">'));
  fs.writeFileSync(mobileScanHubPath, code);
}
