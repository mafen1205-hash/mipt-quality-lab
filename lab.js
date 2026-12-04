'use strict';
const builds={
  a:function percent(passed,total){
    if(total == 0) return null;
    var raw = passed / total * 100;
    return Math.round(raw * 10) / 10;
  },
  b:function percent(passed,total){
    if(total === 0) return null;
    const raw = passed / total * 100;
    return Math.ceil(raw);
  },
  c:function percent(passed,total){
    if(total === 0) return null;
    const percent = passed / total * 100;
    const digits = 10;
    return Math.round(percent * digits) / digits;
  }
};
function selected(){return builds[$('branch').value];}
function sourceLines(){
  return selected().toString().split('\n').map((line,i)=>i===0?line:line.replace(/^ {2}/,''));
}
function renderSource(){text('source',sourceLines().map((x,i)=>String(i+1).padStart(2,' ')+'  '+x).join('\n'));}
function staticCheck(){
  const out=[];
  for(const [i,x] of sourceLines().entries()){
    if(/\bvar\b/.test(x))out.push('строка '+(i+1)+' · S1: var');
    if(/(^|[^=!])(?:==|!=)(?!=)/.test(x))out.push('строка '+(i+1)+' · S2: нестрогое сравнение');
    if(x.length>72)out.push('строка '+(i+1)+' · S3: '+x.length+' символов');
  }
  return out;
}
const cases=[
  ['T01 · нет проверок',0,0,null],
  ['T02 · ни одной успешной',0,9,0],
  ['T03 · все успешны',9,9,100],
  ['T04 · доля требует округления',1,3,33.3]
];
function asResult([title,passed,total,expect]){
  const got=selected()(passed,total);
  return {pass:Object.is(got,expect),detail:title+' · '+passed+'/'+total+' · ожидалось '+String(expect)+' · получено '+String(got)};
}
function runCases(){return cases.map(asResult);}
function listCases(c){return c.map(t=>(t.pass?'ПРОШЁЛ · ':'НЕ ПРОШЁЛ · ')+t.detail).join('\n');}
function branch(){return 'Версия '+$('branch').value.toUpperCase();}
function show(message){const m=branch()+'\n'+message;text('result',m);note(m);}
$('branch').addEventListener('change',()=>{renderSource();text('result','Выбрана '+branch().toLowerCase()+'. Запустите одну из проверок.');});
$('static').addEventListener('click',()=>{const s=staticCheck();show('Статический анализ · замечаний: '+s.length+'\n'+s.join('\n')+'\nФункция не выполнялась.');});
$('test').addEventListener('click',()=>show('Автотесты штатного набора\n'+listCases(runCases())));
$('ci').addEventListener('click',()=>{
  const s=staticCheck();
  if(s.length){show('CI\n1. Статический анализ: НЕ ПРОШЁЛ\n'+s.join('\n')+'\n2. Автотесты: ПРОПУЩЕНЫ\nИтог: изменение не прошло проверку.'); return;}
  const tests=runCases();
  show('CI\n1. Статический анализ: ПРОШЁЛ\n2. Автотесты: '+(tests.every(t=>t.pass)?'ПРОШЛИ':'НЕ ПРОШЛИ')+'\n'+listCases(tests)+'\nИтог: изменение '+(tests.every(t=>t.pass)?'прошло':'не прошло')+' проверку.');
});
$('own').addEventListener('click',()=>{
  const p=$('passed').valueAsNumber,t=$('total').valueAsNumber,inp=$('expected').value.trim(),v=inp.replace(',','.');
  if(!Number.isInteger(p)||!Number.isInteger(t)||p<0||t<p||t>10000||!(v==='null'||/^(?:\d+|\d+\.\d+)$/.test(v)&&Number(v)<=100)){text('result','Нужны целые 0 ≤ успешных ≤ всего ≤ 10000 и ожидание null или число от 0 до 100.');return;}
  const c=asResult(['Свой тест',p,t,v==='null'?null:Number(v)]);
  show((c.pass?'ПРОШЁЛ · ':'НЕ ПРОШЁЛ · ')+c.detail);
});
renderSource();
