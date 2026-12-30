// Run only against a trusted copy of the course project.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const root = path.resolve(process.argv[2] || '../../Introduction-to-Databases-Project');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const script = file => read(file).match(/<script>([\s\S]+?)<\/script>/)[1];
let passed = 0;
async function check(id, title, action) {
  await action();
  console.log('PASS', id, title);
  passed++;
}

// Supply deterministic select controls and a network stub. No live requests.
function page(file) {
  const requests = [], fields = {}, badge = {};
  for (const id of ['brendSelect','modelSelect','brendHidden','modelHidden']) {
    if (!read(file).includes('id="' + id + '"')) continue;
    fields[id] = {
      value: '', addEventListener(event, callback) { this[event] = callback },
      replaceChildren(option) { this.value = option.value; this.innerHTML = option.label }
    };
  }
  const context = {
    document: { getElementById: id => fields[id], querySelector: () => badge },
    Option: function(label, value) { Object.assign(this, {label, value}) },
    fetch: (url, options) => new Promise(resolve => requests.push({url, options, resolve})),
    alert() {}, location: { reload() {} }, console
  };
  vm.runInNewContext(script(file), context, {filename:file,timeout:1000});
  return {requests, fields, context, badge, select(brand) {
    fields.brendSelect.value = brand;
    return fields.brendSelect.change();
  }};
}

async function main() {
  for (const [i,file] of ['index.php','katalog.php'].entries()) {
    await check('W0'+(i*2+1), file+' ignores stale model responses', async()=>{
      const p=page(file);
      const old=p.select('Toyota'), current=p.select('Nissan');
      assert.equal(p.requests[1].url,'ucitaj_modele.php?brend=Nissan');
      p.requests[1].resolve({ok:true,text:async()=>'<option>370Z</option>'});
      await current;
      p.requests[0].resolve({ok:true,text:async()=>'<option>GT86</option>'});
      await old;
      assert.equal(p.fields.modelSelect.innerHTML,'<option>370Z</option>');
    });
    await check('W0'+(i*2+2),file+' resets after failure or cleared brand',async()=>{
      const p=page(file), wait=p.select('Toyota');
      p.requests[0].resolve({ok:false}); await wait;
      assert.match(p.fields.modelSelect.innerHTML,/ponovo/);
      await p.select('');
      assert.match(p.fields.modelSelect.innerHTML,/Prvo izaberi/);
      assert.equal(p.requests.length,1);
    });
  }
  await check('W05','catalog clears the hidden previous model', async()=>{
    const p=page('katalog.php');
    p.fields.modelSelect.value='370Z';p.fields.modelSelect.change();
    assert.equal(p.fields.modelHidden.value,'370Z');
    await p.select('');
    assert.equal(p.fields.modelHidden.value,'');
  });
  await check('W06','adding a part preserves reserved characters and updates badge',async()=>{
    const p=page('katalog.php');
    p.context.dodajUKorpu(17,'K&N filter',120);
    const r=p.requests[0];
    assert.equal(r.url,'Handlekorpa.php');
    assert.equal(r.options.method,'POST');
    assert.deepEqual(Object.fromEntries(new URLSearchParams(r.options.body)),
      {akcija:'dodaj',id:'17',naziv:'K&N filter',cena:'120'});
    r.resolve({json:async()=>({success:true,broj_proizvoda:1})});
    await new Promise(setImmediate);assert.equal(p.badge.textContent,1);
  });
  await check('W07','cart uses exact filename, delta and removal action',()=>{
    const p=page('korpa.php');
    p.context.promeniKolicinu(17,-1);p.context.obrisiIzKorpe(17);
    assert.deepEqual(p.requests.map(r=>r.url),['Handlekorpa.php','Handlekorpa.php']);
    assert.deepEqual(p.requests.map(r=>r.options.body),['akcija=kolicina&id=17&kolicina=-1','akcija=obriši&id=17']);
    assert.match(read('Handlekorpa.php'),/== 'obriši'/);
  });
  await check('W08','catalog source retains an inclusive zero limit',()=>{
    const source=read('katalog.php');
    assert.match(source,/\$cena\s*!==\s*null/);
    assert.match(source,/p\.cena <= \$cena/);
  });
  // Only parse fixture rows. Do not execute the MySQL setup script.
  const sql=read('SQLkodSaInsertom.sql');
  const rows=[...sql.matchAll(/^\('([^']+)','([^']+)',(\d+),'([^']+)','([^']+)',(\d+)\)/gm)];
  const db=new DatabaseSync(':memory:');
  db.exec('CREATE TABLE seed (brand TEXT, model TEXT, year INT, part TEXT, category TEXT, price INT)');
  const insert=db.prepare('INSERT INTO seed VALUES (?,?,?,?,?,?)');
  for (const row of rows) insert.run(...row.slice(1));
  db.exec('CREATE VIEW products AS SELECT DISTINCT rtrim(part) AS part,category,price FROM seed');
  await check('W09','trimmed sample data counts and positive prices',()=>{
    assert.equal(rows.length,140);
    const counts=db.prepare('SELECT count(*) n,count(DISTINCT category) cats,min(price) lo FROM products').get();
    assert.equal(counts.n,95);assert.equal(counts.cats,10);assert(counts.lo>0);
    assert.equal(db.prepare('SELECT count(*) n FROM (SELECT DISTINCT brand, model FROM seed)').get().n,33);
  });
  console.log(passed+'/9 baseline checks passed');
  // Compare the two join variants explicitly. Refuse to assume a changed query still matches.
  const clause=sql.match(/join proizvod on ([^;]+)/i)[1].trim().replace(/\s+/g,' ');
  const original='automobil.proizvod = proizvod.naziv';
  const candidate=original+' AND automobil.cena = proizvod.cena AND automobil.kategorija_proizvoda = proizvod.kategorija_proizvoda';
  const variants = new Map([[original, 'rtrim(s.part)=p.part'], [candidate, 'rtrim(s.part)=p.part AND s.price=p.price AND s.category=p.category']]);
  if(!variants.has(clause))throw Error('Review changed SQL join before using this model.');
  for (const [label,join] of [['source',variants.get(clause)],['candidate',variants.get(candidate)]]) {
    const mismatches=db.prepare('SELECT DISTINCT s.brand,s.model,s.part,s.price expected,p.price actual,s.category source_category,p.category linked_category FROM seed s JOIN products p ON '+join+' WHERE s.price<>p.price OR s.category<>p.category ORDER BY s.brand').all();
    console.log('DB01',label,'mismatches:',mismatches.length);
    for(const row of mismatches)console.log(JSON.stringify(row));
    if(label==='candidate')assert.equal(mismatches.length,0);
    if(label==='source'&&mismatches.length) {
      console.log('DB01 FAIL | mismatch in the modeled source join');
      if(process.argv.includes('--strict'))process.exitCode=1;
    }
  }
  db.close();
}
main().catch(error=>{console.error(error);process.exitCode=1});
