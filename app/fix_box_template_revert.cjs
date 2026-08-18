const fs = require('fs');
let code = fs.readFileSync('src/components/PrintLabelModal.tsx', 'utf-8');

const newBoxTmpl = `        <div className="w-full h-full flex flex-col p-8 bg-white box-border border-0" style={{ paddingBottom: '2in' }}>
          <div className="flex justify-between items-center border-b-[4px] border-black pb-4">
            <div>
              <h2 className="text-5xl font-black text-black tracking-tight leading-[0.95]">WAREHOUSE<br/>BOX</h2>
            </div>
            <div className="border-[4px] border-black p-3">
              <BoxIcon className="w-12 h-12 text-black stroke-[3]" />
            </div>
          </div>
          
          <div className="flex-1 flex flex-col justify-center items-center pt-8">
            <QRCodeSVG value={box.id} size={300} level="H" />
            <div className="text-3xl font-black font-mono mt-6 tracking-widest">{box.id}</div>
          </div>
        </div>`;

const oldBoxTmpl = `        <div className="w-full h-full flex flex-col border border-slate-300 p-6 bg-white box-border" style={{ marginBottom: '1in' }}>
          <div className="flex justify-between items-center border-b-2 border-black pb-4">
            <div>
              <h2 className="text-3xl font-black text-black tracking-widest leading-none">WAREHOUSE BOX</h2>
            </div>
            <div className="border-[3px] border-black p-2">
              <BoxIcon className="w-10 h-10 text-black stroke-[2.5]" />
            </div>
          </div>
          
          <div className="flex-1 flex flex-col justify-center items-center py-6">
            <QRCodeSVG value={box.id} size={200} level="H" />
            <div className="text-xl font-bold font-mono mt-4 tracking-widest">{box.id}</div>
          </div>
        </div>`;

code = code.replace(newBoxTmpl, oldBoxTmpl);
fs.writeFileSync('src/components/PrintLabelModal.tsx', code);
