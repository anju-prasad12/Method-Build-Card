(function(){
  var KEY='method-build-card-v1';
  var example={
    task:'Weekly consumables summary for the electrician workshop',freq:'Weekly',
    input:'Stock sheet (wire rolls, insulation tape, lugs, fuses) and issue slips for the week',
    inputFrom:'Workshop register, made-up practice copy',
    output:'One-page table: item, opening count, used, balance, status',
    good:'Every balance matches the stock sheet. Low items are marked.',
    steps:'Add up issue slips, subtract from opening count, type the table',
    time:'About 35 minutes',checkNow:'Recount 3 items by hand',
    special:'Damaged items are listed separately',
    decisions:'The instructor decides what to reorder',
    s1:true,s2:true,s3:true,s4:true,s5:true,
    i1:true,i2:true,i3:true,i4:true,i5:true,
    r1a:'Approved item list',r1b:'Workshop instructor',r1c:'v1',
    r2a:'Minimum stock levels',r2b:'Workshop instructor',r2c:'Term 1',
    r3a:'Last approved summary (sample)',r3b:'Workshop instructor',r3c:'Week 6',
    cMistake:'A low item not marked, or a wrong “Reorder” mark',
    cBefore:'The summary goes to the instructor',cWho:'Imran',
    cWhat:'Every “Reorder” line against the stock sheet',
    test:'Testing',testResult:'2 of 3 test weeks done. Will compare with 35 minutes after week 3.',
    ver:'v1',date:'Week 7',owner:'Imran',changed:'First version'
  };
  var fields=[].slice.call(document.querySelectorAll('[data-k]'));
  var mode='blank', mine={};
  try{mine=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){mine={};}

  function fill(data,readonly){
    fields.forEach(function(el){
      var k=el.dataset.k, v=data[k];
      if(el.type==='checkbox'){el.checked=!!v;el.disabled=readonly;}
      else if(el.type==='radio'){el.checked=(v===el.value);el.disabled=readonly;}
      else{el.value=v||'';el.readOnly=readonly;}
    });
    tally();
  }
  function collect(){
    var d={};
    fields.forEach(function(el){
      var k=el.dataset.k;
      if(el.type==='checkbox')d[k]=el.checked;
      else if(el.type==='radio'){if(el.checked)d[k]=el.value;}
      else d[k]=el.value;
    });
    return d;
  }
  var savedEl=document.getElementById('saved'), t;
  function save(){
    if(mode!=='blank')return;
    mine=collect();
    try{localStorage.setItem(KEY,JSON.stringify(mine));savedEl.textContent='Saved on this device';}
    catch(e){savedEl.textContent='';}
    clearTimeout(t);t=setTimeout(function(){savedEl.textContent='';},2000);
  }
  fields.forEach(function(el){el.addEventListener(el.type==='text'||el.tagName==='TEXTAREA'?'input':'change',function(){tally();save();});});

  var safeBoxes=['s1','s2','s3','s4','s5'].map(function(k){return document.querySelector('[data-k="'+k+'"]');});
  var tallyEl=document.getElementById('safeTally');
  function tally(){
    var n=safeBoxes.filter(function(b){return b.checked;}).length;
    if(n===5){tallyEl.textContent='All 5 ticked. This task is suitable to build a method.';tallyEl.className='tally ok';}
    else{tallyEl.textContent=n+' of 5 ticked';tallyEl.className='tally';}
  }

  var modeBtns=[].slice.call(document.querySelectorAll('[data-mode]'));
  var note=document.getElementById('exampleNote');
  function setMode(m){
    if(mode==='blank'&&m!=='blank')mine=collect();
    mode=m;
    modeBtns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.mode===m);});
    note.hidden=(m!=='example');
    document.getElementById('clearBtn').hidden=(m!=='blank');
    fill(m==='example'?example:mine,m==='example');
  }
  modeBtns.forEach(function(b){b.addEventListener('click',function(){setMode(b.dataset.mode);});});

  [].slice.call(document.querySelectorAll('.copy')).forEach(function(btn){
    btn.addEventListener('click',function(){
      var text=btn.previousElementSibling.textContent;
      function done(){btn.textContent='Copied';setTimeout(function(){btn.textContent='Copy';},1500);}
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done,function(){fallback(text);done();});}
      else{fallback(text);done();}
    });
  });
  function fallback(text){
    var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
    document.body.appendChild(ta);ta.select();try{document.execCommand('copy');}catch(e){}document.body.removeChild(ta);
  }

  document.getElementById('printBtn').addEventListener('click',function(){window.print();});
  document.getElementById('clearBtn').addEventListener('click',function(){
    if(!confirm('Clear everything on your card?'))return;
    mine={};try{localStorage.removeItem(KEY);}catch(e){}
    fill(mine,false);
  });

  setMode('blank');

  /* ---- slide deck: cover + Back / Next paging ---- */
  var $=function(s){return document.querySelector(s);};
  var $$=function(s){return [].slice.call(document.querySelectorAll(s));};
  var cover=$('#cover'),deck=$('#deck'),deckFoot=$('#deckFoot');
  var pages=$$('#deck > .page');
  var backBtn=$('#backBtn'),nextBtn=$('#nextBtn'),deckCount=$('#deckCount'),deckFill=$('#deckFill');
  var coverHint=$('#coverHint');
  if(coverHint)coverHint.textContent=pages.length+' slides · your answers save on this device as you go';
  var cur=0;

  function showPage(i){
    cur=Math.max(0,Math.min(pages.length-1,i));
    pages.forEach(function(p,idx){p.hidden=idx!==cur;});
    backBtn.disabled=cur===0;
    var last=cur===pages.length-1;
    nextBtn.hidden=last;
    deckCount.textContent=(cur+1)+' / '+pages.length;
    deckFill.style.width=((cur+1)/pages.length*100)+'%';
    window.scrollTo(0,0);
  }

  function openDeck(i){
    cover.hidden=true;deck.hidden=false;deckFoot.hidden=false;
    showPage(i);
  }

  $('#startBtn').addEventListener('click',function(){openDeck(0);});
  backBtn.addEventListener('click',function(){showPage(cur-1);});
  nextBtn.addEventListener('click',function(){showPage(cur+1);});
  $$('[data-goto]').forEach(function(b){
    b.addEventListener('click',function(){openDeck(parseInt(b.dataset.goto,10));});
  });
  var restartBtn=$('#restartBtn');
  if(restartBtn)restartBtn.addEventListener('click',function(){
    deck.hidden=true;deckFoot.hidden=true;cover.hidden=false;window.scrollTo(0,0);
  });
})();
