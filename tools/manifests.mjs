import {readFileSync,writeFileSync} from 'node:fs';
const names=JSON.parse(readFileSync('tools/directory-names.json','utf8'));
for(const [lang,name] of Object.entries(names)) {
  const data={name,short_name:name,lang,dir:lang==='ar'?'rtl':'ltr',id:'./',start_url:'./',scope:'./',
    display:'standalone',background_color:'#23130e',theme_color:'#23130e',
    icons:[192,512].map(n=>({src:'./icons/app-'+n+'.png',sizes:n+'x'+n,type:'image/png'}))};
  writeFileSync('manifest'+(lang==='en'?'':'-'+lang)+'.webmanifest',JSON.stringify(data,null,2)+'\n');
}
