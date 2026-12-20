'use strict';

// A single closed surface of revolution transitioning to a bevelled octagon.
// Neighbouring strips share positions. Normals split at machined edges and
// UV seams. One index buffer, one rigid transform and one depth test.
function createTopMesh({tip,radius,halfHeight,bevelRadius,bevelHeight}) {
  const {PI,sin,cos,hypot}=Math, count=128, perFace=count/8;
  const vertices=[],indices=[];
  // Height, radius, finish on the strip below, cross section, brightness.
  const profile=[
    [tip,0],[-115,2.1,'steel'],[-110,6,'steel'],[-108,7,'steel'],
    [-106,10,'gold'],[-98,21],[-97,22,'gold','round',.55],[-96,23],
    [-57,68],[-55,70,'gold','round',.57],[-54,71],[-52,73,'gold','round',.65],
    [-48,78],[-46,80,'gold','round',.66],[-bevelHeight,87],
    [-bevelHeight,bevelRadius,'gold','oct',.78],
    [-halfHeight,radius,'gold','oct',1.15],[halfHeight,radius,'label','oct'],
    [bevelHeight,bevelRadius,'gold','oct',1.16],[bevelHeight,88],
    [45,81],[46,80,'gold','round',1.2],[46,27,'lid'],
    [47,27,'gold','round',.54],[50,26],[51,26,'gold','round',.6],
    [53,26],[56,24],[56,22,'gold','round',.67],[62,20],[68,17],
    [69,17,'gold','round',.47],[71,18],[73,18,'gold','round',1.23],
    [73.5,17.6,'gold','flutes'],[107,17.6,'gold','flutes'],
    [108,18,'gold','round',.6],[110,18],[114,17],[116,15],
    [116,14,'gold','round',.47]
  ];
  for(let i=0;i<=10;i++) {
    const a=i*PI/20;
    profile.push([116+13*sin(a),i===10?0:14*cos(a),'jade']);
  }
  function point(row,i) {
    const [y,r,,section]=row;
    i%=count;
    const phi=i*2*PI/count-PI/8;
    const distance=section==='oct'?r*cos(PI/8)/cos((i%perFace/perFace-.5)*PI/4):
      section==='flutes' && i%4===0 ? r-1.7 : r;
    return [sin(phi)*distance,y,cos(phi)*distance];
  }
  const rings=profile.map(row=>Array.from({length:count},(_,i)=>point(row,i)));
  for(let k=1;k<profile.length;k++) {
    const [,,finish='gold',section,brightness=1]=profile[k];
    if(profile[k-1][0]===profile[k][0]&&profile[k-1][1]===profile[k][1]) continue;
    const fluted=section==='flutes'||profile[k-1][3]==='flutes';
    const oct=section==='oct'||profile[k-1][3]==='oct';
    for(let i=0;i<count;i++) {
      const j=(i+1)%count, face=Math.floor(i/perFace);
      const a=rings[k-1][i],b=rings[k-1][j],c=rings[k][j],d=rings[k][i];
      const dr=profile[k][1]-profile[k-1][1],dy=c[1]-a[1];
      const base=vertices.length/10;
      for(const [p,edge] of [[a,0],[b,1],[c,1],[d,0]]) {
        const [x,y,z]=p;
        const angle=oct ? face*PI/4 : (i+edge)*2*PI/count-PI/8;
        let nx=sin(angle)*dy,ny=-dr,nz=cos(angle)*dy;
        let u=0,v=0,kind=0;
        if(finish==='jade') {
          nx=x; ny=(y-116)*14/13; nz=z; kind=1;
        } else if(finish==='steel') kind=2;
        else if(finish==='label') {
          u=(face%4)*256+2+252*((i%perFace+edge)/perFace);
          v=Math.floor(face/4)*256+2+(y>0?0:252);
          kind=3;
        } else if(finish==='lid') {
          u=256+3.16*x; v=768+3.16*z; kind=4;
        } else if(fluted&&dy>1) {
          nx=a[2]-b[2];nz=b[0]-a[0];ny=0;
          kind=5;
        }
        const length=hypot(nx,ny,nz)||1;
        vertices.push(x,y,z,nx/length,ny/length,nz/length,u,v,kind,brightness);
      }
      if(profile[k-1][1]) indices.push(base,base+1,base+2);
      if(profile[k][1]) indices.push(base,base+2,base+3);
    }
  }
  return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices)};
}

