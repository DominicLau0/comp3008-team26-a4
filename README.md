comp3008-team16-a4

To run the interface follow these steps:

1. Ensure you run all the commands in a location that has access to package.json
2. Run: pnpm install

If pnpm is not recognised as a command run: 
  npm install -g pnpm@10.23.0
to install pnpm. Then proceed with step 2.

If pnpm install cannot load because running scripts is disabled on the system. For all pnpm commands use: pnpm.cmd instead of: pnpm

3. Run: pnpm run dev
4. Load http://localhost:3000 on your browser


NOTE: Requires NODE.js 20.9+. Two errors will appear if NODE.js is before version 21, the interface will still work even with those errors.
