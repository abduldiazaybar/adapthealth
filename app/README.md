# AdaptHealth Warehouse Operations

The application uses the configured Appwrite Cloud project for account sessions, private versioned warehouse-state persistence, and realtime synchronization. `localStorage`, `BroadcastChannel`, and the development pairing relay remain offline/development fallbacks. Outbound email, camera AI, and Zebra hardware still require their production adapters.

```bash
npm install
npm run dev
```

The checked-in public Appwrite defaults target the existing New York project and storage bucket. They can be overridden with the `VITE_APPWRITE_*` values in `.env.example`; never put an Appwrite API key in a `VITE_` variable. Add each deployed hostname as a Web platform in the Appwrite console.

Open `http://localhost:3000`. Run `npm run lint` and `npm run build` for verification.

Production adapter variables and service dependencies are documented in `.env.example`; implementation/test status for every specification item is in `../FEATURE_MATRIX.md`.
