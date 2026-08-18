import fs from 'fs';
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  `  if (isMobile) {
    return (
      <WarehouseProvider>
        <MobileApp />
        <ToastContainer />
      </WarehouseProvider>
    );
  }`,
  `  if (isMobile) {
    return (
      <WarehouseProvider>
        <MobileApp />
        <UDIConfirmationModal />
        <UnknownModelModal />
        <ToastContainer />
      </WarehouseProvider>
    );
  }`
);

fs.writeFileSync('src/App.tsx', code);
