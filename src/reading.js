const main=document.querySelector('main');
const focus=document.getElementById('focusMap');
const expanders=[...document.querySelectorAll('.growPane')];

export function resizePane(on){
  main.classList.toggle('reading',on);
  for(const btn of expanders)btn.setAttribute('aria-pressed',String(on));
}

function setFocus(on){
  main.classList.toggle('mapOnly',on);
  focus.setAttribute('aria-pressed',String(on));
  if(on){
    resizePane(false);
    document.getElementById('options').hidden=true;
    document.getElementById('layers').setAttribute('aria-expanded','false');
    focus.focus({preventScroll:true});
  }
}
export function leaveFocus(){
  if(main.classList.contains('mapOnly'))setFocus(false);
}

export function initReading(){
  const toggle=()=>setFocus(!main.classList.contains('mapOnly'));
  focus.onclick=toggle;
  for(const btn of expanders)btn.onclick=()=>resizePane(!main.classList.contains('reading'));
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||
       document.querySelector('dialog[open]')||e.target.matches('input:not([type=checkbox]),select,textarea,[contenteditable]'))return;
    if(e.key==='Escape'){
      if(!document.getElementById('options').hidden){
        const layers=document.getElementById('layers');
        layers.click();
        layers.focus({preventScroll:true});
      }
      else if(main.classList.contains('mapOnly'))leaveFocus();
      else if(main.classList.contains('reading'))resizePane(false);
      else return;
    }else if(e.key.toLowerCase()==='f'&&!e.repeat)toggle();
    else return;
    e.preventDefault();
  });
}
