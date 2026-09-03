const encoder=new TextEncoder();
const privateHeaders={
  'Cache-Control':'private, no-store, max-age=0',
  'Vercel-CDN-Cache-Control':'no-store',
  'CDN-Cache-Control':'no-store',
  'Vary':'Authorization',
  'X-Content-Type-Options':'nosniff',
  'X-Frame-Options':'DENY',
};
export { privateHeaders };
// Compare fixed-length digests rather than short-circuiting on user/password characters.
async function equalSecret(actual,expected) {
  const [a,b]=await Promise.all([actual,expected].map(value=>crypto.subtle.digest('SHA-256',encoder.encode(value))));
  const x=new Uint8Array(a),y=new Uint8Array(b);let difference=0;
  for(let i=0;i<x.length;i++)difference|=x[i]^y[i];
  return difference===0;
}
export async function accessResponse(authorization,env=process.env) {
  const username=env.DEMO_USERNAME,password=env.DEMO_PASSWORD;
  if(!username||!password||username.includes(':'))return new Response('Access is not configured. Set DEMO_USERNAME and DEMO_PASSWORD on the server.',{status:503,headers:privateHeaders});
  let decoded='';
  if(typeof authorization==='string'&&authorization.length<=4096) {
    const match=authorization.match(/^Basic ([A-Za-z0-9+/]+={0,2})$/i);
    if(match){try{decoded=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(match[1]),c=>c.charCodeAt(0)));}catch{decoded='';}}
  }
  if(await equalSecret(decoded,`${username}:${password}`))return null;
  return new Response('Sign in to Freight Workspace.',{status:401,headers:{...privateHeaders,'WWW-Authenticate':'Basic realm="Freight Workspace", charset="UTF-8"'}});
}
