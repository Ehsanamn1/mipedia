const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const PART_SIZE = 8 * 1024 * 1024;
const MAX_FILE_BYTES = 2 * 1024 * 1024 * 1024;
const RETENTION_MS = 72 * 60 * 60 * 1000;
const randomToken = (bytes = 32) => {
  const data = new Uint8Array(bytes); crypto.getRandomValues(data);
  return btoa(String.fromCharCode(...data)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
};
const digest = async (value) => {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,"0")).join("");
};
const json = (data,status=200,headers={}) => new Response(JSON.stringify(data),{status,headers:{...JSON_HEADERS,...headers}});
const fail = (message,status=400) => json({error:message},status);
const id = () => crypto.randomUUID();
const cleanName = (name) => String(name||"file").normalize("NFC").replace(/[\\/\u0000-\u001f]/g,"_").slice(0,240);
const mimeAllowed = (mime) => /^(image\/(jpeg|png|webp|gif|avif)|video\/(mp4|webm|quicktime|x-matroska))$/i.test(mime||"");
function cors(request,env){
  const origin=request.headers.get("Origin")||"";
  const allowed=(env.ALLOWED_ORIGINS||"").split(",").map(x=>x.trim()).filter(Boolean);
  const headers={"access-control-allow-methods":"GET,POST,PUT,OPTIONS","access-control-allow-headers":"content-type,authorization,x-upload-token","access-control-max-age":"86400","vary":"Origin"};
  if(allowed.includes(origin)) headers["access-control-allow-origin"]=origin;
  return headers;
}
async function admin(request,env){
  const token=(request.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
  if(!env.ADMIN_TOKEN || token.length<24) return false;
  const [a,b]=await Promise.all([digest(token),digest(env.ADMIN_TOKEN)]);
  return a===b;
}
async function getUploadLink(token,env){
  const hash=await digest(token);
  return env.DB.prepare("SELECT l.*,s.name AS space_name FROM upload_links l JOIN spaces s ON s.id=l.space_id WHERE l.token_hash=? AND l.revoked_at IS NULL AND l.expires_at>?").bind(hash,Date.now()).first();
}
async function handle(request,env){
  const url=new URL(request.url),path=url.pathname;
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers:cors(request,env)});
  if(path==="/health" && request.method==="GET") return json({ok:true,service:"frameban-api",version:"1.0.0"});
  if(path==="/api/admin/spaces" && request.method==="POST"){
    if(!await admin(request,env)) return fail("دسترسی مدیر معتبر نیست.",401);
    const body=await request.json().catch(()=>null);
    if(!body || !String(body.name||"").trim()) return fail("نام فضا الزامی است.");
    const spaceId=id(),now=Date.now();
    await env.DB.prepare("INSERT INTO spaces(id,name,description,created_at) VALUES(?,?,?,?)").bind(spaceId,String(body.name).trim().slice(0,100),String(body.description||"").slice(0,500),now).run();
    return json({id:spaceId,name:String(body.name).trim(),createdAt:now},201);
  }
  if(path==="/api/admin/spaces" && request.method==="GET"){
    if(!await admin(request,env)) return fail("دسترسی مدیر معتبر نیست.",401);
    const {results}=await env.DB.prepare("SELECT s.id,s.name,s.description,s.created_at,COUNT(a.id) AS asset_count,COALESCE(SUM(a.size),0) AS bytes FROM spaces s LEFT JOIN assets a ON a.space_id=s.id AND a.expires_at>? GROUP BY s.id ORDER BY s.created_at DESC").bind(Date.now()).all();
    return json({spaces:results||[]});
  }
  const linkMatch=path.match(/^\/api\/admin\/spaces\/([a-f0-9-]+)\/upload-link$/);
  if(linkMatch && request.method==="POST"){
    if(!await admin(request,env)) return fail("دسترسی مدیر معتبر نیست.",401);
    const space=await env.DB.prepare("SELECT id FROM spaces WHERE id=?").bind(linkMatch[1]).first();
    if(!space) return fail("فضای کاری پیدا نشد.",404);
    const body=await request.json().catch(()=>({}));
    const token=randomToken(),linkId=id(),days=Math.min(30,Math.max(1,Number(body.expiresInDays)||7));
    const maxBytes=Math.min(MAX_FILE_BYTES,Math.max(1,Number(body.maxFileBytes)||MAX_FILE_BYTES));
    const maxFiles=Math.min(1000,Math.max(1,Number(body.maxFiles)||100));
    const now=Date.now(),expires=now+days*86400000;
    await env.DB.prepare("INSERT INTO upload_links(id,space_id,token_hash,created_at,expires_at,max_file_bytes,max_files) VALUES(?,?,?,?,?,?,?)").bind(linkId,space.id,await digest(token),now,expires,maxBytes,maxFiles).run();
    return json({id:linkId,token,expiresAt:expires,maxFileBytes:maxBytes,maxFiles},201);
  }
  const revokeMatch=path.match(/^\/api\/admin\/upload-links\/([a-f0-9-]+)\/revoke$/);
  if(revokeMatch && request.method==="POST"){
    if(!await admin(request,env)) return fail("دسترسی مدیر معتبر نیست.",401);
    await env.DB.prepare("UPDATE upload_links SET revoked_at=? WHERE id=?").bind(Date.now(),revokeMatch[1]).run();
    return json({ok:true});
  }
  if(path==="/api/upload/init" && request.method==="POST"){
    const token=request.headers.get("X-Upload-Token")||"";
    const link=await getUploadLink(token,env);
    if(!link) return fail("لینک بارگذاری نامعتبر یا منقضی شده است.",410);
    const body=await request.json().catch(()=>null);
    const name=cleanName(body?.name),size=Number(body?.size),mime=String(body?.mime||"").toLowerCase();
    if(!Number.isSafeInteger(size)||size<1||size>link.max_file_bytes||size>MAX_FILE_BYTES) return fail("حجم فایل خارج از محدوده مجاز.",413);
    if(!mimeAllowed(mime)) return fail("نوع فایل مجاز نیست.");
    const count=await env.DB.prepare("SELECT COUNT(*) AS n FROM uploads WHERE upload_link_id=? AND status='complete'").bind(link.id).first();
    const pending=await env.DB.prepare("SELECT COUNT(*) AS n FROM uploads WHERE upload_link_id=? AND status='uploading'").bind(link.id).first();
    if((count?.n||0)+(pending?.n||0)>=link.max_files) return fail("ظرفیت این لینک تکمیل شده است.",429);
    const uploadId=id(),objectKey="spaces/"+link.space_id+"/"+uploadId+"/"+name;
    const multipart=await env.MEDIA.createMultipartUpload(objectKey,{httpMetadata:{contentType:mime,contentDisposition:"inline; filename*=UTF-8''"+encodeURIComponent(name)},customMetadata:{spaceId:link.space_id,uploadId}});
    await env.DB.prepare("INSERT INTO uploads(id,space_id,upload_link_id,object_key,filename,mime,size,multipart_id,status,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)").bind(uploadId,link.space_id,link.id,objectKey,name,mime,size,multipart.uploadId,"uploading",Date.now()).run();
    return json({uploadId,partSize:PART_SIZE,parts:Math.ceil(size/PART_SIZE)},201);
  }
  const partMatch=path.match(/^\/api\/upload\/([a-f0-9-]+)\/part\/(\d+)$/);
  if(partMatch && request.method==="PUT"){
    const link=await getUploadLink(request.headers.get("X-Upload-Token")||"",env);
    if(!link) return fail("لینک بارگذاری نامعتبر یا منقضی شده است.",410);
    const upload=await env.DB.prepare("SELECT * FROM uploads WHERE id=? AND upload_link_id=? AND status='uploading'").bind(partMatch[1],link.id).first();
    if(!upload) return fail("نشست بارگذاری پیدا نشد.",404);
    const number=Number(partMatch[2]),total=Math.ceil(upload.size/PART_SIZE);
    if(!Number.isInteger(number)||number<1||number>total) return fail("شماره قطعه نامعتبر است.");
    const expected=Math.min(PART_SIZE,upload.size-(number-1)*PART_SIZE);
    const data=await request.arrayBuffer();
    if(data.byteLength!==expected) return fail("اندازه قطعه با مقدار مورد انتظار برابر نیست.");
    const multipart=env.MEDIA.resumeMultipartUpload(upload.object_key,upload.multipart_id);
    const part=await multipart.uploadPart(number,data);
    return json({partNumber:number,etag:part.etag});
  }
  const completeMatch=path.match(/^\/api\/upload\/([a-f0-9-]+)\/complete$/);
  if(completeMatch && request.method==="POST"){
    const link=await getUploadLink(request.headers.get("X-Upload-Token")||"",env);
    if(!link) return fail("لینک بارگذاری نامعتبر یا منقضی شده است.",410);
    const upload=await env.DB.prepare("SELECT * FROM uploads WHERE id=? AND upload_link_id=? AND status='uploading'").bind(completeMatch[1],link.id).first();
    if(!upload) return fail("نشست بارگذاری پیدا نشد.",404);
    const body=await request.json().catch(()=>null);
    const parts=Array.isArray(body?.parts)?body.parts:[];
    const expected=Math.ceil(upload.size/PART_SIZE);
    if(parts.length!==expected || parts.some((p,i)=>Number(p.partNumber)!==i+1||!p.etag)) return fail("فهرست قطعات کامل یا معتبر نیست.");
    const completed=await env.MEDIA.resumeMultipartUpload(upload.object_key,upload.multipart_id).complete(parts.map(p=>({partNumber:Number(p.partNumber),etag:String(p.etag)})));
    const object=await env.MEDIA.head(upload.object_key);
    if(!object || object.size!==upload.size) return fail("اندازه فایل نهایی با فایل اصلی تطابق ندارد.",500);
    const shareToken=randomToken(),assetId=id(),now=Date.now();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO assets(id,upload_id,space_id,object_key,filename,mime,size,share_token_hash,created_at,expires_at) VALUES(?,?,?,?,?,?,?,?,?,?)").bind(assetId,upload.id,upload.space_id,upload.object_key,upload.filename,upload.mime,upload.size,await digest(shareToken),now,now+RETENTION_MS),
      env.DB.prepare("UPDATE uploads SET status='complete',completed_at=? WHERE id=?").bind(now,upload.id)
    ]);
    return json({assetId,name:upload.filename,size:upload.size,expiresAt:now+RETENTION_MS,retentionHours:72,shareUrl:"view.html?token="+shareToken,downloadUrl:"/s/"+shareToken},201);
  }
  const assetsMatch=path.match(/^\/api\/admin\/spaces\/([a-f0-9-]+)\/assets$/);
  if(assetsMatch && request.method==="GET"){
    if(!await admin(request,env)) return fail("دسترسی مدیر معتبر نیست.",401);
    const {results}=await env.DB.prepare("SELECT id,filename,mime,size,created_at,expires_at FROM assets WHERE space_id=? AND expires_at>? ORDER BY created_at DESC LIMIT 500").bind(assetsMatch[1],Date.now()).all();
    return json({assets:results||[]});
  }
  const assetShareMatch=path.match(/^\/api\/admin\/assets\/([a-f0-9-]+)\/share-link$/);
  if(assetShareMatch && request.method==="POST"){
    if(!await admin(request,env)) return fail("دسترسی مدیر معتبر نیست.",401);
    const asset=await env.DB.prepare("SELECT id,filename,expires_at FROM assets WHERE id=? AND expires_at>?").bind(assetShareMatch[1],Date.now()).first();
    if(!asset) return fail("فایل پیدا نشد یا مهلت نگهداری آن تمام شده است.",410);
    const token=randomToken();
    await env.DB.prepare("UPDATE assets SET share_token_hash=? WHERE id=?").bind(await digest(token),asset.id).run();
    return json({name:asset.filename,expiresAt:asset.expires_at,shareUrl:"view.html?token="+token,downloadUrl:"/s/"+token});
  }
  const assetExtendMatch=path.match(/^\/api\/admin\/assets\/([a-f0-9-]+)\/extend$/);
  if(assetExtendMatch && request.method==="POST"){
    if(!await admin(request,env)) return fail("دسترسی مدیر معتبر نیست.",401);
    const now=Date.now();
    const asset=await env.DB.prepare("SELECT id,expires_at FROM assets WHERE id=? AND expires_at>?").bind(assetExtendMatch[1],now).first();
    if(!asset) return fail("فایل پیدا نشد یا مهلت آن گذشته است.",410);
    const expiresAt=asset.expires_at+RETENTION_MS;
    await env.DB.prepare("UPDATE assets SET expires_at=? WHERE id=?").bind(expiresAt,asset.id).run();
    return json({ok:true,expiresAt});
  }
  const shareMatch=path.match(/^\/api\/share\/([A-Za-z0-9_-]+)$/);
  if(shareMatch && request.method==="GET"){
    const hash=await digest(shareMatch[1]);
    const asset=await env.DB.prepare("SELECT filename,mime,size,created_at,expires_at FROM assets WHERE share_token_hash=? AND expires_at>?").bind(hash,Date.now()).first();
    if(!asset) return fail("این فایل وجود ندارد یا مهلت نگهداری آن تمام شده است.",410);
    return json({name:asset.filename,mime:asset.mime,size:asset.size,createdAt:asset.created_at,expiresAt:asset.expires_at,streamUrl:"/s/"+shareMatch[1]});
  }
  const streamMatch=path.match(/^\/s\/([A-Za-z0-9_-]+)$/);
  if(streamMatch && request.method==="GET"){
    const hash=await digest(streamMatch[1]);
    const asset=await env.DB.prepare("SELECT object_key,filename,mime,size FROM assets WHERE share_token_hash=? AND expires_at>?").bind(hash,Date.now()).first();
    if(!asset) return fail("فایل پیدا نشد یا مهلت نگهداری آن تمام شده است.",410);
    const object=await env.MEDIA.get(asset.object_key);
    if(!object) return fail("فایل در فضای ذخیره‌سازی پیدا نشد.",404);
    const headers=new Headers({
      "content-type":asset.mime,"content-length":String(asset.size),
      "content-disposition":"inline; filename*=UTF-8''"+encodeURIComponent(asset.filename),
      "cache-control":"private, max-age=300","x-content-type-options":"nosniff",
      "accept-ranges":"bytes"
    });
    const range=request.headers.get("Range");
    if(range){
      const match=range.match(/^bytes=(\\d*)-(\\d*)$/);
      if(!match) return new Response(null,{status:416,headers:{"content-range":"bytes */"+asset.size}});
      const start=match[1]?Number(match[1]):0;
      const end=match[2]?Math.min(Number(match[2]),asset.size-1):asset.size-1;
      if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<start||start>=asset.size) return new Response(null,{status:416,headers:{"content-range":"bytes */"+asset.size}});
      const partial=await env.MEDIA.get(asset.object_key,{range:{offset:start,length:end-start+1}});
      headers.set("content-length",String(end-start+1));
      headers.set("content-range","bytes "+start+"-"+end+"/"+asset.size);
      return new Response(partial.body,{status:206,headers});
    }
    return new Response(object.body,{headers});
  }
  return fail("مسیر موردنظر پیدا نشد.",404);
}
async function purgeExpiredAssets(env,now=Date.now()){
  const {results}=await env.DB.prepare("SELECT id,upload_id,object_key FROM assets WHERE expires_at<=? ORDER BY expires_at LIMIT 100").bind(now).all();
  const removed=[];
  for(const asset of results||[]){
    try{await env.MEDIA.delete(asset.object_key);removed.push(asset);}
    catch(error){console.error("Frameban expired object deletion failed",asset.id,error);}
  }
  for(let i=0;i<removed.length;i+=50){
    const batch=removed.slice(i,i+50);
    await env.DB.batch(batch.flatMap(asset=>[
      env.DB.prepare("DELETE FROM assets WHERE id=? AND expires_at<=?").bind(asset.id,now),
      env.DB.prepare("DELETE FROM uploads WHERE id=? AND NOT EXISTS (SELECT 1 FROM assets WHERE upload_id=?)").bind(asset.upload_id,asset.upload_id)
    ]));
  }
  return {checked:(results||[]).length,deleted:removed.length};
}
export default { async fetch(request,env){try{const response=await handle(request,env);const headers=cors(request,env);for(const [k,v] of Object.entries(headers)) response.headers.set(k,v);return response;}catch(error){console.error("Frameban API error",error);return fail("خطای داخلی سرویس.",500);}}, async scheduled(controller,env,ctx){ctx.waitUntil(purgeExpiredAssets(env));} };
