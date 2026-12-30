'use strict';
// Run the exact assertion expressions from the collection against a local server.
const vm=require('node:vm'),assert=require('node:assert/strict');
const collection=require('../Atelje.postman_collection.json');
(async()=>{
  for(const item of collection.item){
    const url=item.request.url.replace('{{baseUrl}}','http://127.0.0.1:8765');
    const response=await fetch(url,{method:item.request.method}),text=await response.text();
    const pm={test:(label,fn)=>{fn();console.log('PASS',label)},response:{code:response.status,
      headers:{get:k=>response.headers.get(k)},text:()=>text},expect:value=>({to:{eql:wanted=>assert.deepEqual(value,wanted),include:part=>assert(value.includes(part))}})};
    vm.runInNewContext(item.event[0].script.exec.join('\n'),{pm});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
