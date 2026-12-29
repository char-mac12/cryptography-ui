// Worker builds use this in place of quadgramTableSource.ts (see
// vite.config.ts): the table is fetched as a separate file, which the
// service worker precaches, rather than bundled into every worker. Workers
// may load synchronously, which keeps quadgrams.ts's API synchronous.
import url from "./quadgramTable.txt?url";

const request = new XMLHttpRequest();
request.open("GET", url, false);
request.send();
if (request.status !== 200 && request.status !== 0) throw new Error(`Couldn't load the quadgram table (${request.status})`);

export default request.responseText;
