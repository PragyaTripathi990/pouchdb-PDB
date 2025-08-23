const PouchDB = require('pouchdb');
PouchDB.plugin(require('pouchdb-adapter-http'));

const local = new PouchDB('localdb');
const remote = new PouchDB('http://admin:password@localhost:5984/remotedb');

(async () => {
  try {
    // Clean up old runs
    await local.destroy().catch(() => {});
    await remote.destroy().catch(() => {});
    const db = new PouchDB('localdb');
    const rdb = new PouchDB('http://admin:password@localhost:5984/remotedb');

    // Create a bunch of big docs
    const docs = [];
    for (let i = 0; i < 2000; i++) {
      docs.push({
        _id: 'doc_' + i,
        _attachments: {
          'big.txt': {
            content_type: 'text/plain',
            data: new Array(20000).fill('x').join('')
          }
        }
      });
    }

    console.log('Adding docs to local…');
    await db.bulkDocs(docs);

    console.log('Starting replication…');
    await db.replicate.to(rdb, { batch_size: 1000 }); // same setting that used to fail
    console.log('✅ Replication completed without RangeError');

    const count = await rdb.allDocs();
    console.log(`Remote docs stored: ${count.total_rows}`);
  } catch (err) {
    console.error('❌ Test failed:', err);
  }
})();