// A single indexed pass. The same projected vertices also work on devices
// where hardware acceleration is blocked or the WebGL context is lost.
function depthPass(canvas,vertices,indices) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true});
  if(!gl) return null;
  const program=gl.createProgram();
  function shader(type,source) {
    const s=gl.createShader(type);
    gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec3 position, tint;
    attribute vec2 uv;
    varying vec2 texCoord;
    varying vec3 color;
    void main() {
      gl_Position=vec4(position.xy/140.,-position.z/150.,1.);
      texCoord=uv/1024.;
      color=tint/255.;
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec2 texCoord;
    varying vec3 color;
    uniform sampler2D atlas;
    void main() {
      gl_FragColor=vec4(color*texture2D(atlas,texCoord).rgb,1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,vertices.byteLength,gl.DYNAMIC_DRAW);
  for(const [name,size,offset] of [['position',3,0],['tint',3,12],['uv',2,24]]) {
    const index=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index,size,gl.FLOAT,false,32,offset);
  }
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  return {
    texture(atlas) {
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
      gl.generateMipmap(gl.TEXTURE_2D);
    },
    draw() {
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
      return canvas;
    }
  };
}

// Software Z-buffer. Walk scanlines, interpolate depth, lighting and UVs.
// Reuse the color and depth buffers for the entire spin.
function softwarePass(v,indices) {
  const surface=document.createElement('canvas'),ctx=surface.getContext('2d');
  let tex,image,depth;
  function draw(size) {
    const n=Math.min(640,size);
    if(!image||image.width!==n) {
      surface.width=surface.height=n;
      image=ctx.createImageData(n,n);
      depth=new Float32Array(n*n);
    }
    const rgba=image.data;
    depth.fill(-Infinity);rgba.fill(0);
    const scale=n/280;
    for(let t=0;t<indices.length;t+=3) {
      const a=indices[t]*8,b=indices[t+1]*8,c=indices[t+2]*8;
      const x0=(140+v[a])*scale,y0=(140-v[a+1])*scale;
      const x1=(v[b]-v[a])*scale,y1=(v[a+1]-v[b+1])*scale;
      const x2=(v[c]-v[a])*scale,y2=(v[a+1]-v[c+1])*scale;
      const det=x1*y2-x2*y1;
      if(det>=-1e-6) continue;
      const lo=Math.ceil(x0+Math.min(0,x1,x2)-.5),hi=x0+Math.max(0,x1,x2)-.5;
      const end=y0+Math.max(0,y1,y2)-.5;
      const du=y2/det,dv=-y1/det;
      for(let y=Math.ceil(y0+Math.min(0,y1,y2)-.5);y<=end;y++) {
        let u=(lo+.5-x0)*du-(y+.5-y0)*x2/det;
        let w=(lo+.5-x0)*dv+(y+.5-y0)*x1/det;
        for(let x=lo;x<=hi;x++,u+=du,w+=dv) {
          const f=1-u-w;
          if(f<-.00001||u<-.00001||w<-.00001) continue;
          const pixel=y*n+x,z=f*v[a+2]+u*v[b+2]+w*v[c+2];
          if(depth[pixel]>=z) continue;
          depth[pixel]=z;
          const s=(f*v[a+6]+u*v[b+6]+w*v[c+6])|0;
          const r=(f*v[a+7]+u*v[b+7]+w*v[c+7])|0;
          const pos=4*pixel,uv=4*(s+1024*r);
          for(let k=0;k<3;k++) {
            const l=k+3;
            rgba[pos+k]=(f*v[a+l]+u*v[b+l]+w*v[c+l])*tex[uv+k]/255;
          }
          rgba[pos+3]=255;
        }
      }
    }
    ctx.putImageData(image,0,0);
    return surface;
  }
  return {draw,texture(atlas){tex=atlas.getContext('2d').getImageData(0,0,1024,1024).data;}};
}

// Fixed orthographic camera and studio lights in view space.
const cameraElevation=.52, viewSin=Math.sin(cameraElevation),viewCos=Math.cos(cameraElevation);
function makeRenderer(mesh) {
  const {vertices:source,indices}=mesh;
  const data=new Float32Array(source.length/10*8);
  const surface=document.createElement('canvas');
  let atlas,pass,size=512;
  function setup() {
    try {pass=depthPass(surface,data,indices);}
    catch {pass=null;}
    pass ||= softwarePass(data,indices);
    if(atlas) pass.texture(atlas);
  }
  setup();
  surface.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    pass=softwarePass(data,indices);
    if(atlas) pass.texture(atlas);
  });
  surface.addEventListener('webglcontextrestored',setup);
  const {max}=Math;
  function draw(state) {
    const m=state.basis(),se=viewSin,ce=viewCos;
    const xx=m[0],xy=m[3],xz=m[6];
    const yx=ce*m[1]-se*m[2],yy=ce*m[4]-se*m[5],yz=ce*m[7]-se*m[8];
    const zx=se*m[1]+ce*m[2],zy=se*m[4]+ce*m[5],zz=se*m[7]+ce*m[8];
    const fast=Math.abs(state.speed)>16, tilt=Math.sin(state.lean);
    for(let i=0,j=0;i<source.length;i+=10,j+=8) {
      const x=source[i],y=source[i+1],z=source[i+2];
      data[j]=xx*x+xy*y+xz*z;
      data[j+1]=yx*x+yy*y+yz*z;
      data[j+2]=zx*x+zy*y+zz*z;
      const a=source[i+3],b=source[i+4],c=source[i+5];
      const nx=xx*a+xy*b+xz*c,ny=yx*a+yy*b+yz*c,nz=zx*a+zy*b+zz*c;
      const kind=source[i+8];
      const key=max(0,-.52*nx+.68*ny+.52*nz);
      const side=max(0,.77*nx+.35*ny+.53*nz);
      const fill=.52+.45*key+.25*side+.14*max(0,nz);
      let r,g,bv,u=800,v=1000;
      if(kind===3||kind===4) {
        u=source[i+6];v=source[i+7];
        if(kind===3&&fast) {u=512+u*.5;v=512+v*.5;}
        const topLight=m[1]*a+m[4]*b+m[7]*c;
        let f=fill+.06;
        if(kind===3) {
          // Side illumination falls away under the lip when the top lies flat.
          f+=tilt*(.47*topLight**5-.36);
        } else {
          const wave=(xx*x+xz*z+.32*(yx*x+yz*z))/Math.sqrt(x*x+z*z);
          const band=1/(1+18*(wave*wave-.47)**2);
          f=(.56+.46*fill)*(.78+.51*band);
        }
        r=g=bv=255*f;
      } else if(kind===1) {
        const t=max(0,-.4*nx+.48*ny+.78*nz);
        const l=key*key,shine=320*t**120+54*t**8;
        r=3+26*l+shine;g=35+94*l+shine;bv=25+69*l+shine;
      } else {
        // Two large softboxes and a thin strip reflected in polished metal.
        const line=nx+.27*nz-.44*ny;
        const strip=1/(1+line*line*48);
        const edge=1/(1+(nx-.69*nz+.48*ny)**2*85);
        const light=source[i+9]*(kind===5 && nz<.7 ? .63 : 1);
        const bounce=y< -39 ? 1/(1+40*(ny+.29*nx+.32)**2) : 0;
        const glow=light*(.81*fill+.42*strip+.33*edge+.52*bounce);
        const shine=light*(strip*strip*78+edge*edge*62+bounce*bounce*68);
        r=222*glow+shine;g=147*glow+1.15*shine;bv=61*glow+1.48*shine;
        if(kind===2) {g=r*.88;bv=r*.74;}
      }
      data[j+3]=r;data[j+4]=g;data[j+5]=bv;
      data[j+6]=u;data[j+7]=v;
    }
    return pass.draw(size);
  }
  return {
    draw,
    resize(n) {if(n!==size||surface.width!==n) surface.width=surface.height=size=n;},
    texture(image) {atlas=image;pass.texture(image);}
  };
}

