import fs from 'fs';
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  "import { account } from './lib/appwrite';",
  ""
);

code = code.replace(
  `  const checkSession = async () => {
    try {
      const sessionUser = await account.get();
      setUser(sessionUser);
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };`,
  `  const checkSession = () => {
    if (localStorage.getItem('isAuthenticated') === 'true') {
      setUser({ id: 'admin', name: 'Admin User' });
    } else {
      setUser(null);
    }
    setLoading(false);
  };`
);

fs.writeFileSync('src/App.tsx', code);
