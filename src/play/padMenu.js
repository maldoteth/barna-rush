// Menus with a controller: the stick or the d-pad moves between the buttons on
// the screen, A presses, B goes back. It sleeps until a controller is plugged in.
const can='button,a[href],input,select,textarea,summary,[role="button"],[tabindex="0"]'
const ring='outline:4px solid #fff!important;outline-offset:3px!important;box-shadow:0 0 0 3px #0b0b0d,0 0 0 9px rgba(0,0,0,.45)!important'
// Buttons a menu has used, until they are let go. The game leaves them alone.
export const taken=new Set()

export function pads(){
  try{return Array.from(navigator.getGamepads?.()??[]).filter(p=>p?.connected&&p.buttons.length>9&&p.axes.length>1)}catch{return []}
}

// menu: the part of the page that is the menu right now, or null in the game.
// first(menu): the button to start on. back(menu): what B does. skip: buttons to pass over.
// start(menu): what Start does there, for a game that does not listen itself.
export function padMenu({menu,first,back,skip,start}){
  let here=null,box=null,name='',root=null,was=[],way='',next=0,quiet=false,on=false,editing=false
  const styled=new WeakSet()
  const typing=el=>el.tagName==='TEXTAREA'||el.tagName==='INPUT'&&!/^(checkbox|radio|range|number|button|submit|color)$/.test(el.type)
  const stepper=el=>el.tagName==='SELECT'||el.tagName==='INPUT'&&/^(range|number)$/.test(el.type)
  const nameOf=el=>el.id||el.getAttribute('aria-label')||(el.textContent||'').trim().slice(0,40)
  function shown(el){
    if(el.disabled||el.getAttribute('aria-disabled')==='true'||el.closest('[hidden],[inert]'))return false
    const r=el.getBoundingClientRect()
    return r.width>3&&r.height>3&&(el.checkVisibility?.({opacityProperty:true,visibilityProperty:true})??true)
  }
  const stops=()=>Array.from(root.querySelectorAll(can)).filter(el=>!(skip&&el.matches(skip))&&shown(el))
  function style(el){
    const at=el.getRootNode()
    if(styled.has(at))return
    styled.add(at)
    const s=document.createElement('style')
    s.textContent=`.pad-here{${ring}}`
    ;(at.head??at).append(s)
  }
  function land(el){
    here?.classList.remove('pad-here')
    here=el;editing=false
    if(!el)return
    style(el)
    el.classList.add('pad-here')
    if(!typing(el))el.focus({preventScroll:true})
    el.scrollIntoView({block:'nearest',inline:'nearest'})
    box=el.getBoundingClientRect();name=nameOf(el)
  }
  // Menus redraw themselves all the time: find the same button again.
  function stay(){
    if(here?.isConnected&&root.contains(here)&&shown(here)){here.classList.add('pad-here');return}
    const all=stops()
    if(!all.length){here=null;return}
    const far=el=>{const r=el.getBoundingClientRect();return Math.hypot(r.left-box.left,r.top-box.top)}
    const start=first?.(root),same=name?all.filter(el=>nameOf(el)===name):[]
    land(box?(same.length?same:all).reduce((a,b)=>far(b)<far(a)?b:a):start&&root.contains(start)&&shown(start)?start:all[0])
  }
  // The nearest button that way. Straight ahead beats close by.
  function step(dx,dy){
    if(!here)return
    if(stepper(here)&&(editing||here.type==='range'&&dx)){nudge(dx||-dy);return}
    const a=here.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2
    let best=null,low=Infinity
    for(const el of stops()){
      if(el===here||el.contains(here)||here.contains(el))continue
      const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,ahead=dx?(x-ax)*dx:(y-ay)*dy
      if(ahead<3)continue
      const gap=dx?Math.max(0,r.top-a.bottom+2,a.top-r.bottom+2):Math.max(0,r.left-a.right+2,a.left-r.right+2)
      const edge=Math.max(0,dx?(dx>0?r.left-a.right:a.left-r.right):(dy>0?r.top-a.bottom:a.top-r.bottom))
      const cost=edge+ahead*.35+gap*3+(dx?Math.abs(y-ay):Math.abs(x-ax))*(gap?.6:.3)
      if(cost<low){low=cost;best=el}
    }
    if(best){land(best);return}
    // Nothing further that way: let the words be read.
    for(let p=here;p;p=p.parentElement){
      if(dy&&p.scrollHeight>p.clientHeight+2&&/auto|scroll/.test(getComputedStyle(p).overflowY)){p.scrollBy(0,dy*160);return}
      if(p===root)return
    }
  }
  function nudge(by){
    const el=here
    if(el.tagName==='SELECT')el.selectedIndex=Math.max(0,Math.min(el.options.length-1,el.selectedIndex+by))
    else by>0?el.stepUp():el.stepDown()
    for(const type of ['input','change'])el.dispatchEvent(new Event(type,{bubbles:true,composed:true}))
  }
  function choose(){
    if(!here)return
    if(stepper(here)&&here.type!=='range'){editing=!editing;return}
    if(typing(here)){here.focus();return}
    here.click()
  }
  function frame(now){
    requestAnimationFrame(frame)
    const list=pads(),down=[]
    let x=0,y=0
    for(const p of list){
      p.buttons.forEach((b,i)=>{if(b.pressed||b.value>.5)down[i]=true})
      if(Math.abs(p.axes[0])>Math.abs(x))x=p.axes[0]
      if(Math.abs(p.axes[1])>Math.abs(y))y=p.axes[1]
    }
    const fresh=i=>down[i]&&!was[i]
    for(const i of taken)if(!down[i])taken.delete(i)
    const at=list.length?menu()??null:null
    if(at!==root){
      here?.classList.remove('pad-here')
      if(!at)here?.blur?.()
      root=at;here=box=null;name='';quiet=true
      // A press that opened or closed a menu is not a press in the next one.
      was=down
      return
    }
    if(root){
      if(down.some(Boolean)||Math.hypot(x,y)>.5)on=true
      let dx=(down[15]||x>.55?1:0)-(down[14]||x<-.55?1:0),dy=(down[13]||y>.55?1:0)-(down[12]||y<-.55?1:0)
      if(dx&&dy)Math.abs(x)>Math.abs(y)?dy=0:dx=0
      const to=dx+','+dy,still=to==='0,0'
      if(on)stay()
      if(still){quiet=false;way=to}
      else if(!quiet&&(to!==way||now>next)){next=now+(to!==way?380:105);way=to;step(dx,dy)}
      if(fresh(0)){taken.add(0);choose()}
      else if(fresh(1)){taken.add(1);if(editing)editing=false;else back?.(root)}
      else if(start&&fresh(9)){taken.add(9);start(root)}
    }
    was=down
  }
  let running=false
  const run=()=>{
    // On a TV the page around the game does all of this.
    if(running||window.RiftnPlay)return
    running=true
    requestAnimationFrame(frame)
  }
  addEventListener('gamepadconnected',run)
  if(pads().length)run()
}
