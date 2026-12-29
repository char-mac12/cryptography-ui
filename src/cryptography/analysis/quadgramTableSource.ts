// The quadgram table, bundled into the app. Worker builds swap this module
// for quadgramTableSource.worker.ts (see vite.config.ts), so each worker
// loads the table as one shared, cached file instead of bundling a copy.
import table from "./quadgramTable.txt?raw";

export default table;
