import fs from 'fs';
let code = fs.readFileSync('src/mobile/MobileApp.tsx', 'utf-8');

// Replace mobile nav menu with exact mobile menu requested:
// Home, Scan, Boxes, Activity
const regex = /<div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex items-center justify-around h-\[64px\] z-50">[\s\S]*?<\/div>/m;
const replacement = `<div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex items-center justify-around h-[64px] z-50">
        <NavButton 
          icon={<Home className="w-[22px] h-[22px]" />} 
          label="Home" 
          isActive={currentView === 'home'} 
          onClick={() => navigateTo('home')} 
        />
        <NavButton 
          icon={<ScanIcon className="w-[22px] h-[22px]" />} 
          label="Scan" 
          isActive={currentView === 'scan' || currentView === 'machine-detail'} 
          onClick={() => navigateTo('scan')} 
        />
        <NavButton 
          icon={<Box className="w-[22px] h-[22px]" />} 
          label="Boxes" 
          isActive={currentView === 'boxes' || currentView === 'box-management'} 
          onClick={() => navigateTo('boxes')} 
        />
        <NavButton 
          icon={<Activity className="w-[22px] h-[22px]" />} 
          label="Activity" 
          isActive={currentView === 'activity'} 
          onClick={() => navigateTo('activity')} 
        />
      </div>`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/mobile/MobileApp.tsx', code);
