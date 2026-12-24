// Deterministic sprite packing from 8x8 transparent masters. Requires sharp.
const fs=require('node:fs'),sharp=require('sharp'),path=require('node:path');
const root=path.resolve(__dirname,'..','assets');
const names=['rex','coco','titan','mimi','professor','lucky'];
const cell=160;
async function pack(name){
  const file=path.join(root,'masters',name+'.png');
  const {data,info:{width:w,height:h}}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const frames=[];
  for(let i=0;i<64;i++){
    // The source contact for Mimi has a second racket. Use her clean overhead
    // extension at the jump apex with a dedicated pivot.
    const slot=name==='mimi'&&i===46?58:i;
    const row=slot>>3,col=slot%8,x=Math.round(w*col/8),y=Math.round(h*row/8);
    const width=Math.round(w*(col+1)/8)-x,height=Math.round(h*(row+1)/8)-y;
    const pixels=Buffer.alloc(width*height*4);
    for(let j=0;j<height;j++)data.copy(pixels,j*width*4,((j+y)*w+x)*4,((j+y)*w+x+width)*4);
    const serve=i%32>=12&&i%32<=15;
    // Only the live simulation owns the tossed ball. Exclude the disconnected
    // prop islands. Titan's contact flare touches the rim, so clip its outer edge.
    const seen=new Uint8Array(width*height);
    for(let j=0;j<seen.length;j++){
      if(pixels[j*4+3]<92||(name==='titan'&&i%32===14&&j%width>=(i===14?74:70)&&j/width<38))pixels[j*4+3]=0;
    }
    let sole=0;
    for(let j=0;j<seen.length;j++){
      if(seen[j]||!pixels[j*4+3])continue;
      const q=[j];seen[j]=1;
      let bottom=0,edge=false;
      for(let p=0;p<q.length;p++){
        const v=q[p],a=v%width,b=Math.floor(v/width);
        bottom=Math.max(bottom,b);
        if(!a||!b||a===width-1||b===height-1)edge=true;
        for(const k of [v-1,v+1,v-width,v+width]){
          if(!seen[k]&&pixels[4*k+3]&&Math.abs(k%width-a)<=1){q.push(k);seen[k]=1}
        }
      }
      if(q.length<(serve?540:edge?850:45))for(const v of q)pixels[v*4+3]=0;
      else if(q.length>1200)sole=Math.max(sole,bottom);
    }
    if(!sole)throw Error(name+' missing pose '+i);
    // Keep the string hand consistent through toss, contact and recovery.
    const reverse=({titan:[44,45,46,50,56,61],mimi:[44,45,58,59,60,63],coco:[40,41,42,43,44,45,46,48,49,50,56],lucky:[40,41,42,43,44,45,48,59],professor:[44]})[name]?.includes(i);
    const sprite=sharp(pixels,{raw:{width,height,channels:4}});
    if(reverse || (name==='rex'&&[54,55,56].includes(i)))sprite.flop();
    frames.push({input:await sprite.png().toBuffer(),left:i%8*cell+(slot===i?1:3),top:(i>>3)*cell+Math.max(0,Math.min(cell-height,151-sole))});
  }
  await sharp({create:{width:8*cell,height:8*cell,channels:4,background:'#00000000'}})
    .composite(frames).webp({quality:97,alphaQuality:100,effort:5}).toFile(path.join(root,'animations',name+'.webp'));
}
(async()=>{for(const id of names)await pack(id)})();
