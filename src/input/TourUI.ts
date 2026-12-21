/// <reference path="../core/Tour.ts" />
namespace ArcadeUI {
  export function tourPanel(engine:MPM.GameEngine,art:(key:string)=>string,advance:()=>void){
    const s=engine.stateView,r=s.run,draft=s.phase==='draft';
    const get=(id:string)=>document.getElementById(id)!;
    const root=get(draft?'reward-cards':'route-cards');
    const footer=get(draft?'draft-actions':'inventory');
    root.replaceChildren();footer.replaceChildren();
    function button(parent:HTMLElement,label:string,act:()=>void,style='dark',locked=false){
      const b=document.createElement('button');
      b.innerHTML=label;b.disabled=locked;b.className=style;
      b.onclick=()=>{if(b.isConnected&&!b.disabled)act()};
      parent.appendChild(b);return b;
    }
    function line(parent:HTMLElement,value:string,cls='inventory-label'){
      const el=document.createElement('div');el.className=cls;el.textContent=value;parent.appendChild(el);return el;
    }
    function take(item:MPM.ItemDef){
      const full=MPM.replacements(r,item);
      const submit=(old?:string)=>{
        if(draft)engine.chooseDraft(item.id,old);
        else engine.buyItem(item.id,old);
        advance();
      };
      if(!full.length){submit();return}
      root.replaceChildren();footer.replaceChildren();
      line(footer,'Choose what to trade for '+item.name);
      for(const v of full)button(root,'Replace '+v.name,()=>submit(v.id),'gold');
      button(footer,'CANCEL',advance);
      root.querySelector('button')?.focus();
    }
    function offer(it:MPM.ItemDef){
      const replace=MPM.replacements(r,it).length>0;
      const label=replace?'SWAP':'EQUIP';
      const tags=it.tags.join(' + ');
      const price=draft?'':' · '+it.cost+' COINS';
      const html='<span class="rarity">'+it.rarity+' · '+it.slot+'</span>'+
        '<div class="item-icon">'+Motion.item(art('items'),it.icon)+'</div><strong>'+it.name+
        '</strong><p>'+it.description+'</p><small>'+tags+'</small><span class="card-action">'+label+price+'</span>';
      return button(draft?root:shop!,html,()=>take(it),'reward-card '+it.rarity.toLowerCase(),!draft&&r.coins<it.cost);
    }
    let shop:HTMLElement|undefined;
    if(draft){
      get('draft-coins').textContent=String(r.coins);get('draft-lives').textContent=String(r.lives);
      s.draft.forEach(offer);
      const controls=line(footer,'','btn-row');
      button(controls,'REROLL · 8',()=>{engine.reroll();advance()},'dark',r.coins<8||!!r.rerolls);
      button(controls,'PASS · +8 COINS',()=>{engine.chooseDraft('bank');advance()},'alt');
    }else{
      get('route-progress').textContent='CIRCUIT '+(r.circuit+1)+' / 3     •     MATCH '+(r.node+1)+' / 6     •     '+r.lives+' LIVES     •     '+r.coins+' COINS';
      get('route-heading').textContent=r.node===5?'BOSS MATCH':'CHOOSE YOUR ROUTE';
      for(const c of engine.routeChoices()){
        button(root,'<small>'+MPM.COURTS[c.court].name+'</small><strong>'+c.label.toUpperCase()+'</strong><span>'+c.detail+'</span>'+(c.cost?'<b>'+c.cost+' coins</b>':''),
          ()=>{engine.chooseRoute(c.id);advance()},'route-option '+(c.id==='elite'?'hot':''),r.coins<c.cost);
      }
      line(footer,'PRO SHOP   /   Purchase before choosing a court');
      shop=line(footer,'','reward-grid shop');
      engine.shopStock().forEach(offer);
      if(!shop.childElementCount)line(footer,'Sold out');
      if(r.node===5&&!r.extraCharm)button(footer,'FOURTH CHARM SLOT · 45',()=>{engine.expandCharms();advance()},'gold',r.coins<45);
    }
    const used=r.items.filter(i=>i.slot==='charm').length;
    line(footer,'CHARMS '+used+'/'+(r.extraCharm?4:3)+'   •   '+(r.items.map(i=>i.name).join(' / ')||'Starter equipment'),'loadout');
    const active=MPM.buildBonuses(r.items);
    if(active.length)line(footer,active.join('    •    '),'synergies');
  }
}
