// Vite fingerprints the canonical assets. The offline builder embeds the same bytes.
const files=import.meta.glob<string>('../../assets/animations/*.webp',{
  eager:true, query:'?url', import:'default'
});
export function art(key:string):string {
  const url=files['../../assets/animations/'+key+'.webp'];
  if(!url)throw new Error('Missing animation atlas '+key);
  return url;
}
