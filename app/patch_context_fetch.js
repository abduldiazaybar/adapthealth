import fs from 'fs';
let code = fs.readFileSync('src/context/WarehouseContext.tsx', 'utf-8');

// Replace synchronous initialization with async fetch logic
const stateRegex = /const \[machines, setMachines\] = useState<Machine\[\]>\(INITIAL_MACHINES\);[\s\S]*?const \[activities, setActivities\] = useState<WarehouseActivity\[\]>\(INITIAL_ACTIVITIES\);/m;

const replacement = `const [machines, setMachines] = useState<Machine[]>([]);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [courierTransfers, setCourierTransfers] = useState<CourierTransfer[]>([]);
  const [rmas, setRmas] = useState<RMA[]>(INITIAL_RMAS);
  const [patientReplacements, setPatientReplacements] = useState<PatientReplacement[]>(INITIAL_PATIENT_REPLACEMENTS);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>(INITIAL_SALES_ORDERS);
  const [activities, setActivities] = useState<WarehouseActivity[]>([]);

  // Fetch initial data
  useEffect(() => {
    Promise.all([
      fetch('/api/machines').then(r => r.json()),
      fetch('/api/boxes').then(r => r.json()),
      fetch('/api/activities').then(r => r.json())
    ]).then(([m, b, a]) => {
      setMachines(m);
      setBoxes(b);
      setActivities(a);
    }).catch(console.error);
  }, []);

  // WebSocket for Pairing & Sync
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(protocol + '//' + window.location.host);
    ws.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data);
        if (data.type === 'SCAN_RECEIVED') {
          scanCode(data.payload);
        }
      } catch (e) { console.error(e); }
    };
    return () => ws.close();
  }, []);`;

code = code.replace(stateRegex, replacement);

fs.writeFileSync('src/context/WarehouseContext.tsx', code);
