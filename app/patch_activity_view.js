import fs from 'fs';
let code = fs.readFileSync('src/views/ActivityView.tsx', 'utf-8');

const regex = /<div className="relative w-80">/m;

const replacement = `<button
          onClick={async () => {
            fetch('/api/trigger-digest', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                records: [{
                  worker: 'Manual Trigger', sn: 'N/A', model: 'N/A',
                  dn: 'N/A', hours: '0', completion: 'Triggered', exceptions: 'None',
                  notes: 'Testing manual digest trigger', warrantyRouting: 'No'
                }]
              })
            }).then(r => r.json()).then(console.log).catch(console.error);
            alert('Daily digest manually triggered');
          }}
          className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-sm text-xs mr-4"
        >
          Send Daily Digest
        </button>
        <div className="relative w-80">`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/views/ActivityView.tsx', code);
