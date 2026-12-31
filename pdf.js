/* Printable packets using a locally bundled PDF library and original template artwork. */
(function(){
const FIELDS=[
{genre:[36,178,272,205],desc:[36,206,272,337],associate:[132,340,275,356],sku:[72,360,183,377],price:[231,360,276,377]},
{genre:[324,178,560,205],desc:[324,206,560,337],associate:[422,340,564,356],sku:[362,360,474,377],price:[521,359,566,377]},
{genre:[33,537,269,564],desc:[33,565,269,700],associate:[131,703,275,720],sku:[72,723,183,740],price:[229,723,275,740]},
{genre:[322,537,558,564],desc:[322,565,558,700],associate:[421,703,564,720],sku:[361,723,474,740],price:[519,722,565,740]}];
const PER_GUIDE=8, W=612,H=792;
function clean(s) {return String(s??'').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/…/g,'...').replace(/[\r\n\t]+/g,' ').replace(/\s+/g,' ').trim();}
function safe(s,font) {return Array.from(clean(s)).map(c=>{try{font.encodeText(c);return c;}catch{return '?';}}).join('');}
function wrap(text,font,size,width) {const words=safe(text,font).split(' ').filter(Boolean);const lines=[];let line='';for(const word of words){let parts=[];let p='';for(const ch of word){if(p&&font.widthOfTextAtSize(p+ch,size)>width){parts.push(p);p=ch;}else p+=ch;}if(p)parts.push(p);for(let j=0;j<parts.length;j++){let t=line?line+' '+parts[j]:parts[j];if(line&&font.widthOfTextAtSize(t,size)>width){lines.push(line);line=parts[j];}else line=t;if(j<parts.length-1){lines.push(line);line='';}}}if(line)lines.push(line);return lines;}
function fit(text,font,desired,width,maxLines,min=7){let size=desired,lines=wrap(text,font,size,width);while(lines.length>maxLines&&size>min){size-=.25;lines=wrap(text,font,size,width);}if(lines.length>maxLines)throw new Error('Text is too long for the printed area. Shorten: '+String(text).slice(0,45));return {size,lines};}
function center(page,rect,text,font,desired,opts={}){if(!text)return;let[x0,y0,x1,y1]=rect,w=x1-x0,h=y1-y0;let {size,lines}=fit(text,font,desired,w-(opts.pad??4),opts.maxLines??1,opts.min??8);const leading=size*1.24,first=H-(y0+y1)/2+(lines.length-1)*leading/2-size*.34;lines.forEach((line,i)=>page.drawText(line,{x:(x0+x1-font.widthOfTextAtSize(line,size))/2,y:first-i*leading,size,font,color:PDFLib.rgb(0,0,0)}));}
/* Caveat outlines are bundled locally (SIL OFL). Use vector glyphs so no network,
   browser font installation, or extra PDF font engine is required. The staff
   matching guide and retail numeric fields remain selectable Helvetica. */
function handFont(which){
 const data=window.CAVEAT_OUTLINES?.[which];if(!data)throw new Error('Missing handwritten font assets. Unzip the complete package.');
 const lookup=c=>data.glyphs[c]||data.glyphs['?'];
 return {data,lookup,encodeText(c){if(!data.glyphs[c])throw Error('Unavailable glyph');return c;},
 widthOfTextAtSize(s,sz){return Array.from(s).reduce((a,c)=>a+lookup(c).w,0)*sz/data.upm;}};
}
function handCenter(page,rect,text,which,desired,opts={}){
 if(!text)return;
 const f=handFont(which),[x0,y0,x1,y1]=rect,w=x1-x0,h=y1-y0;
 const {size,lines}=fit(text,f,desired,w-(opts.pad??8),opts.maxLines??1,opts.min??13);
 const leading=size*1.08;
 if(lines.length*leading>h+2)throw new Error('Handwritten text too long. Shorten: '+String(text).slice(0,45));
 const first=H-(y0+y1)/2+(lines.length-1)*leading/2-size*.24,scale=size/f.data.upm;
 lines.forEach((line,i)=>{let x=(x0+x1-f.widthOfTextAtSize(line,size))/2,y=first-i*leading;for(const c of line){const glyph=f.lookup(c);if(glyph.path)page.drawSvgPath(glyph.path,{x,y,scale,color:PDFLib.rgb(0,0,0),borderWidth:0});x+=glyph.w*scale;}});
}
function money(x){return '$'+Number(x).toFixed(2)}
function pageRange(start,count,guides){const first=guides+Math.floor(start/4)+1,last=guides+Math.floor((start+count-1)/4)+1;return first===last?'p. '+first:'pp. '+first+'-'+last;}
function printText(page,text,x,top,font,size,color){page.drawText(safe(text,font),{x,y:H-top-size,size,font,color});}
async function generate(books,associate,baseBytes,isDemo=false){const PDF=PDFLib;const doc=await PDF.PDFDocument.create();doc.setTitle('Blind Date with a Book - Print Packet');doc.setCreator('Blind Date Studio');const regular=await doc.embedFont(PDF.StandardFonts.Helvetica),bold=await doc.embedFont(PDF.StandardFonts.HelveticaBold);const guides=Math.ceil(books.length/PER_GUIDE);const expanded=books.flatMap(b=>Array.from({length:Number(b.qty)},()=>b));const labels=Math.ceil(expanded.length/4);
const ink=PDF.rgb(.085,.13,.13),muted=PDF.rgb(.30,.34,.32),orange=PDF.rgb(.78,.25,.07),line=PDF.rgb(.87,.86,.82);let start=0;
const offsets=books.map(b=>{const s=start;start+=Number(b.qty);return s});
for(let p=0;p<guides;p++){
const page=doc.addPage([W,H]);page.drawRectangle({x:0,y:H-8,width:W,height:8,color:orange});
printText(page,'BLIND DATE WITH A BOOK',32,22,bold,18,ink);printText(page,'ASSOCIATE MATCHING GUIDE  /  STAFF ONLY'+(isDemo?'  /  SAMPLE ONLY':''),32,49,bold,10,orange);
printText(page,books.length+' titles  |  '+expanded.length+' labels  |  '+labels+' label sheets  |  Guide '+(p+1)+' of '+guides,32,68,regular,10,muted);
printText(page,'Match the printed clue, SKU and price. Do not display this guide to customers.',32,84,regular,9,muted);
for(let j=0;j<PER_GUIDE;j++){let idx=p*PER_GUIDE+j,b=books[idx];if(!b)break;let col=j%2,row=Math.floor(j/2),x=32+col*280,top=110+row*156,cw=260;
page.drawRectangle({x,y:H-top-147,width:cw,height:147,borderColor:line,borderWidth:.7,color:PDF.rgb(.997,.994,.986)});
let no=String(idx+1).padStart(2,'0');printText(page,no+'  /  '+Number(b.qty)+' label'+(Number(b.qty)>1?'s':'')+'  /  '+pageRange(offsets[idx],Number(b.qty),guides),x+10,top+8,bold,9,orange);
let cursor=top+22;let t=fit(b.title,bold,12,cw-20,2,8);for(let s of t.lines){printText(page,s,x+10,cursor,bold,t.size,ink);cursor+=t.size+2;}
let a=fit(b.author,regular,9.5,cw-20,2,7);for(let s of a.lines){printText(page,s,x+10,cursor,regular,a.size,muted);cursor+=a.size+2;}
let g=fit(b.genre.toUpperCase()+'  |  SKU '+b.sku+'  |  '+money(b.price),bold,9,cw-20,2,7);for(let s of g.lines){printText(page,s,x+10,cursor,bold,g.size,ink);cursor+=g.size+2;}
cursor+=4;let remaining=top+139-cursor;let d=fit(b.description,regular,9.5,cw-20,Math.max(3,Math.floor(remaining/11.5)),7.5);for(let s of d.lines){printText(page,s,x+10,cursor,regular,d.size,ink);cursor+=d.size+2;}
if(cursor>top+147)throw new Error('Guide entry too long for '+b.title+'. Please shorten the clue.');
}
printText(page,'STAFF GUIDE  •  label sheet pages '+(guides+1)+'-'+(guides+labels),32,758,bold,9,muted);
printText(page,'Page '+(p+1)+' / '+(guides+labels),514,758,regular,9,muted);
}
const raw=baseBytes||(window.BLIND_TEMPLATE_B64?Uint8Array.from(atob(window.BLIND_TEMPLATE_B64),c=>c.charCodeAt(0)):await fetch('assets/template.pdf').then(r=>{if(!r.ok)throw new Error('Template not found. Keep the assets folder next to index.html.');return r.arrayBuffer()}));
const [template]=await doc.embedPdf(raw,[0]);
for(let start=0;start<expanded.length;start+=4){const page=doc.addPage([W,H]);page.drawPage(template,{x:0,y:0,width:W,height:H});for(let j=0;j<4;j++){const b=expanded[start+j];if(!b)break;let r=FIELDS[j];handCenter(page,r.genre,b.genre.toUpperCase(),'bold',21,{min:14});handCenter(page,r.desc,b.description,'regular',17.5,{pad:16,maxLines:7,min:13});center(page,r.associate,associate,regular,12);center(page,r.sku,b.sku,regular,12);center(page,r.price,money(b.price),regular,12,{min:9});if(isDemo){center(page,[r.desc[0],r.desc[3]-14,r.desc[2],r.desc[3]],'SAMPLE - DO NOT USE',bold,8,{min:7});}}}
return await doc.save();}
window.BlindPDF={generate,FIELDS,PER_GUIDE,clean};
})();
