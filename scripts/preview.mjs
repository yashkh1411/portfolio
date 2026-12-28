import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { securityHeaders } from "./headers.mjs";
const root=fs.realpathSync(fileURLToPath(new URL("../dist",import.meta.url)));
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp",".png":"image/png",".svg":"image/svg+xml",".woff2":"font/woff2",".mp4":"video/mp4",".geojson":"application/geo+json",".json":"application/json",".pdf":"application/pdf",".txt":"text/plain; charset=utf-8"};
const port=Number(process.env.PORT||5244);
const server=http.createServer((req,res)=>{
  for(const [name,value] of Object.entries(securityHeaders))res.setHeader(name,value);
  res.setHeader("X-Robots-Tag","noindex, nofollow");
  if(!["GET","HEAD"].includes(req.method)){res.writeHead(405,{Allow:"GET, HEAD"});return res.end()}
  try{
    const url=new URL(req.url,"http://127.0.0.1");
    const name=decodeURIComponent(url.pathname).replace(/^\/+/,"")||"index.html";
    if(name.includes("\\")||name.includes("\0")||name.split("/").some(p=>p.startsWith("."))||!mime[path.extname(name)]){res.writeHead(404);return res.end()}
    const resolved=path.resolve(root,name);
    if(!resolved.startsWith(root+path.sep)){res.writeHead(404);return res.end()}
    const file=fs.realpathSync(resolved);
    if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
    const stat=fs.statSync(file),type=mime[path.extname(file)];
    const hdr={"Content-Type":type,"Cache-Control":"no-cache","Accept-Ranges":"bytes"};
    if(name==="Yash-Khairwal-Resume-Website.pdf")hdr["Content-Disposition"]="attachment; filename=Yash-Khairwal-Resume-Website.pdf";
    let start=0,end=stat.size-1,status=200;
    if(req.headers.range&&type==="video/mp4"){
      const m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
      if(!m||Number(m[1])>=stat.size){res.writeHead(416,{"Content-Range":"bytes */"+stat.size});return res.end()}
      start=Number(m[1]);end=m[2]?Math.min(Number(m[2]),end):end;
      if(end<start){res.writeHead(416,{"Content-Range":"bytes */"+stat.size});return res.end()}
      hdr["Content-Range"]="bytes "+start+"-"+end+"/"+stat.size;status=206;
    }
    hdr["Content-Length"]=end-start+1;
    res.writeHead(status,hdr);
    if(req.method==="HEAD")return res.end();
    const stream=fs.createReadStream(file,{start,end});stream.on("error",()=>res.destroy());stream.pipe(res);
  }catch{if(!res.headersSent)res.writeHead(404);res.end()}
});
server.listen(port,"127.0.0.1",()=>console.log("Recruiter preview: http://127.0.0.1:"+port+"/ (local only)"));