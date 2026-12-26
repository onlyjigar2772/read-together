/* ===== MY WORLD: a menu tab with five very gentle pages (school, home, family, friends, toys).
   Loaded before app.js, so only constants, functions and listeners are set up here at load time. ===== */
const worldPage=id=>WORLD_PAGES.find(p=>p.id===id)||WORLD_PAGES[0];

/* ---- The "My world" menu in the main tabs ---- */
let WORLD_MENU=false;
function worldTabHtml(t){
 const here=U.section==='world';
 return `<div class="dd"><button type="button" class="dd-tab${here?' active':''}" id="ddWorld" data-a="wmenu" aria-haspopup="true" aria-expanded="${WORLD_MENU}" aria-controls="ddWorldMenu"${here?' aria-current="page"':''}><span class="ti" aria-hidden="true">${t[2]}</span>${t[1]} <span aria-hidden="true">▾</span></button>`+
  `<div class="dd-menu" id="ddWorldMenu" role="menu" aria-labelledby="ddWorld"${WORLD_MENU?'':' hidden'}>${WORLD_PAGES.map(p=>`<button type="button" role="menuitem" class="${here&&U.world===p.id?'sel':''}" data-a="sec" data-s="world" data-sub="${p.id}"><span aria-hidden="true">${p.icon}</span> ${p.name}</button>`).join('')}</div></div>`;
}
/* Changes the menu in place, so focus is not lost to a redraw */
function worldMenuSet(open){
 WORLD_MENU=open;
 const m=$('#ddWorldMenu'),b=$('#ddWorld');
 if(m)m.hidden=!open;
 if(b)b.setAttribute('aria-expanded',String(open));
}
const worldMenuItems=()=>[...document.querySelectorAll('#ddWorldMenu [role="menuitem"]')];
function worldMenuFocus(i){
 const items=worldMenuItems();
 if(items.length)items[(i+items.length)%items.length].focus();
}
document.addEventListener('pointerdown',e=>{
 if(WORLD_MENU&&!(e.target&&e.target.closest&&e.target.closest('.dd')))worldMenuSet(false);
});
document.addEventListener('keydown',e=>{
 if(MODAL)return;
 const t=e.target,onTab=!!t&&t.id==='ddWorld',inMenu=!!(t&&t.closest&&t.closest('#ddWorldMenu'));
 if(e.key==='Escape'&&WORLD_MENU){worldMenuSet(false);const b=$('#ddWorld');if(b)b.focus();return;}
 if(e.key==='Tab'&&inMenu){worldMenuSet(false);return;}
 if(!onTab&&!inMenu)return;
 const items=worldMenuItems(),at=items.indexOf(t);
 let to=null;
 if(e.key==='ArrowDown'||(inMenu&&e.key==='ArrowRight'))to=onTab?0:at+1;
 else if(e.key==='ArrowUp'||(inMenu&&e.key==='ArrowLeft'))to=onTab?-1:at-1;
 else if(inMenu&&e.key==='Home')to=0;
 else if(inMenu&&e.key==='End')to=-1;
 else return;
 e.preventDefault();
 worldMenuSet(true);worldMenuFocus(to);
});

/* ---- The page ---- */
function worldReset(){}
function rWorld(){
 const p=worldPage(U.world);
 return `<h2><span aria-hidden="true">${p.icon}</span> ${p.name}</h2>`;
}
function worldClick(a){
 if(a!=='wmenu')return false;
 worldMenuSet(!WORLD_MENU);
 return true;
}
