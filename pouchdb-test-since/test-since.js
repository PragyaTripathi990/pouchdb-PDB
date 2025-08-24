const PouchDB = require('pouchdb');

// Remote CouchDB (with correct credentials)
const remoteDb = new PouchDB('http://admin:mypassword@127.0.0.1:5984/testdb');

// Local PouchDB
const localDb = new PouchDB('localdb');

async function runTest() {
  // 1. Show remote update_seq
  const info = await remoteDb.info();
  console.log("Remote update_seq:", info.update_seq);

  // 2. Use a fake/high since value
  const fakeSince = "999999999-g1AAAAC";

  console.log("Starting replication with since =", fakeSince);

  await remoteDb.replicate.to(localDb, {
    live: false,
    retry: false,
    since: fakeSince,
    checkpoint: false
  });

  // 3. Check what documents came down
  const result = await localDb.allDocs({ include_docs: true });
  console.log("Docs in local after replication:", result.rows.length);

  result.rows.forEach(r => console.log(r.doc));
}

runTest().catch(err => console.error(err));
