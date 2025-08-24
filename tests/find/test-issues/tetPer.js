'use strict';

const PouchDB = require('../../packages/node_modules/pouchdb');
require('pouchdb-find');

describe('issue: $gt behaves like $gte when sorted', function () {
  it('should return only docs > selector value when sorting', async function () {
    const db = new PouchDB('testdb');
    await db.createIndex({ index: { fields: ['age', 'name'] } });
    await db.bulkDocs([
      { name: 'Lisa', age: 31 },
      { name: 'John', age: 25 }
    ]);

    const { docs } = await db.find({
      selector: { age: { $gt: 25 } },
      sort: [{ age: 'desc' }, { name: 'desc' }]
    });

    docs.should.have.length(1);
    docs[0].name.should.equal('Lisa');
  });
});