function makeStudio(canvas,table) {
  const g=canvas.getContext('2d'), wood=table.getContext('2d',{alpha:false});
  const {PI,sin,cos,abs,max,min,sqrt,hypot,atan2,exp}=Math;
  const {radius,halfHeight:height}=TopMotion.shape,half=radius*sin(PI/8);
  const renderer=makeRenderer(createTopMesh(TopMotion.shape));
  let w,h,zoom;
  let seed=313;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const noise=Float32Array.from({length:65536},()=>random()-.5);
  function sample(x,y) {
    const a=Math.floor(x), b=Math.floor(y), u=x-a, v=y-b;
    const i=(a+b*251)&65535;
    return (noise[i]*(1-u)+noise[(i+1)&65535]*u)*(1-v)+
      (noise[(i+251)&65535]*(1-u)+noise[(i+252)&65535]*u)*v;
  }

  // A cut through wavy annual growth rings, with pores and fine, long
  // fibres. Bake only when the size changes, never during a spin.
  function walnut() {
    const W=table.width,H=table.height,pixels=wood.createImageData(W,H),data=pixels.data;
    const scale=840/max(W,H);
    for(let j=0,n=0;j<H;j++) for(let i=0;i<W;i++) {
      const a=i/W-.5,b=j/H-.46;
      const x=(i+j*.34)*scale, y=(j-i*.34)*scale;
      const grain=y+28*sample(x/320,y/119)+8*sample(x/148,y/54)+1.8*sample(x/44,y/22);
      const u=grain+.65*sample(x/19,grain*.8);
      const ring=.5+.5*sin(.53*grain+5*sample(x/210,grain/28));
      const pores=sample(x*.055,u*2);
      const value=1+.28*sample(x/270,grain/68)+.23*sample(x/170,u/8)
          +.2*sample(x/57,u*.55)+.11*pores+.08*sample(x*.85,y*1.3)
          -.12*ring**5-.35*max(0,pores-.22);
      const beam=b-a*.26;
      const intensity=.33+.64*exp(-2.5*(a*a+2*b*b))+
          .41*exp(-27*(beam+.12)**2-4*(a+.28)**2);
      const t=value*intensity;
      data[n++]=13+91*t;
      data[n++]=6+45*t+10*t*t;
      data[n++]=5+25*t+7*t*t;
      data[n++]=255;
    }
    wood.putImageData(pixels,0,0);
  }
  function resize() {
    w=canvas.clientWidth; h=canvas.clientHeight;
    if(!w||!h) return;
    const dpi=min(max(2,devicePixelRatio||1),3,2200/max(w,h));
    canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi);
    const ratio=min(devicePixelRatio||1,dpi,1450/max(w,h));
    table.width=Math.round(w*ratio);table.height=Math.round(h*ratio);
    zoom=min(w*.00342,h*.00218,2.55)*dpi;
    renderer.resize(Math.round(min(1080,zoom*280)));
    walnut();
  }
  function glow(x,y,rx,ry,color) {
    g.save(); g.translate(x,y);g.scale(rx,ry);
    const shade=g.createRadialGradient(0,0,0,0,0,1);
    shade.addColorStop(0,color);shade.addColorStop(1,'rgba(13,4,0,0)');
    g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore();
  }

  function engrave(words,lang) {
    // High-resolution recessed lettering and a brushed surface on each facet.
    const atlas=document.createElement('canvas');
    atlas.width=atlas.height=1024;
    const ink=atlas.getContext('2d');
    ink.fillStyle='#fff';ink.fillRect(0,0,1024,1024);
    words.forEach((word,i)=>{
      const c=document.createElement('canvas');c.width=480;c.height=464;
      const p=c.getContext('2d');
      p.scale(6,6);p.translate(40,38.66);
      for(let line=0;line<560;line++) {
        p.fillStyle=line%2?'#421b0010':'#fff4ce14';
        p.fillRect(random()*34-57,random()*75-37,random()*69+19,random()*.24);
      }
      for(let k=0;k<4200;k++) {
        p.fillStyle=k%2?'#48270d19':'#fffbe61c';
        p.fillRect(random()*78-39,random()*74-37,.26,.27);
      }
      function inset(d,y,color,width) {
        const a=half-d,b=height-d;
        p.beginPath();p.moveTo(-a+4,-b+y);
        p.lineTo(a-4,-b+y);p.quadraticCurveTo(a-4,-b+y+4,a,-b+y+4);
        p.lineTo(a,b+y-4);p.quadraticCurveTo(a-4,b+y-4,a-4,b+y);
        p.lineTo(4,b+y);p.lineTo(0,b+y-2.4);p.lineTo(-4,b+y);
        p.lineTo(-a+4,b+y);p.quadraticCurveTo(-a+4,b+y-4,-a,b+y-4);
        p.lineTo(-a,-b+y+4);p.quadraticCurveTo(-a+4,-b+y+4,-a+4,-b+y);
        p.closePath();p.strokeStyle=color;p.lineWidth=width;p.stroke();
      }
      inset(3.6,.6,'#fff5c0cc',.8);inset(3.6,0,'#683605',.8);inset(5.1,0,'#61320b99',.38);
      p.textAlign='center';p.textBaseline='middle';p.direction=lang==='ar'?'rtl':'ltr';
      const vertical=/^(zh|ja|ko)/.test(lang)&&[...word].length===2;
      function text(s,y) {
        p.font='600 '+(vertical?24:22)+'px Georgia,"Songti TC","Noto Serif TC","Yu Mincho",serif';
        const size=min(1,58/p.measureText(s).width);
        p.save();p.scale(size,max(.76,size));
        for(const [off,color] of [[.85,'#fff3bb'],[-.42,'#542800'],[0,'#251004']]) {
          p.fillStyle=color;p.fillText(s,0,y+off);
        }
        p.restore();
      }
      if(vertical) {text(word[0],-12.5);text(word[1],13.5);}
      else {
        const parts=word.split(' ');
        if(parts.length===2&&word.length>7){text(parts[0],-9);text(parts[1],11);}
        else text(word,1);
        for(const side of [-1,1]) {
          p.save();p.translate(0,side*20);p.rotate(PI/4);
          p.fillStyle='#63320a';p.fillRect(-1.45,-1.45,2.9,2.9);p.restore();
        }
      }
      const smudge=document.createElement('canvas');
      smudge.width=160;smudge.height=155;
      const smear=smudge.getContext('2d');
      smear.globalAlpha=.065;
      for(let dx=-24;dx<=24;dx+=3) smear.drawImage(c,dx,0,160,155);
      const x=256*(i%4),y=256*Math.floor(i/4);
      const brass=ink.createLinearGradient(x,y,x+256,y+26);
      for(const [t,color] of [[0,'#895020'],[.022,'#efc079'],[.12,'#c08335'],
        [.44,'#f3c477'],[.87,'#d6a147'],[.98,'#ffdb8c'],[1,'#8f501f']]) brass.addColorStop(t,color);
      ink.fillStyle=brass;ink.fillRect(x,y,256,256);
      ink.strokeStyle='#fff3b5';ink.lineWidth=2;ink.strokeRect(x+4,y+4,248,248);
      ink.drawImage(atlas,x,y,256,256,512+x/2,512+y/2,128,128);
      ink.drawImage(smudge,512+x/2,512+y/2,128,128);
      ink.drawImage(c,0,0,480,464,x,y,256,256);
    });
    ink.translate(256,768);ink.scale(3.16,3.16);
    ink.fillStyle='#e9ad59';ink.fillRect(-81,-81,162,162);
    for(const r of [79,75,72,67,34,31,28]) {
      for(const [shift,col] of [[0,'#693811c9'],[-.9,'#fff1c4b0']]) {
        ink.beginPath();ink.arc(0,0,r+shift,0,PI*2);ink.strokeStyle=col;ink.lineWidth=.85;ink.stroke();
      }
    }
    for(let i=0;i<48;i++) {
      ink.rotate(PI/24);
      ink.beginPath();ink.moveTo(-.75,37);ink.lineTo(0,i%2?54:64);ink.lineTo(.75,37);ink.closePath();
      ink.fillStyle='#7b491fba';ink.fill();ink.strokeStyle='#fff7d680';ink.lineWidth=.48;ink.stroke();
    }
    renderer.texture(atlas);
  }
  function draw(s) {
    if(!w||!h) return;
    const support=s.support(),floor=support.height;
    const px=s.x,py=s.z*viewSin+(106-floor)*viewCos;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);
    g.setTransform(zoom,0,0,zoom,canvas.width*.5,canvas.height*(h<520?.435:.454));
    g.save();
    g.translate(px,py+floor*viewCos);g.scale(1,viewSin);
    glow(49,-6,154,103,'#130601c9');glow(25,0,121,82,'#0d030099');
    const axis=s.basis(), tip=TopMotion.shape.tip;
    g.globalAlpha=max(0,1-(floor+tip*axis[4])/18);
    glow(tip*axis[3],tip*axis[5],29,16,'#130601c9');
    glow(tip*axis[3],tip*axis[5],10,6,'#0d0300');
    g.globalAlpha=min(1,max(0,(s.lean-.52)*3));
    g.rotate(s.azimuth);
    glow(4,0,105,74,'#0a0200ce');
    glow(-height*sin(s.lean)+support.radial*cos(s.lean),0,47,51,'#0d0300cf');
    g.restore();
    g.drawImage(renderer.draw(s),px-140,py-140,280,280);
  }
  return {resize,engrave,draw};
}

if(typeof module!=='undefined') module.exports=createTopMesh;
