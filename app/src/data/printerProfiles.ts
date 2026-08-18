import { PrinterProfile } from '../types';

export const PRINTER_PROFILES: PrinterProfile[] = [
  {
    id: "ups-zp450-windows",
    displayName: "UPS Zebra ZP450",
    printMode: "WINDOWS_PRINT",
    defaultLabelWidth: "4in",
    defaultLabelHeight: "6in",
    dpi: 203,
    orientation: "portrait"
  },
  {
    id: "zebra-zp500-windows",
    displayName: "Zebra ZP500 / ZP505",
    printMode: "WINDOWS_PRINT",
    defaultLabelWidth: "4in",
    defaultLabelHeight: "6in",
    dpi: 203,
    orientation: "portrait"
  },
  {
    id: "zebra-gx420d-windows",
    displayName: "Zebra GX420d",
    printMode: "WINDOWS_PRINT",
    defaultLabelWidth: "4in",
    defaultLabelHeight: "4in",
    dpi: 203,
    orientation: "portrait"
  },
  {
    id: "zebra-lp2844-windows",
    displayName: "Zebra LP2844",
    printMode: "WINDOWS_PRINT",
    defaultLabelWidth: "4in",
    defaultLabelHeight: "6in",
    dpi: 203,
    orientation: "portrait"
  },
  {
    id: "ups-thermal-2442",
    displayName: "UPS Thermal 2442",
    printMode: "WINDOWS_PRINT",
    defaultLabelWidth: "4in",
    defaultLabelHeight: "6in",
    dpi: 203,
    orientation: "portrait"
  },
  {
    id: "ups-thermal-2543",
    displayName: "UPS Thermal 2543",
    printMode: "WINDOWS_PRINT",
    defaultLabelWidth: "4in",
    defaultLabelHeight: "6in",
    dpi: 203,
    orientation: "portrait"
  },
  {
    id: "ups-thermal-2844",
    displayName: "UPS Thermal 2844",
    printMode: "WINDOWS_PRINT",
    defaultLabelWidth: "4in",
    defaultLabelHeight: "6in",
    dpi: 203,
    orientation: "portrait"
  },
  {
    id: "generic-4x6-windows",
    displayName: "Generic 4x6 Thermal",
    printMode: "WINDOWS_PRINT",
    defaultLabelWidth: "4in",
    defaultLabelHeight: "6in",
    dpi: 203,
    orientation: "portrait"
  }
];

export const DEFAULT_PRINT_PREFERENCES = {
  printerProfile: "ups-zp450-windows",
  printMode: "WINDOWS_PRINT" as const,
  width: "4in",
  height: "6in",
  orientation: "portrait" as const,
  scale: 1
};
