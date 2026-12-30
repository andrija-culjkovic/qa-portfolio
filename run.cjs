// Use a trusted, local copy of each repository. No downloads or installs.
const {spawnSync}=require('node:child_process');
const path=require('node:path');
const {existsSync}=require('node:fs');
const [atelier,shop]=process.argv.slice(2).map(p=>path.resolve(p));
const tasks=[
  ['atelje/tests/checks.cjs',atelier||path.join(__dirname,'../FirstWebExam')],
  ['shop/checks.cjs',shop||path.join(__dirname,'../Introduction-to-Databases-Project')]
];
for(const [file,root] of tasks){
  if(!existsSync(root)){
    console.error('Missing source directory:',root);
    process.exitCode=1;continue;
  }
  const result=spawnSync(process.execPath,[path.join(__dirname,file),root,'--strict'],{stdio:'inherit'});
  if(result.status!==0)process.exitCode=1;
}
