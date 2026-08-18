import fs from 'fs';
let code = fs.readFileSync('src/components/Sidebar.tsx', 'utf-8');

// Inject the Pair Mobile Scanner button at the bottom of the sidebar
const sidebarRegex = /<\/nav>\s*<\/div>\s*<\/aside>/m;
const replacement = `</nav>
      </div>
      <div className="px-6 py-4 border-t border-slate-200">
        <button 
          onClick={() => {
            const ws = new WebSocket('ws://' + window.location.host);
            ws.onopen = () => {
              ws.send(JSON.stringify({ type: 'INIT_DESKTOP' }));
            };
            ws.onmessage = (msg) => {
              const data = JSON.parse(msg.data);
              if (data.type === 'SESSION_CREATED') {
                alert('Pairing Code: ' + data.code + '\\nScan on mobile to pair.');
              }
            };
          }}
          className="w-full py-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-sm flex items-center justify-center gap-2"
        >
          <span>Connect Mobile Scanner</span>
        </button>
      </div>
    </aside>`;

code = code.replace(sidebarRegex, replacement);
fs.writeFileSync('src/components/Sidebar.tsx', code);
