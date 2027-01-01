var Su=0,Rc=1,Eu=2;var th=1,tc=2,jn=3,yi=0,tn=1,Zt=2;var xi=0,_s=1,Br=2,Cc=3,Pc=4,nc=5,Ni=100,Tu=101,Au=102,Ic=103,Lc=104,Ru=200,ic=201,Cu=202,Pu=203,_a=204,va=205,Iu=206,Lu=207,Du=208,sc=209,Uu=210,Nu=211,Ou=212,Fu=213,ku=214,zu=0,Bu=1,Hu=2,Hr=3,Vu=4,Gu=5,Wu=6,Xu=7,nh=0,qu=1,Yu=2,_i=0,Zu=1,Ju=2,$u=3,rc=4,Ku=5,ju=6;var ih=300,bs=301,Ms=302,ya=303,ba=304,po=306,Ks=1e3,Fn=1001,Ma=1002,an=1003,Dc=1004;var zo=1005;var An=1006,Qu=1007;var js=1008;var vi=1009,ef=1010,tf=1011,oc=1012,sh=1013,mi=1014,gi=1015,Qs=1016,rh=1017,oh=1018,Fi=1020,nf=1021,kn=1023,sf=1024,rf=1025,ki=1026,ws=1027,of=1028,ah=1029,af=1030,ch=1031,lh=1033,Bo=33776,Ho=33777,Vo=33778,Go=33779,Uc=35840,Nc=35841,Oc=35842,Fc=35843,hh=36196,kc=37492,zc=37496,Bc=37808,Hc=37809,Vc=37810,Gc=37811,Wc=37812,Xc=37813,qc=37814,Yc=37815,Zc=37816,Jc=37817,$c=37818,Kc=37819,jc=37820,Qc=37821,Wo=36492,el=36494,tl=36495,cf=36283,nl=36284,il=36285,sl=36286;var Vr=2300,Gr=2301,Xo=2302,rl=2400,ol=2401,al=2402;var uh=3e3,zi=3001,lf=3200,hf=3201,fh=0,uf=1,Rn="",zt="srgb",ti="srgb-linear",ac="display-p3",mo="display-p3-linear",Wr="linear",yt="srgb",Xr="rec709",qr="p3";var ji=7680,dh=7681;var ph=517;var cl=519,ff=512,df=513,pf=514,mh=515,mf=516,gf=517,xf=518,_f=519,ll=35044;var hl="300 es",wa=1035,ei=2e3,Yr=2001,bi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let s=this._listeners[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let n=this._listeners[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},jt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var qo=Math.PI/180,Sa=180/Math.PI;function ar(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(jt[i&255]+jt[i>>8&255]+jt[i>>16&255]+jt[i>>24&255]+"-"+jt[e&255]+jt[e>>8&255]+"-"+jt[e>>16&15|64]+jt[e>>24&255]+"-"+jt[t&63|128]+jt[t>>8&255]+"-"+jt[t>>16&255]+jt[t>>24&255]+jt[n&255]+jt[n>>8&255]+jt[n>>16&255]+jt[n>>24&255]).toLowerCase()}function cn(i,e,t){return Math.max(e,Math.min(t,i))}function vf(i,e){return(i%e+e)%e}function Yo(i,e,t){return(1-t)*i+t*e}function ul(i){return(i&i-1)===0&&i!==0}function Ea(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Hs(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function un(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Be=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(cn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ge=class i{constructor(e,t,n,s,r,a,o,c,h){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,h)}set(e,t,n,s,r,a,o,c,h){let l=this.elements;return l[0]=e,l[1]=s,l[2]=o,l[3]=t,l[4]=r,l[5]=c,l[6]=n,l[7]=a,l[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],h=n[1],l=n[4],u=n[7],f=n[2],m=n[5],g=n[8],x=s[0],p=s[3],d=s[6],_=s[1],v=s[4],w=s[7],C=s[2],b=s[5],T=s[8];return r[0]=a*x+o*_+c*C,r[3]=a*p+o*v+c*b,r[6]=a*d+o*w+c*T,r[1]=h*x+l*_+u*C,r[4]=h*p+l*v+u*b,r[7]=h*d+l*w+u*T,r[2]=f*x+m*_+g*C,r[5]=f*p+m*v+g*b,r[8]=f*d+m*w+g*T,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],h=e[7],l=e[8];return t*a*l-t*o*h-n*r*l+n*o*c+s*r*h-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],h=e[7],l=e[8],u=l*a-o*h,f=o*c-l*r,m=h*r-a*c,g=t*u+n*f+s*m;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return e[0]=u*x,e[1]=(s*h-l*n)*x,e[2]=(o*n-s*a)*x,e[3]=f*x,e[4]=(l*t-s*c)*x,e[5]=(s*r-o*t)*x,e[6]=m*x,e[7]=(n*c-h*t)*x,e[8]=(a*t-n*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),h=Math.sin(r);return this.set(n*c,n*h,-n*(c*a+h*o)+a+e,-s*h,s*c,-s*(-h*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Zo.makeScale(e,t)),this}rotate(e){return this.premultiply(Zo.makeRotation(-e)),this}translate(e,t){return this.premultiply(Zo.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Zo=new Ge;function gh(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function er(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function yf(){let i=er("canvas");return i.style.display="block",i}var fl={};function Js(i){i in fl||(fl[i]=!0,console.warn(i))}var dl=new Ge().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),pl=new Ge().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),gr={[ti]:{transfer:Wr,primaries:Xr,toReference:i=>i,fromReference:i=>i},[zt]:{transfer:yt,primaries:Xr,toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[mo]:{transfer:Wr,primaries:qr,toReference:i=>i.applyMatrix3(pl),fromReference:i=>i.applyMatrix3(dl)},[ac]:{transfer:yt,primaries:qr,toReference:i=>i.convertSRGBToLinear().applyMatrix3(pl),fromReference:i=>i.applyMatrix3(dl).convertLinearToSRGB()}},bf=new Set([ti,mo]),ft={enabled:!0,_workingColorSpace:ti,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!bf.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,e,t){if(this.enabled===!1||e===t||!e||!t)return i;let n=gr[e].toReference,s=gr[t].fromReference;return s(n(i))},fromWorkingColorSpace:function(i,e){return this.convert(i,this._workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this._workingColorSpace)},getPrimaries:function(i){return gr[i].primaries},getTransfer:function(i){return i===Rn?Wr:gr[i].transfer}};function vs(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Jo(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Qi,Zr=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Qi===void 0&&(Qi=er("canvas")),Qi.width=e.width,Qi.height=e.height;let n=Qi.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Qi}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=er("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=vs(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(vs(t[n]/255)*255):t[n]=vs(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Mf=0,Jr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Mf++}),this.uuid=ar(),this.data=e,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push($o(s[a].image)):r.push($o(s[a]))}else r=$o(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function $o(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Zr.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var wf=0,Cn=class i extends bi{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Fn,s=Fn,r=An,a=js,o=kn,c=vi,h=i.DEFAULT_ANISOTROPY,l=Rn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:wf++}),this.uuid=ar(),this.name="",this.source=new Jr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=h,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Be(0,0),this.repeat=new Be(1,1),this.center=new Be(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ge,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof l=="string"?this.colorSpace=l:(Js("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=l===zi?zt:Rn),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==ih)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ks:e.x=e.x-Math.floor(e.x);break;case Fn:e.x=e.x<0?0:1;break;case Ma:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ks:e.y=e.y-Math.floor(e.y);break;case Fn:e.y=e.y<0?0:1;break;case Ma:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return Js("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===zt?zi:uh}set encoding(e){Js("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=e===zi?zt:Rn}};Cn.DEFAULT_IMAGE=null;Cn.DEFAULT_MAPPING=ih;Cn.DEFAULT_ANISOTROPY=1;var _t=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,h=c[0],l=c[4],u=c[8],f=c[1],m=c[5],g=c[9],x=c[2],p=c[6],d=c[10];if(Math.abs(l-f)<.01&&Math.abs(u-x)<.01&&Math.abs(g-p)<.01){if(Math.abs(l+f)<.1&&Math.abs(u+x)<.1&&Math.abs(g+p)<.1&&Math.abs(h+m+d-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let v=(h+1)/2,w=(m+1)/2,C=(d+1)/2,b=(l+f)/4,T=(u+x)/4,P=(g+p)/4;return v>w&&v>C?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=b/n,r=T/n):w>C?w<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),n=b/s,r=P/s):C<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(C),n=T/r,s=P/r),this.set(n,s,r,t),this}let _=Math.sqrt((p-g)*(p-g)+(u-x)*(u-x)+(f-l)*(f-l));return Math.abs(_)<.001&&(_=1),this.x=(p-g)/_,this.y=(u-x)/_,this.z=(f-l)/_,this.w=Math.acos((h+m+d-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ta=class extends bi{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new _t(0,0,e,t),this.scissorTest=!1,this.viewport=new _t(0,0,e,t);let s={width:e,height:t,depth:1};n.encoding!==void 0&&(Js("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===zi?zt:Rn),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:An,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new Cn(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(e,t,n=1){(this.width!==e||this.height!==t||this.depth!==n)&&(this.width=e,this.height=t,this.depth=n,this.texture.image.width=e,this.texture.image.height=t,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.texture=e.texture.clone(),this.texture.isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new Jr(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},ni=class extends Ta{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},$r=class extends Cn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=an,this.minFilter=an,this.wrapR=Fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Aa=class extends Cn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=an,this.minFilter=an,this.wrapR=Fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Pn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],h=n[s+1],l=n[s+2],u=n[s+3],f=r[a+0],m=r[a+1],g=r[a+2],x=r[a+3];if(o===0){e[t+0]=c,e[t+1]=h,e[t+2]=l,e[t+3]=u;return}if(o===1){e[t+0]=f,e[t+1]=m,e[t+2]=g,e[t+3]=x;return}if(u!==x||c!==f||h!==m||l!==g){let p=1-o,d=c*f+h*m+l*g+u*x,_=d>=0?1:-1,v=1-d*d;if(v>Number.EPSILON){let C=Math.sqrt(v),b=Math.atan2(C,d*_);p=Math.sin(p*b)/C,o=Math.sin(o*b)/C}let w=o*_;if(c=c*p+f*w,h=h*p+m*w,l=l*p+g*w,u=u*p+x*w,p===1-o){let C=1/Math.sqrt(c*c+h*h+l*l+u*u);c*=C,h*=C,l*=C,u*=C}}e[t]=c,e[t+1]=h,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],h=n[s+2],l=n[s+3],u=r[a],f=r[a+1],m=r[a+2],g=r[a+3];return e[t]=o*g+l*u+c*m-h*f,e[t+1]=c*g+l*f+h*u-o*m,e[t+2]=h*g+l*m+o*f-c*u,e[t+3]=l*g-o*u-c*f-h*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,h=o(n/2),l=o(s/2),u=o(r/2),f=c(n/2),m=c(s/2),g=c(r/2);switch(a){case"XYZ":this._x=f*l*u+h*m*g,this._y=h*m*u-f*l*g,this._z=h*l*g+f*m*u,this._w=h*l*u-f*m*g;break;case"YXZ":this._x=f*l*u+h*m*g,this._y=h*m*u-f*l*g,this._z=h*l*g-f*m*u,this._w=h*l*u+f*m*g;break;case"ZXY":this._x=f*l*u-h*m*g,this._y=h*m*u+f*l*g,this._z=h*l*g+f*m*u,this._w=h*l*u-f*m*g;break;case"ZYX":this._x=f*l*u-h*m*g,this._y=h*m*u+f*l*g,this._z=h*l*g-f*m*u,this._w=h*l*u+f*m*g;break;case"YZX":this._x=f*l*u+h*m*g,this._y=h*m*u+f*l*g,this._z=h*l*g-f*m*u,this._w=h*l*u-f*m*g;break;case"XZY":this._x=f*l*u-h*m*g,this._y=h*m*u-f*l*g,this._z=h*l*g+f*m*u,this._w=h*l*u+f*m*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],h=t[2],l=t[6],u=t[10],f=n+o+u;if(f>0){let m=.5/Math.sqrt(f+1);this._w=.25/m,this._x=(l-c)*m,this._y=(r-h)*m,this._z=(a-s)*m}else if(n>o&&n>u){let m=2*Math.sqrt(1+n-o-u);this._w=(l-c)/m,this._x=.25*m,this._y=(s+a)/m,this._z=(r+h)/m}else if(o>u){let m=2*Math.sqrt(1+o-n-u);this._w=(r-h)/m,this._x=(s+a)/m,this._y=.25*m,this._z=(c+l)/m}else{let m=2*Math.sqrt(1+u-n-o);this._w=(a-s)/m,this._x=(r+h)/m,this._y=(c+l)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(cn(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,h=t._z,l=t._w;return this._x=n*l+a*o+s*h-r*c,this._y=s*l+a*c+r*o-n*h,this._z=r*l+a*h+n*c-s*o,this._w=a*l-n*o-s*c-r*h,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*e._w+n*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let c=1-o*o;if(c<=Number.EPSILON){let m=1-t;return this._w=m*a+t*this._w,this._x=m*n+t*this._x,this._y=m*s+t*this._y,this._z=m*r+t*this._z,this.normalize(),this}let h=Math.sqrt(c),l=Math.atan2(h,o),u=Math.sin((1-t)*l)/h,f=Math.sin(t*l)/h;return this._w=a*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=Math.random(),t=Math.sqrt(1-e),n=Math.sqrt(e),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(t*Math.cos(s),n*Math.sin(r),n*Math.cos(r),t*Math.sin(s))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ml.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ml.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,h=2*(a*s-o*n),l=2*(o*t-r*s),u=2*(r*n-a*t);return this.x=t+c*h+a*u-o*l,this.y=n+c*l+o*h-r*u,this.z=s+c*u+r*l-a*h,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Ko.copy(this).projectOnVector(e),this.sub(Ko)}reflect(e){return this.sub(Ko.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(cn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=(Math.random()-.5)*2,t=Math.random()*Math.PI*2,n=Math.sqrt(1-e**2);return this.x=n*Math.cos(t),this.y=n*Math.sin(t),this.z=e,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ko=new U,ml=new Pn,zn=class{constructor(e=new U(1/0,1/0,1/0),t=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Un.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Un.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Un.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Un):Un.fromBufferAttribute(r,a),Un.applyMatrix4(e.matrixWorld),this.expandByPoint(Un);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),xr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),xr.copy(n.boundingBox)),xr.applyMatrix4(e.matrixWorld),this.union(xr)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,Un),Un.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Vs),_r.subVectors(this.max,Vs),es.subVectors(e.a,Vs),ts.subVectors(e.b,Vs),ns.subVectors(e.c,Vs),hi.subVectors(ts,es),ui.subVectors(ns,ts),Pi.subVectors(es,ns);let t=[0,-hi.z,hi.y,0,-ui.z,ui.y,0,-Pi.z,Pi.y,hi.z,0,-hi.x,ui.z,0,-ui.x,Pi.z,0,-Pi.x,-hi.y,hi.x,0,-ui.y,ui.x,0,-Pi.y,Pi.x,0];return!jo(t,es,ts,ns,_r)||(t=[1,0,0,0,1,0,0,0,1],!jo(t,es,ts,ns,_r))?!1:(vr.crossVectors(hi,ui),t=[vr.x,vr.y,vr.z],jo(t,es,ts,ns,_r))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Un).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Un).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Yn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Yn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Yn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Yn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Yn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Yn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Yn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Yn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Yn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Yn=[new U,new U,new U,new U,new U,new U,new U,new U],Un=new U,xr=new zn,es=new U,ts=new U,ns=new U,hi=new U,ui=new U,Pi=new U,Vs=new U,_r=new U,vr=new U,Ii=new U;function jo(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Ii.fromArray(i,r);let o=s.x*Math.abs(Ii.x)+s.y*Math.abs(Ii.y)+s.z*Math.abs(Ii.z),c=e.dot(Ii),h=t.dot(Ii),l=n.dot(Ii);if(Math.max(-Math.max(c,h,l),Math.min(c,h,l))>o)return!1}return!0}var Sf=new zn,Gs=new U,Qo=new U,ii=class{constructor(e=new U,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Sf.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Gs.subVectors(e,this.center);let t=Gs.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Gs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Qo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Gs.copy(e.center).add(Qo)),this.expandByPoint(Gs.copy(e.center).sub(Qo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},Zn=new U,ea=new U,yr=new U,fi=new U,ta=new U,br=new U,na=new U,Ra=class{constructor(e=new U,t=new U(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Zn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Zn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Zn.copy(this.origin).addScaledVector(this.direction,t),Zn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){ea.copy(e).add(t).multiplyScalar(.5),yr.copy(t).sub(e).normalize(),fi.copy(this.origin).sub(ea);let r=e.distanceTo(t)*.5,a=-this.direction.dot(yr),o=fi.dot(this.direction),c=-fi.dot(yr),h=fi.lengthSq(),l=Math.abs(1-a*a),u,f,m,g;if(l>0)if(u=a*c-o,f=a*o-c,g=r*l,u>=0)if(f>=-g)if(f<=g){let x=1/l;u*=x,f*=x,m=u*(u+a*f+2*o)+f*(a*u+f+2*c)+h}else f=r,u=Math.max(0,-(a*f+o)),m=-u*u+f*(f+2*c)+h;else f=-r,u=Math.max(0,-(a*f+o)),m=-u*u+f*(f+2*c)+h;else f<=-g?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-c),r),m=-u*u+f*(f+2*c)+h):f<=g?(u=0,f=Math.min(Math.max(-r,-c),r),m=f*(f+2*c)+h):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-c),r),m=-u*u+f*(f+2*c)+h);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),m=-u*u+f*(f+2*c)+h;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(ea).addScaledVector(yr,f),m}intersectSphere(e,t){Zn.subVectors(e.center,this.origin);let n=Zn.dot(this.direction),s=Zn.dot(Zn)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,h=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,f=this.origin;return h>=0?(n=(e.min.x-f.x)*h,s=(e.max.x-f.x)*h):(n=(e.max.x-f.x)*h,s=(e.min.x-f.x)*h),l>=0?(r=(e.min.y-f.y)*l,a=(e.max.y-f.y)*l):(r=(e.max.y-f.y)*l,a=(e.min.y-f.y)*l),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-f.z)*u,c=(e.max.z-f.z)*u):(o=(e.max.z-f.z)*u,c=(e.min.z-f.z)*u),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Zn)!==null}intersectTriangle(e,t,n,s,r){ta.subVectors(t,e),br.subVectors(n,e),na.crossVectors(ta,br);let a=this.direction.dot(na),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;fi.subVectors(this.origin,e);let c=o*this.direction.dot(br.crossVectors(fi,br));if(c<0)return null;let h=o*this.direction.dot(ta.cross(fi));if(h<0||c+h>a)return null;let l=-o*fi.dot(na);return l<0?null:this.at(l/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},lt=class i{constructor(e,t,n,s,r,a,o,c,h,l,u,f,m,g,x,p){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,h,l,u,f,m,g,x,p)}set(e,t,n,s,r,a,o,c,h,l,u,f,m,g,x,p){let d=this.elements;return d[0]=e,d[4]=t,d[8]=n,d[12]=s,d[1]=r,d[5]=a,d[9]=o,d[13]=c,d[2]=h,d[6]=l,d[10]=u,d[14]=f,d[3]=m,d[7]=g,d[11]=x,d[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/is.setFromMatrixColumn(e,0).length(),r=1/is.setFromMatrixColumn(e,1).length(),a=1/is.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),h=Math.sin(s),l=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=a*l,m=a*u,g=o*l,x=o*u;t[0]=c*l,t[4]=-c*u,t[8]=h,t[1]=m+g*h,t[5]=f-x*h,t[9]=-o*c,t[2]=x-f*h,t[6]=g+m*h,t[10]=a*c}else if(e.order==="YXZ"){let f=c*l,m=c*u,g=h*l,x=h*u;t[0]=f+x*o,t[4]=g*o-m,t[8]=a*h,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=m*o-g,t[6]=x+f*o,t[10]=a*c}else if(e.order==="ZXY"){let f=c*l,m=c*u,g=h*l,x=h*u;t[0]=f-x*o,t[4]=-a*u,t[8]=g+m*o,t[1]=m+g*o,t[5]=a*l,t[9]=x-f*o,t[2]=-a*h,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let f=a*l,m=a*u,g=o*l,x=o*u;t[0]=c*l,t[4]=g*h-m,t[8]=f*h+x,t[1]=c*u,t[5]=x*h+f,t[9]=m*h-g,t[2]=-h,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let f=a*c,m=a*h,g=o*c,x=o*h;t[0]=c*l,t[4]=x-f*u,t[8]=g*u+m,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-h*l,t[6]=m*u+g,t[10]=f-x*u}else if(e.order==="XZY"){let f=a*c,m=a*h,g=o*c,x=o*h;t[0]=c*l,t[4]=-u,t[8]=h*l,t[1]=f*u+x,t[5]=a*l,t[9]=m*u-g,t[2]=g*u-m,t[6]=o*l,t[10]=x*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ef,e,Tf)}lookAt(e,t,n){let s=this.elements;return gn.subVectors(e,t),gn.lengthSq()===0&&(gn.z=1),gn.normalize(),di.crossVectors(n,gn),di.lengthSq()===0&&(Math.abs(n.z)===1?gn.x+=1e-4:gn.z+=1e-4,gn.normalize(),di.crossVectors(n,gn)),di.normalize(),Mr.crossVectors(gn,di),s[0]=di.x,s[4]=Mr.x,s[8]=gn.x,s[1]=di.y,s[5]=Mr.y,s[9]=gn.y,s[2]=di.z,s[6]=Mr.z,s[10]=gn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],h=n[12],l=n[1],u=n[5],f=n[9],m=n[13],g=n[2],x=n[6],p=n[10],d=n[14],_=n[3],v=n[7],w=n[11],C=n[15],b=s[0],T=s[4],P=s[8],y=s[12],M=s[1],N=s[5],F=s[9],q=s[13],I=s[2],k=s[6],Y=s[10],j=s[14],K=s[3],$=s[7],se=s[11],ce=s[15];return r[0]=a*b+o*M+c*I+h*K,r[4]=a*T+o*N+c*k+h*$,r[8]=a*P+o*F+c*Y+h*se,r[12]=a*y+o*q+c*j+h*ce,r[1]=l*b+u*M+f*I+m*K,r[5]=l*T+u*N+f*k+m*$,r[9]=l*P+u*F+f*Y+m*se,r[13]=l*y+u*q+f*j+m*ce,r[2]=g*b+x*M+p*I+d*K,r[6]=g*T+x*N+p*k+d*$,r[10]=g*P+x*F+p*Y+d*se,r[14]=g*y+x*q+p*j+d*ce,r[3]=_*b+v*M+w*I+C*K,r[7]=_*T+v*N+w*k+C*$,r[11]=_*P+v*F+w*Y+C*se,r[15]=_*y+v*q+w*j+C*ce,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],h=e[13],l=e[2],u=e[6],f=e[10],m=e[14],g=e[3],x=e[7],p=e[11],d=e[15];return g*(+r*c*u-s*h*u-r*o*f+n*h*f+s*o*m-n*c*m)+x*(+t*c*m-t*h*f+r*a*f-s*a*m+s*h*l-r*c*l)+p*(+t*h*u-t*o*m-r*a*u+n*a*m+r*o*l-n*h*l)+d*(-s*o*l-t*c*u+t*o*f+s*a*u-n*a*f+n*c*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],h=e[7],l=e[8],u=e[9],f=e[10],m=e[11],g=e[12],x=e[13],p=e[14],d=e[15],_=u*p*h-x*f*h+x*c*m-o*p*m-u*c*d+o*f*d,v=g*f*h-l*p*h-g*c*m+a*p*m+l*c*d-a*f*d,w=l*x*h-g*u*h+g*o*m-a*x*m-l*o*d+a*u*d,C=g*u*c-l*x*c-g*o*f+a*x*f+l*o*p-a*u*p,b=t*_+n*v+s*w+r*C;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/b;return e[0]=_*T,e[1]=(x*f*r-u*p*r-x*s*m+n*p*m+u*s*d-n*f*d)*T,e[2]=(o*p*r-x*c*r+x*s*h-n*p*h-o*s*d+n*c*d)*T,e[3]=(u*c*r-o*f*r-u*s*h+n*f*h+o*s*m-n*c*m)*T,e[4]=v*T,e[5]=(l*p*r-g*f*r+g*s*m-t*p*m-l*s*d+t*f*d)*T,e[6]=(g*c*r-a*p*r-g*s*h+t*p*h+a*s*d-t*c*d)*T,e[7]=(a*f*r-l*c*r+l*s*h-t*f*h-a*s*m+t*c*m)*T,e[8]=w*T,e[9]=(g*u*r-l*x*r-g*n*m+t*x*m+l*n*d-t*u*d)*T,e[10]=(a*x*r-g*o*r+g*n*h-t*x*h-a*n*d+t*o*d)*T,e[11]=(l*o*r-a*u*r-l*n*h+t*u*h+a*n*m-t*o*m)*T,e[12]=C*T,e[13]=(l*x*s-g*u*s+g*n*f-t*x*f-l*n*p+t*u*p)*T,e[14]=(g*o*s-a*x*s-g*n*c+t*x*c+a*n*p-t*o*p)*T,e[15]=(a*u*s-l*o*s+l*n*c-t*u*c-a*n*f+t*o*f)*T,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,h=r*a,l=r*o;return this.set(h*a+n,h*o-s*c,h*c+s*o,0,h*o+s*c,l*o+n,l*c-s*a,0,h*c-s*o,l*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,h=r+r,l=a+a,u=o+o,f=r*h,m=r*l,g=r*u,x=a*l,p=a*u,d=o*u,_=c*h,v=c*l,w=c*u,C=n.x,b=n.y,T=n.z;return s[0]=(1-(x+d))*C,s[1]=(m+w)*C,s[2]=(g-v)*C,s[3]=0,s[4]=(m-w)*b,s[5]=(1-(f+d))*b,s[6]=(p+_)*b,s[7]=0,s[8]=(g+v)*T,s[9]=(p-_)*T,s[10]=(1-(f+x))*T,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=is.set(s[0],s[1],s[2]).length(),a=is.set(s[4],s[5],s[6]).length(),o=is.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],Nn.copy(this);let h=1/r,l=1/a,u=1/o;return Nn.elements[0]*=h,Nn.elements[1]*=h,Nn.elements[2]*=h,Nn.elements[4]*=l,Nn.elements[5]*=l,Nn.elements[6]*=l,Nn.elements[8]*=u,Nn.elements[9]*=u,Nn.elements[10]*=u,t.setFromRotationMatrix(Nn),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=ei){let c=this.elements,h=2*r/(t-e),l=2*r/(n-s),u=(t+e)/(t-e),f=(n+s)/(n-s),m,g;if(o===ei)m=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===Yr)m=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=l,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=ei){let c=this.elements,h=1/(t-e),l=1/(n-s),u=1/(a-r),f=(t+e)*h,m=(n+s)*l,g,x;if(o===ei)g=(a+r)*u,x=-2*u;else if(o===Yr)g=r*u,x=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=2*h,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*l,c[9]=0,c[13]=-m,c[2]=0,c[6]=0,c[10]=x,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},is=new U,Nn=new lt,Ef=new U(0,0,0),Tf=new U(1,1,1),di=new U,Mr=new U,gn=new U,gl=new lt,xl=new Pn,si=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],h=s[5],l=s[9],u=s[2],f=s[6],m=s[10];switch(t){case"XYZ":this._y=Math.asin(cn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,m),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,h),this._z=0);break;case"YXZ":this._x=Math.asin(-cn(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,m),this._z=Math.atan2(c,h)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(cn(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,m),this._z=Math.atan2(-a,h)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-cn(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,m),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,h));break;case"YZX":this._z=Math.asin(cn(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-l,h),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,m));break;case"XZY":this._z=Math.asin(-cn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,h),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-l,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return gl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(gl,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return xl.setFromEuler(this),this.setFromQuaternion(xl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};si.DEFAULT_ORDER="XYZ";var Kr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Af=0,_l=new U,ss=new Pn,Jn=new lt,wr=new U,Ws=new U,Rf=new U,Cf=new Pn,vl=new U(1,0,0),yl=new U(0,1,0),bl=new U(0,0,1),Pf={type:"added"},If={type:"removed"},dt=class i extends bi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Af++}),this.uuid=ar(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new U,t=new si,n=new Pn,s=new U(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new lt},normalMatrix:{value:new Ge}}),this.matrix=new lt,this.matrixWorld=new lt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Kr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ss.setFromAxisAngle(e,t),this.quaternion.multiply(ss),this}rotateOnWorldAxis(e,t){return ss.setFromAxisAngle(e,t),this.quaternion.premultiply(ss),this}rotateX(e){return this.rotateOnAxis(vl,e)}rotateY(e){return this.rotateOnAxis(yl,e)}rotateZ(e){return this.rotateOnAxis(bl,e)}translateOnAxis(e,t){return _l.copy(e).applyQuaternion(this.quaternion),this.position.add(_l.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(vl,e)}translateY(e){return this.translateOnAxis(yl,e)}translateZ(e){return this.translateOnAxis(bl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Jn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?wr.copy(e):wr.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ws.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Jn.lookAt(Ws,wr,this.up):Jn.lookAt(wr,Ws,this.up),this.quaternion.setFromRotationMatrix(Jn),s&&(Jn.extractRotation(s.matrixWorld),ss.setFromRotationMatrix(Jn),this.quaternion.premultiply(ss.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.parent!==null&&e.parent.remove(e),e.parent=this,this.children.push(e),e.dispatchEvent(Pf)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(If)),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Jn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Jn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Jn),this.add(e),e.updateWorldMatrix(!1,!0),this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ws,e,Rf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ws,Cf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++){let r=t[n];(r.matrixWorldAutoUpdate===!0||e===!0)&&r.updateMatrixWorld(e)}}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++){let o=s[r];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let h=0,l=c.length;h<l;h++){let u=c[h];r(e.shapes,u)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,h=this.material.length;c<h;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),h=a(e.textures),l=a(e.images),u=a(e.shapes),f=a(e.skeletons),m=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),h.length>0&&(n.textures=h),l.length>0&&(n.images=l),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),m.length>0&&(n.animations=m),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){let c=[];for(let h in o){let l=o[h];delete l.metadata,c.push(l)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};dt.DEFAULT_UP=new U(0,1,0);dt.DEFAULT_MATRIX_AUTO_UPDATE=!0;dt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var On=new U,$n=new U,ia=new U,Kn=new U,rs=new U,os=new U,Ml=new U,sa=new U,ra=new U,oa=new U,Sr=!1,ms=class i{constructor(e=new U,t=new U,n=new U){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),On.subVectors(e,t),s.cross(On);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){On.subVectors(s,t),$n.subVectors(n,t),ia.subVectors(e,t);let a=On.dot(On),o=On.dot($n),c=On.dot(ia),h=$n.dot($n),l=$n.dot(ia),u=a*h-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,m=(h*c-o*l)*f,g=(a*l-o*c)*f;return r.set(1-m-g,g,m)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Kn)===null?!1:Kn.x>=0&&Kn.y>=0&&Kn.x+Kn.y<=1}static getUV(e,t,n,s,r,a,o,c){return Sr===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Sr=!0),this.getInterpolation(e,t,n,s,r,a,o,c)}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,Kn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Kn.x),c.addScaledVector(a,Kn.y),c.addScaledVector(o,Kn.z),c)}static isFrontFacing(e,t,n,s){return On.subVectors(n,t),$n.subVectors(e,t),On.cross($n).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return On.subVectors(this.c,this.b),$n.subVectors(this.a,this.b),On.cross($n).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getUV(e,t,n,s,r){return Sr===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Sr=!0),i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;rs.subVectors(s,n),os.subVectors(r,n),sa.subVectors(e,n);let c=rs.dot(sa),h=os.dot(sa);if(c<=0&&h<=0)return t.copy(n);ra.subVectors(e,s);let l=rs.dot(ra),u=os.dot(ra);if(l>=0&&u<=l)return t.copy(s);let f=c*u-l*h;if(f<=0&&c>=0&&l<=0)return a=c/(c-l),t.copy(n).addScaledVector(rs,a);oa.subVectors(e,r);let m=rs.dot(oa),g=os.dot(oa);if(g>=0&&m<=g)return t.copy(r);let x=m*h-c*g;if(x<=0&&h>=0&&g<=0)return o=h/(h-g),t.copy(n).addScaledVector(os,o);let p=l*g-m*u;if(p<=0&&u-l>=0&&m-g>=0)return Ml.subVectors(r,s),o=(u-l)/(u-l+(m-g)),t.copy(s).addScaledVector(Ml,o);let d=1/(p+x+f);return a=x*d,o=f*d,t.copy(n).addScaledVector(rs,a).addScaledVector(os,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},xh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},pi={h:0,s:0,l:0},Er={h:0,s:0,l:0};function aa(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Re=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=zt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ft.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=ft.workingColorSpace){return this.r=e,this.g=t,this.b=n,ft.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=ft.workingColorSpace){if(e=vf(e,1),t=cn(t,0,1),n=cn(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=aa(a,r,e+1/3),this.g=aa(a,r,e),this.b=aa(a,r,e-1/3)}return ft.toWorkingColorSpace(this,s),this}setStyle(e,t=zt){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=zt){let n=xh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=vs(e.r),this.g=vs(e.g),this.b=vs(e.b),this}copyLinearToSRGB(e){return this.r=Jo(e.r),this.g=Jo(e.g),this.b=Jo(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=zt){return ft.fromWorkingColorSpace(Qt.copy(this),e),Math.round(cn(Qt.r*255,0,255))*65536+Math.round(cn(Qt.g*255,0,255))*256+Math.round(cn(Qt.b*255,0,255))}getHexString(e=zt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ft.workingColorSpace){ft.fromWorkingColorSpace(Qt.copy(this),t);let n=Qt.r,s=Qt.g,r=Qt.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,h,l=(o+a)/2;if(o===a)c=0,h=0;else{let u=a-o;switch(h=l<=.5?u/(a+o):u/(2-a-o),a){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return e.h=c,e.s=h,e.l=l,e}getRGB(e,t=ft.workingColorSpace){return ft.fromWorkingColorSpace(Qt.copy(this),t),e.r=Qt.r,e.g=Qt.g,e.b=Qt.b,e}getStyle(e=zt){ft.fromWorkingColorSpace(Qt.copy(this),e);let t=Qt.r,n=Qt.g,s=Qt.b;return e!==zt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(pi),this.setHSL(pi.h+e,pi.s+t,pi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(pi),e.getHSL(Er);let n=Yo(pi.h,Er.h,t),s=Yo(pi.s,Er.s,t),r=Yo(pi.l,Er.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Qt=new Re;Re.NAMES=xh;var Lf=0,Bi=class extends bi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Lf++}),this.uuid=ar(),this.name="",this.type="Material",this.blending=_s,this.side=yi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=_a,this.blendDst=va,this.blendEquation=Ni,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Re(0,0,0),this.blendAlpha=0,this.depthFunc=Hr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=cl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ji,this.stencilZFail=ji,this.stencilZPass=ji,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==_s&&(n.blending=this.blending),this.side!==yi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==_a&&(n.blendSrc=this.blendSrc),this.blendDst!==va&&(n.blendDst=this.blendDst),this.blendEquation!==Ni&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Hr&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==cl&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ji&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ji&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ji&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},jr=class extends Bi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Re(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=nh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Ut=new U,Tr=new Be,Mt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=ll,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=gi,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Tr.fromBufferAttribute(this,t),Tr.applyMatrix3(e),this.setXY(t,Tr.x,Tr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Ut.fromBufferAttribute(this,t),Ut.applyMatrix3(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Ut.fromBufferAttribute(this,t),Ut.applyMatrix4(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ut.fromBufferAttribute(this,t),Ut.applyNormalMatrix(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ut.fromBufferAttribute(this,t),Ut.transformDirection(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Hs(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=un(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Hs(t,this.array)),t}setX(e,t){return this.normalized&&(t=un(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Hs(t,this.array)),t}setY(e,t){return this.normalized&&(t=un(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Hs(t,this.array)),t}setZ(e,t){return this.normalized&&(t=un(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Hs(t,this.array)),t}setW(e,t){return this.normalized&&(t=un(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=un(t,this.array),n=un(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=un(t,this.array),n=un(n,this.array),s=un(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=un(t,this.array),n=un(n,this.array),s=un(s,this.array),r=un(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==ll&&(e.usage=this.usage),e}};var Qr=class extends Mt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var eo=class extends Mt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Ze=class extends Mt{constructor(e,t,n){super(new Float32Array(e),t,n)}};var Df=0,Tn=new lt,ca=new dt,as=new U,xn=new zn,Xs=new zn,Xt=new U,Nt=class i extends bi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Df++}),this.uuid=ar(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(gh(e)?eo:Qr)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ge().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Tn.makeRotationFromQuaternion(e),this.applyMatrix4(Tn),this}rotateX(e){return Tn.makeRotationX(e),this.applyMatrix4(Tn),this}rotateY(e){return Tn.makeRotationY(e),this.applyMatrix4(Tn),this}rotateZ(e){return Tn.makeRotationZ(e),this.applyMatrix4(Tn),this}translate(e,t,n){return Tn.makeTranslation(e,t,n),this.applyMatrix4(Tn),this}scale(e,t,n){return Tn.makeScale(e,t,n),this.applyMatrix4(Tn),this}lookAt(e){return ca.lookAt(e),ca.updateMatrix(),this.applyMatrix4(ca.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(as).negate(),this.translate(as.x,as.y,as.z),this}setFromPoints(e){let t=[];for(let n=0,s=e.length;n<s;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new Ze(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new zn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];xn.setFromBufferAttribute(r),this.morphTargetsRelative?(Xt.addVectors(this.boundingBox.min,xn.min),this.boundingBox.expandByPoint(Xt),Xt.addVectors(this.boundingBox.max,xn.max),this.boundingBox.expandByPoint(Xt)):(this.boundingBox.expandByPoint(xn.min),this.boundingBox.expandByPoint(xn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ii);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new U,1/0);return}if(e){let n=this.boundingSphere.center;if(xn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Xs.setFromBufferAttribute(o),this.morphTargetsRelative?(Xt.addVectors(xn.min,Xs.min),xn.expandByPoint(Xt),Xt.addVectors(xn.max,Xs.max),xn.expandByPoint(Xt)):(xn.expandByPoint(Xs.min),xn.expandByPoint(Xs.max))}xn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Xt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Xt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let h=0,l=o.count;h<l;h++)Xt.fromBufferAttribute(o,h),c&&(as.fromBufferAttribute(e,h),Xt.add(as)),s=Math.max(s,n.distanceToSquared(Xt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.array,s=t.position.array,r=t.normal.array,a=t.uv.array,o=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Mt(new Float32Array(4*o),4));let c=this.getAttribute("tangent").array,h=[],l=[];for(let M=0;M<o;M++)h[M]=new U,l[M]=new U;let u=new U,f=new U,m=new U,g=new Be,x=new Be,p=new Be,d=new U,_=new U;function v(M,N,F){u.fromArray(s,M*3),f.fromArray(s,N*3),m.fromArray(s,F*3),g.fromArray(a,M*2),x.fromArray(a,N*2),p.fromArray(a,F*2),f.sub(u),m.sub(u),x.sub(g),p.sub(g);let q=1/(x.x*p.y-p.x*x.y);isFinite(q)&&(d.copy(f).multiplyScalar(p.y).addScaledVector(m,-x.y).multiplyScalar(q),_.copy(m).multiplyScalar(x.x).addScaledVector(f,-p.x).multiplyScalar(q),h[M].add(d),h[N].add(d),h[F].add(d),l[M].add(_),l[N].add(_),l[F].add(_))}let w=this.groups;w.length===0&&(w=[{start:0,count:n.length}]);for(let M=0,N=w.length;M<N;++M){let F=w[M],q=F.start,I=F.count;for(let k=q,Y=q+I;k<Y;k+=3)v(n[k+0],n[k+1],n[k+2])}let C=new U,b=new U,T=new U,P=new U;function y(M){T.fromArray(r,M*3),P.copy(T);let N=h[M];C.copy(N),C.sub(T.multiplyScalar(T.dot(N))).normalize(),b.crossVectors(P,N);let q=b.dot(l[M])<0?-1:1;c[M*4]=C.x,c[M*4+1]=C.y,c[M*4+2]=C.z,c[M*4+3]=q}for(let M=0,N=w.length;M<N;++M){let F=w[M],q=F.start,I=F.count;for(let k=q,Y=q+I;k<Y;k+=3)y(n[k+0]),y(n[k+1]),y(n[k+2])}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Mt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,m=n.count;f<m;f++)n.setXYZ(f,0,0,0);let s=new U,r=new U,a=new U,o=new U,c=new U,h=new U,l=new U,u=new U;if(e)for(let f=0,m=e.count;f<m;f+=3){let g=e.getX(f+0),x=e.getX(f+1),p=e.getX(f+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,x),a.fromBufferAttribute(t,p),l.subVectors(a,r),u.subVectors(s,r),l.cross(u),o.fromBufferAttribute(n,g),c.fromBufferAttribute(n,x),h.fromBufferAttribute(n,p),o.add(l),c.add(l),h.add(l),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(p,h.x,h.y,h.z)}else for(let f=0,m=t.count;f<m;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),l.subVectors(a,r),u.subVectors(s,r),l.cross(u),n.setXYZ(f+0,l.x,l.y,l.z),n.setXYZ(f+1,l.x,l.y,l.z),n.setXYZ(f+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Xt.fromBufferAttribute(e,t),Xt.normalize(),e.setXYZ(t,Xt.x,Xt.y,Xt.z)}toNonIndexed(){function e(o,c){let h=o.array,l=o.itemSize,u=o.normalized,f=new h.constructor(c.length*l),m=0,g=0;for(let x=0,p=c.length;x<p;x++){o.isInterleavedBufferAttribute?m=c[x]*o.data.stride+o.offset:m=c[x]*l;for(let d=0;d<l;d++)f[g++]=h[m++]}return new Mt(f,l,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],h=e(c,n);t.setAttribute(o,h)}let r=this.morphAttributes;for(let o in r){let c=[],h=r[o];for(let l=0,u=h.length;l<u;l++){let f=h[l],m=e(f,n);c.push(m)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let h=a[o];t.addGroup(h.start,h.count,h.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let h in c)c[h]!==void 0&&(e[h]=c[h]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let h=n[c];e.data.attributes[c]=h.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let h=this.morphAttributes[c],l=[];for(let u=0,f=h.length;u<f;u++){let m=h[u];l.push(m.toJSON(e.data))}l.length>0&&(s[c]=l,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let s=e.attributes;for(let h in s){let l=s[h];this.setAttribute(h,l.clone(t))}let r=e.morphAttributes;for(let h in r){let l=[],u=r[h];for(let f=0,m=u.length;f<m;f++)l.push(u[f].clone(t));this.morphAttributes[h]=l}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let h=0,l=a.length;h<l;h++){let u=a[h];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},wl=new lt,Li=new Ra,Ar=new ii,Sl=new U,cs=new U,ls=new U,hs=new U,la=new U,Rr=new U,Cr=new Be,Pr=new Be,Ir=new Be,El=new U,Tl=new U,Al=new U,Lr=new U,Dr=new U,vt=class extends dt{constructor(e=new Nt,t=new jr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){Rr.set(0,0,0);for(let c=0,h=r.length;c<h;c++){let l=o[c],u=r[c];l!==0&&(la.fromBufferAttribute(u,e),a?Rr.addScaledVector(la,l):Rr.addScaledVector(la.sub(t),l))}t.add(Rr)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ar.copy(n.boundingSphere),Ar.applyMatrix4(r),Li.copy(e.ray).recast(e.near),!(Ar.containsPoint(Li.origin)===!1&&(Li.intersectSphere(Ar,Sl)===null||Li.origin.distanceToSquared(Sl)>(e.far-e.near)**2))&&(wl.copy(r).invert(),Li.copy(e.ray).applyMatrix4(wl),!(n.boundingBox!==null&&Li.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Li)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,h=r.attributes.uv,l=r.attributes.uv1,u=r.attributes.normal,f=r.groups,m=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,x=f.length;g<x;g++){let p=f[g],d=a[p.materialIndex],_=Math.max(p.start,m.start),v=Math.min(o.count,Math.min(p.start+p.count,m.start+m.count));for(let w=_,C=v;w<C;w+=3){let b=o.getX(w),T=o.getX(w+1),P=o.getX(w+2);s=Ur(this,d,e,n,h,l,u,b,T,P),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let g=Math.max(0,m.start),x=Math.min(o.count,m.start+m.count);for(let p=g,d=x;p<d;p+=3){let _=o.getX(p),v=o.getX(p+1),w=o.getX(p+2);s=Ur(this,a,e,n,h,l,u,_,v,w),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let g=0,x=f.length;g<x;g++){let p=f[g],d=a[p.materialIndex],_=Math.max(p.start,m.start),v=Math.min(c.count,Math.min(p.start+p.count,m.start+m.count));for(let w=_,C=v;w<C;w+=3){let b=w,T=w+1,P=w+2;s=Ur(this,d,e,n,h,l,u,b,T,P),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let g=Math.max(0,m.start),x=Math.min(c.count,m.start+m.count);for(let p=g,d=x;p<d;p+=3){let _=p,v=p+1,w=p+2;s=Ur(this,a,e,n,h,l,u,_,v,w),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}};function Uf(i,e,t,n,s,r,a,o){let c;if(e.side===tn?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===yi,o),c===null)return null;Dr.copy(o),Dr.applyMatrix4(i.matrixWorld);let h=t.ray.origin.distanceTo(Dr);return h<t.near||h>t.far?null:{distance:h,point:Dr.clone(),object:i}}function Ur(i,e,t,n,s,r,a,o,c,h){i.getVertexPosition(o,cs),i.getVertexPosition(c,ls),i.getVertexPosition(h,hs);let l=Uf(i,e,t,n,cs,ls,hs,Lr);if(l){s&&(Cr.fromBufferAttribute(s,o),Pr.fromBufferAttribute(s,c),Ir.fromBufferAttribute(s,h),l.uv=ms.getInterpolation(Lr,cs,ls,hs,Cr,Pr,Ir,new Be)),r&&(Cr.fromBufferAttribute(r,o),Pr.fromBufferAttribute(r,c),Ir.fromBufferAttribute(r,h),l.uv1=ms.getInterpolation(Lr,cs,ls,hs,Cr,Pr,Ir,new Be),l.uv2=l.uv1),a&&(El.fromBufferAttribute(a,o),Tl.fromBufferAttribute(a,c),Al.fromBufferAttribute(a,h),l.normal=ms.getInterpolation(Lr,cs,ls,hs,El,Tl,Al,new U),l.normal.dot(n.direction)>0&&l.normal.multiplyScalar(-1));let u={a:o,b:c,c:h,normal:new U,materialIndex:0};ms.getNormal(cs,ls,hs,u.normal),l.face=u}return l}var Hi=class i extends Nt{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],h=[],l=[],u=[],f=0,m=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,s,a,2),g("x","z","y",1,-1,e,n,-t,s,a,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Ze(h,3)),this.setAttribute("normal",new Ze(l,3)),this.setAttribute("uv",new Ze(u,2));function g(x,p,d,_,v,w,C,b,T,P,y){let M=w/T,N=C/P,F=w/2,q=C/2,I=b/2,k=T+1,Y=P+1,j=0,K=0,$=new U;for(let se=0;se<Y;se++){let ce=se*N-q;for(let pe=0;pe<k;pe++){let J=pe*M-F;$[x]=J*_,$[p]=ce*v,$[d]=I,h.push($.x,$.y,$.z),$[x]=0,$[p]=0,$[d]=b>0?1:-1,l.push($.x,$.y,$.z),u.push(pe/T),u.push(1-se/P),j+=1}}for(let se=0;se<P;se++)for(let ce=0;ce<T;ce++){let pe=f+ce+k*se,J=f+ce+k*(se+1),Q=f+(ce+1)+k*(se+1),A=f+(ce+1)+k*se;c.push(pe,J,A),c.push(J,Q,A),K+=6}o.addGroup(m,K,y),m+=K,f+=j}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Ss(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function on(i){let e={};for(let t=0;t<i.length;t++){let n=Ss(i[t]);for(let s in n)e[s]=n[s]}return e}function Nf(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function _h(i){return i.getRenderTarget()===null?i.outputColorSpace:ft.workingColorSpace}var Of={clone:Ss,merge:on},Ff=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,kf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Bt=class extends Bi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ff,this.fragmentShader=kf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ss(e.uniforms),this.uniformsGroups=Nf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},to=class extends dt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new lt,this.projectionMatrix=new lt,this.projectionMatrixInverse=new lt,this.coordinateSystem=ei}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},en=class extends to{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Sa*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(qo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Sa*2*Math.atan(Math.tan(qo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(qo*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,h=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/h,s*=a.width/c,n*=a.height/h}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},us=-90,fs=1,Ca=class extends dt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new en(us,fs,e,t);s.layers=this.layers,this.add(s);let r=new en(us,fs,e,t);r.layers=this.layers,this.add(r);let a=new en(us,fs,e,t);a.layers=this.layers,this.add(a);let o=new en(us,fs,e,t);o.layers=this.layers,this.add(o);let c=new en(us,fs,e,t);c.layers=this.layers,this.add(c);let h=new en(us,fs,e,t);h.layers=this.layers,this.add(h)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let h of t)this.remove(h);if(e===ei)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Yr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let h of t)this.add(h),h.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,h,l]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,h),n.texture.generateMipmaps=x,e.setRenderTarget(n,5,s),e.render(t,l),e.setRenderTarget(u,f,m),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},no=class extends Cn{constructor(e,t,n,s,r,a,o,c,h,l){e=e!==void 0?e:[],t=t!==void 0?t:bs,super(e,t,n,s,r,a,o,c,h,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Pa=class extends ni{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];t.encoding!==void 0&&(Js("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),t.colorSpace=t.encoding===zi?zt:Rn),this.texture=new no(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:An}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Hi(5,5,5),r=new Bt({name:"CubemapFromEquirect",uniforms:Ss(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:tn,blending:xi});r.uniforms.tEquirect.value=t;let a=new vt(s,r),o=t.minFilter;return t.minFilter===js&&(t.minFilter=An),new Ca(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,s){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},ha=new U,zf=new U,Bf=new Ge,Qn=class{constructor(e=new U(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=ha.subVectors(n,t).cross(zf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(ha),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Bf.getNormalMatrix(e),s=this.coplanarPoint(ha).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Di=new ii,Nr=new U,tr=class{constructor(e=new Qn,t=new Qn,n=new Qn,s=new Qn,r=new Qn,a=new Qn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ei){let n=this.planes,s=e.elements,r=s[0],a=s[1],o=s[2],c=s[3],h=s[4],l=s[5],u=s[6],f=s[7],m=s[8],g=s[9],x=s[10],p=s[11],d=s[12],_=s[13],v=s[14],w=s[15];if(n[0].setComponents(c-r,f-h,p-m,w-d).normalize(),n[1].setComponents(c+r,f+h,p+m,w+d).normalize(),n[2].setComponents(c+a,f+l,p+g,w+_).normalize(),n[3].setComponents(c-a,f-l,p-g,w-_).normalize(),n[4].setComponents(c-o,f-u,p-x,w-v).normalize(),t===ei)n[5].setComponents(c+o,f+u,p+x,w+v).normalize();else if(t===Yr)n[5].setComponents(o,u,x,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Di.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Di.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Di)}intersectsSprite(e){return Di.center.set(0,0,0),Di.radius=.7071067811865476,Di.applyMatrix4(e.matrixWorld),this.intersectsSphere(Di)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Nr.x=s.normal.x>0?e.max.x:e.min.x,Nr.y=s.normal.y>0?e.max.y:e.min.y,Nr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Nr)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function vh(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Hf(i,e){let t=e.isWebGL2,n=new WeakMap;function s(h,l){let u=h.array,f=h.usage,m=u.byteLength,g=i.createBuffer();i.bindBuffer(l,g),i.bufferData(l,u,f),h.onUploadCallback();let x;if(u instanceof Float32Array)x=i.FLOAT;else if(u instanceof Uint16Array)if(h.isFloat16BufferAttribute)if(t)x=i.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else x=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)x=i.SHORT;else if(u instanceof Uint32Array)x=i.UNSIGNED_INT;else if(u instanceof Int32Array)x=i.INT;else if(u instanceof Int8Array)x=i.BYTE;else if(u instanceof Uint8Array)x=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)x=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:g,type:x,bytesPerElement:u.BYTES_PER_ELEMENT,version:h.version,size:m}}function r(h,l,u){let f=l.array,m=l._updateRange,g=l.updateRanges;if(i.bindBuffer(u,h),m.count===-1&&g.length===0&&i.bufferSubData(u,0,f),g.length!==0){for(let x=0,p=g.length;x<p;x++){let d=g[x];t?i.bufferSubData(u,d.start*f.BYTES_PER_ELEMENT,f,d.start,d.count):i.bufferSubData(u,d.start*f.BYTES_PER_ELEMENT,f.subarray(d.start,d.start+d.count))}l.clearUpdateRanges()}m.count!==-1&&(t?i.bufferSubData(u,m.offset*f.BYTES_PER_ELEMENT,f,m.offset,m.count):i.bufferSubData(u,m.offset*f.BYTES_PER_ELEMENT,f.subarray(m.offset,m.offset+m.count)),m.count=-1),l.onUploadCallback()}function a(h){return h.isInterleavedBufferAttribute&&(h=h.data),n.get(h)}function o(h){h.isInterleavedBufferAttribute&&(h=h.data);let l=n.get(h);l&&(i.deleteBuffer(l.buffer),n.delete(h))}function c(h,l){if(h.isGLBufferAttribute){let f=n.get(h);(!f||f.version<h.version)&&n.set(h,{buffer:h.buffer,type:h.type,bytesPerElement:h.elementSize,version:h.version});return}h.isInterleavedBufferAttribute&&(h=h.data);let u=n.get(h);if(u===void 0)n.set(h,s(h,l));else if(u.version<h.version){if(u.size!==h.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(u.buffer,h,l),u.version=h.version}}return{get:a,remove:o,update:c}}var Vi=class i extends Nt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),h=o+1,l=c+1,u=e/o,f=t/c,m=[],g=[],x=[],p=[];for(let d=0;d<l;d++){let _=d*f-a;for(let v=0;v<h;v++){let w=v*u-r;g.push(w,-_,0),x.push(0,0,1),p.push(v/o),p.push(1-d/c)}}for(let d=0;d<c;d++)for(let _=0;_<o;_++){let v=_+h*d,w=_+h*(d+1),C=_+1+h*(d+1),b=_+1+h*d;m.push(v,w,b),m.push(w,C,b)}this.setIndex(m),this.setAttribute("position",new Ze(g,3)),this.setAttribute("normal",new Ze(x,3)),this.setAttribute("uv",new Ze(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},Vf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Gf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Wf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Xf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,qf=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,Yf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Zf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Jf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,$f=`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Kf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,jf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Qf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ed=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,td=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,nd=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,id=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#pragma unroll_loop_start
	for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
		plane = clippingPlanes[ i ];
		if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
	}
	#pragma unroll_loop_end
	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
		bool clipped = true;
		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
		}
		#pragma unroll_loop_end
		if ( clipped ) discard;
	#endif
#endif`,sd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,rd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,od=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ad=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,cd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,ld=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,hd=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,ud=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,fd=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,dd=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,pd=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,md=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,gd=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,xd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,_d="gl_FragColor = linearToOutputTexel( gl_FragColor );",vd=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,yd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,bd=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Md=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,wd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Sd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Ed=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Td=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Ad=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Rd=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Cd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Pd=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,Id=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ld=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Dd=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ud=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Nd=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Od=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Fd=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,kd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,zd=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Bd=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Hd=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Vd=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Gd=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Wd=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Xd=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,qd=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Yd=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,Zd=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,Jd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,$d=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Kd=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,jd=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Qd=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ep=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,tp=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,np=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,ip=`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,sp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,rp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,op=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,ap=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,cp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,lp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,hp=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,up=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,fp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,dp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,pp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,mp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,gp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,xp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,_p=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,vp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,yp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,bp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Mp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,wp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );
		#else
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,Sp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Ep=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Tp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Ap=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Rp=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Cp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Pp=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Ip=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Lp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Dp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Up=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color *= toneMappingExposure;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	return color;
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Np=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Op=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Fp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,kp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,zp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Bp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Hp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Vp=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Gp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Wp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Xp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,qp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Zp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,Jp=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,$p=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Kp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,jp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Qp=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,e0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,t0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,n0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,i0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,s0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,r0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,o0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,a0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,c0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,l0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,h0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,u0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,f0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,d0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,p0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,m0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,g0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,x0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,_0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,v0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,y0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Xe={alphahash_fragment:Vf,alphahash_pars_fragment:Gf,alphamap_fragment:Wf,alphamap_pars_fragment:Xf,alphatest_fragment:qf,alphatest_pars_fragment:Yf,aomap_fragment:Zf,aomap_pars_fragment:Jf,batching_pars_vertex:$f,batching_vertex:Kf,begin_vertex:jf,beginnormal_vertex:Qf,bsdfs:ed,iridescence_fragment:td,bumpmap_pars_fragment:nd,clipping_planes_fragment:id,clipping_planes_pars_fragment:sd,clipping_planes_pars_vertex:rd,clipping_planes_vertex:od,color_fragment:ad,color_pars_fragment:cd,color_pars_vertex:ld,color_vertex:hd,common:ud,cube_uv_reflection_fragment:fd,defaultnormal_vertex:dd,displacementmap_pars_vertex:pd,displacementmap_vertex:md,emissivemap_fragment:gd,emissivemap_pars_fragment:xd,colorspace_fragment:_d,colorspace_pars_fragment:vd,envmap_fragment:yd,envmap_common_pars_fragment:bd,envmap_pars_fragment:Md,envmap_pars_vertex:wd,envmap_physical_pars_fragment:Nd,envmap_vertex:Sd,fog_vertex:Ed,fog_pars_vertex:Td,fog_fragment:Ad,fog_pars_fragment:Rd,gradientmap_pars_fragment:Cd,lightmap_fragment:Pd,lightmap_pars_fragment:Id,lights_lambert_fragment:Ld,lights_lambert_pars_fragment:Dd,lights_pars_begin:Ud,lights_toon_fragment:Od,lights_toon_pars_fragment:Fd,lights_phong_fragment:kd,lights_phong_pars_fragment:zd,lights_physical_fragment:Bd,lights_physical_pars_fragment:Hd,lights_fragment_begin:Vd,lights_fragment_maps:Gd,lights_fragment_end:Wd,logdepthbuf_fragment:Xd,logdepthbuf_pars_fragment:qd,logdepthbuf_pars_vertex:Yd,logdepthbuf_vertex:Zd,map_fragment:Jd,map_pars_fragment:$d,map_particle_fragment:Kd,map_particle_pars_fragment:jd,metalnessmap_fragment:Qd,metalnessmap_pars_fragment:ep,morphcolor_vertex:tp,morphnormal_vertex:np,morphtarget_pars_vertex:ip,morphtarget_vertex:sp,normal_fragment_begin:rp,normal_fragment_maps:op,normal_pars_fragment:ap,normal_pars_vertex:cp,normal_vertex:lp,normalmap_pars_fragment:hp,clearcoat_normal_fragment_begin:up,clearcoat_normal_fragment_maps:fp,clearcoat_pars_fragment:dp,iridescence_pars_fragment:pp,opaque_fragment:mp,packing:gp,premultiplied_alpha_fragment:xp,project_vertex:_p,dithering_fragment:vp,dithering_pars_fragment:yp,roughnessmap_fragment:bp,roughnessmap_pars_fragment:Mp,shadowmap_pars_fragment:wp,shadowmap_pars_vertex:Sp,shadowmap_vertex:Ep,shadowmask_pars_fragment:Tp,skinbase_vertex:Ap,skinning_pars_vertex:Rp,skinning_vertex:Cp,skinnormal_vertex:Pp,specularmap_fragment:Ip,specularmap_pars_fragment:Lp,tonemapping_fragment:Dp,tonemapping_pars_fragment:Up,transmission_fragment:Np,transmission_pars_fragment:Op,uv_pars_fragment:Fp,uv_pars_vertex:kp,uv_vertex:zp,worldpos_vertex:Bp,background_vert:Hp,background_frag:Vp,backgroundCube_vert:Gp,backgroundCube_frag:Wp,cube_vert:Xp,cube_frag:qp,depth_vert:Yp,depth_frag:Zp,distanceRGBA_vert:Jp,distanceRGBA_frag:$p,equirect_vert:Kp,equirect_frag:jp,linedashed_vert:Qp,linedashed_frag:e0,meshbasic_vert:t0,meshbasic_frag:n0,meshlambert_vert:i0,meshlambert_frag:s0,meshmatcap_vert:r0,meshmatcap_frag:o0,meshnormal_vert:a0,meshnormal_frag:c0,meshphong_vert:l0,meshphong_frag:h0,meshphysical_vert:u0,meshphysical_frag:f0,meshtoon_vert:d0,meshtoon_frag:p0,points_vert:m0,points_frag:g0,shadow_vert:x0,shadow_frag:_0,sprite_vert:v0,sprite_frag:y0},de={common:{diffuse:{value:new Re(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ge},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ge}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ge}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ge}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ge},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ge},normalScale:{value:new Be(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ge},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ge}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ge}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ge}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Re(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Re(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0},uvTransform:{value:new Ge}},sprite:{diffuse:{value:new Re(16777215)},opacity:{value:1},center:{value:new Be(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ge},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0}}},Gn={basic:{uniforms:on([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.fog]),vertexShader:Xe.meshbasic_vert,fragmentShader:Xe.meshbasic_frag},lambert:{uniforms:on([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.fog,de.lights,{emissive:{value:new Re(0)}}]),vertexShader:Xe.meshlambert_vert,fragmentShader:Xe.meshlambert_frag},phong:{uniforms:on([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.fog,de.lights,{emissive:{value:new Re(0)},specular:{value:new Re(1118481)},shininess:{value:30}}]),vertexShader:Xe.meshphong_vert,fragmentShader:Xe.meshphong_frag},standard:{uniforms:on([de.common,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.roughnessmap,de.metalnessmap,de.fog,de.lights,{emissive:{value:new Re(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag},toon:{uniforms:on([de.common,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.gradientmap,de.fog,de.lights,{emissive:{value:new Re(0)}}]),vertexShader:Xe.meshtoon_vert,fragmentShader:Xe.meshtoon_frag},matcap:{uniforms:on([de.common,de.bumpmap,de.normalmap,de.displacementmap,de.fog,{matcap:{value:null}}]),vertexShader:Xe.meshmatcap_vert,fragmentShader:Xe.meshmatcap_frag},points:{uniforms:on([de.points,de.fog]),vertexShader:Xe.points_vert,fragmentShader:Xe.points_frag},dashed:{uniforms:on([de.common,de.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xe.linedashed_vert,fragmentShader:Xe.linedashed_frag},depth:{uniforms:on([de.common,de.displacementmap]),vertexShader:Xe.depth_vert,fragmentShader:Xe.depth_frag},normal:{uniforms:on([de.common,de.bumpmap,de.normalmap,de.displacementmap,{opacity:{value:1}}]),vertexShader:Xe.meshnormal_vert,fragmentShader:Xe.meshnormal_frag},sprite:{uniforms:on([de.sprite,de.fog]),vertexShader:Xe.sprite_vert,fragmentShader:Xe.sprite_frag},background:{uniforms:{uvTransform:{value:new Ge},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xe.background_vert,fragmentShader:Xe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:Xe.backgroundCube_vert,fragmentShader:Xe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xe.cube_vert,fragmentShader:Xe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xe.equirect_vert,fragmentShader:Xe.equirect_frag},distanceRGBA:{uniforms:on([de.common,de.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xe.distanceRGBA_vert,fragmentShader:Xe.distanceRGBA_frag},shadow:{uniforms:on([de.lights,de.fog,{color:{value:new Re(0)},opacity:{value:1}}]),vertexShader:Xe.shadow_vert,fragmentShader:Xe.shadow_frag}};Gn.physical={uniforms:on([Gn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ge},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ge},clearcoatNormalScale:{value:new Be(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ge},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ge},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ge},sheen:{value:0},sheenColor:{value:new Re(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ge},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ge},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ge},transmissionSamplerSize:{value:new Be},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ge},attenuationDistance:{value:0},attenuationColor:{value:new Re(0)},specularColor:{value:new Re(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ge},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ge},anisotropyVector:{value:new Be},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ge}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag};var Or={r:0,b:0,g:0};function b0(i,e,t,n,s,r,a){let o=new Re(0),c=r===!0?0:1,h,l,u=null,f=0,m=null;function g(p,d){let _=!1,v=d.isScene===!0?d.background:null;v&&v.isTexture&&(v=(d.backgroundBlurriness>0?t:e).get(v)),v===null?x(o,c):v&&v.isColor&&(x(v,1),_=!0);let w=i.xr.getEnvironmentBlendMode();w==="additive"?n.buffers.color.setClear(0,0,0,1,a):w==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||_)&&i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil),v&&(v.isCubeTexture||v.mapping===po)?(l===void 0&&(l=new vt(new Hi(1,1,1),new Bt({name:"BackgroundCubeMaterial",uniforms:Ss(Gn.backgroundCube.uniforms),vertexShader:Gn.backgroundCube.vertexShader,fragmentShader:Gn.backgroundCube.fragmentShader,side:tn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(C,b,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(l)),l.material.uniforms.envMap.value=v,l.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,l.material.uniforms.backgroundBlurriness.value=d.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=d.backgroundIntensity,l.material.toneMapped=ft.getTransfer(v.colorSpace)!==yt,(u!==v||f!==v.version||m!==i.toneMapping)&&(l.material.needsUpdate=!0,u=v,f=v.version,m=i.toneMapping),l.layers.enableAll(),p.unshift(l,l.geometry,l.material,0,0,null)):v&&v.isTexture&&(h===void 0&&(h=new vt(new Vi(2,2),new Bt({name:"BackgroundMaterial",uniforms:Ss(Gn.background.uniforms),vertexShader:Gn.background.vertexShader,fragmentShader:Gn.background.fragmentShader,side:yi,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),Object.defineProperty(h.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(h)),h.material.uniforms.t2D.value=v,h.material.uniforms.backgroundIntensity.value=d.backgroundIntensity,h.material.toneMapped=ft.getTransfer(v.colorSpace)!==yt,v.matrixAutoUpdate===!0&&v.updateMatrix(),h.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||f!==v.version||m!==i.toneMapping)&&(h.material.needsUpdate=!0,u=v,f=v.version,m=i.toneMapping),h.layers.enableAll(),p.unshift(h,h.geometry,h.material,0,0,null))}function x(p,d){p.getRGB(Or,_h(i)),n.buffers.color.setClear(Or.r,Or.g,Or.b,d,a)}return{getClearColor:function(){return o},setClearColor:function(p,d=1){o.set(p),c=d,x(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(p){c=p,x(o,c)},render:g}}function M0(i,e,t,n){let s=i.getParameter(i.MAX_VERTEX_ATTRIBS),r=n.isWebGL2?null:e.get("OES_vertex_array_object"),a=n.isWebGL2||r!==null,o={},c=p(null),h=c,l=!1;function u(I,k,Y,j,K){let $=!1;if(a){let se=x(j,Y,k);h!==se&&(h=se,m(h.object)),$=d(I,j,Y,K),$&&_(I,j,Y,K)}else{let se=k.wireframe===!0;(h.geometry!==j.id||h.program!==Y.id||h.wireframe!==se)&&(h.geometry=j.id,h.program=Y.id,h.wireframe=se,$=!0)}K!==null&&t.update(K,i.ELEMENT_ARRAY_BUFFER),($||l)&&(l=!1,P(I,k,Y,j),K!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(K).buffer))}function f(){return n.isWebGL2?i.createVertexArray():r.createVertexArrayOES()}function m(I){return n.isWebGL2?i.bindVertexArray(I):r.bindVertexArrayOES(I)}function g(I){return n.isWebGL2?i.deleteVertexArray(I):r.deleteVertexArrayOES(I)}function x(I,k,Y){let j=Y.wireframe===!0,K=o[I.id];K===void 0&&(K={},o[I.id]=K);let $=K[k.id];$===void 0&&($={},K[k.id]=$);let se=$[j];return se===void 0&&(se=p(f()),$[j]=se),se}function p(I){let k=[],Y=[],j=[];for(let K=0;K<s;K++)k[K]=0,Y[K]=0,j[K]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:Y,attributeDivisors:j,object:I,attributes:{},index:null}}function d(I,k,Y,j){let K=h.attributes,$=k.attributes,se=0,ce=Y.getAttributes();for(let pe in ce)if(ce[pe].location>=0){let Q=K[pe],A=$[pe];if(A===void 0&&(pe==="instanceMatrix"&&I.instanceMatrix&&(A=I.instanceMatrix),pe==="instanceColor"&&I.instanceColor&&(A=I.instanceColor)),Q===void 0||Q.attribute!==A||A&&Q.data!==A.data)return!0;se++}return h.attributesNum!==se||h.index!==j}function _(I,k,Y,j){let K={},$=k.attributes,se=0,ce=Y.getAttributes();for(let pe in ce)if(ce[pe].location>=0){let Q=$[pe];Q===void 0&&(pe==="instanceMatrix"&&I.instanceMatrix&&(Q=I.instanceMatrix),pe==="instanceColor"&&I.instanceColor&&(Q=I.instanceColor));let A={};A.attribute=Q,Q&&Q.data&&(A.data=Q.data),K[pe]=A,se++}h.attributes=K,h.attributesNum=se,h.index=j}function v(){let I=h.newAttributes;for(let k=0,Y=I.length;k<Y;k++)I[k]=0}function w(I){C(I,0)}function C(I,k){let Y=h.newAttributes,j=h.enabledAttributes,K=h.attributeDivisors;Y[I]=1,j[I]===0&&(i.enableVertexAttribArray(I),j[I]=1),K[I]!==k&&((n.isWebGL2?i:e.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](I,k),K[I]=k)}function b(){let I=h.newAttributes,k=h.enabledAttributes;for(let Y=0,j=k.length;Y<j;Y++)k[Y]!==I[Y]&&(i.disableVertexAttribArray(Y),k[Y]=0)}function T(I,k,Y,j,K,$,se){se===!0?i.vertexAttribIPointer(I,k,Y,K,$):i.vertexAttribPointer(I,k,Y,j,K,$)}function P(I,k,Y,j){if(n.isWebGL2===!1&&(I.isInstancedMesh||j.isInstancedBufferGeometry)&&e.get("ANGLE_instanced_arrays")===null)return;v();let K=j.attributes,$=Y.getAttributes(),se=k.defaultAttributeValues;for(let ce in $){let pe=$[ce];if(pe.location>=0){let J=K[ce];if(J===void 0&&(ce==="instanceMatrix"&&I.instanceMatrix&&(J=I.instanceMatrix),ce==="instanceColor"&&I.instanceColor&&(J=I.instanceColor)),J!==void 0){let Q=J.normalized,A=J.itemSize,L=t.get(J);if(L===void 0)continue;let W=L.buffer,ee=L.type,ue=L.bytesPerElement,le=n.isWebGL2===!0&&(ee===i.INT||ee===i.UNSIGNED_INT||J.gpuType===sh);if(J.isInterleavedBufferAttribute){let Ce=J.data,H=Ce.stride,mt=J.offset;if(Ce.isInstancedInterleavedBuffer){for(let Ae=0;Ae<pe.locationSize;Ae++)C(pe.location+Ae,Ce.meshPerAttribute);I.isInstancedMesh!==!0&&j._maxInstanceCount===void 0&&(j._maxInstanceCount=Ce.meshPerAttribute*Ce.count)}else for(let Ae=0;Ae<pe.locationSize;Ae++)w(pe.location+Ae);i.bindBuffer(i.ARRAY_BUFFER,W);for(let Ae=0;Ae<pe.locationSize;Ae++)T(pe.location+Ae,A/pe.locationSize,ee,Q,H*ue,(mt+A/pe.locationSize*Ae)*ue,le)}else{if(J.isInstancedBufferAttribute){for(let Ce=0;Ce<pe.locationSize;Ce++)C(pe.location+Ce,J.meshPerAttribute);I.isInstancedMesh!==!0&&j._maxInstanceCount===void 0&&(j._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let Ce=0;Ce<pe.locationSize;Ce++)w(pe.location+Ce);i.bindBuffer(i.ARRAY_BUFFER,W);for(let Ce=0;Ce<pe.locationSize;Ce++)T(pe.location+Ce,A/pe.locationSize,ee,Q,A*ue,A/pe.locationSize*Ce*ue,le)}}else if(se!==void 0){let Q=se[ce];if(Q!==void 0)switch(Q.length){case 2:i.vertexAttrib2fv(pe.location,Q);break;case 3:i.vertexAttrib3fv(pe.location,Q);break;case 4:i.vertexAttrib4fv(pe.location,Q);break;default:i.vertexAttrib1fv(pe.location,Q)}}}}b()}function y(){F();for(let I in o){let k=o[I];for(let Y in k){let j=k[Y];for(let K in j)g(j[K].object),delete j[K];delete k[Y]}delete o[I]}}function M(I){if(o[I.id]===void 0)return;let k=o[I.id];for(let Y in k){let j=k[Y];for(let K in j)g(j[K].object),delete j[K];delete k[Y]}delete o[I.id]}function N(I){for(let k in o){let Y=o[k];if(Y[I.id]===void 0)continue;let j=Y[I.id];for(let K in j)g(j[K].object),delete j[K];delete Y[I.id]}}function F(){q(),l=!0,h!==c&&(h=c,m(h.object))}function q(){c.geometry=null,c.program=null,c.wireframe=!1}return{setup:u,reset:F,resetDefaultState:q,dispose:y,releaseStatesOfGeometry:M,releaseStatesOfProgram:N,initAttributes:v,enableAttribute:w,disableUnusedAttributes:b}}function w0(i,e,t,n){let s=n.isWebGL2,r;function a(l){r=l}function o(l,u){i.drawArrays(r,l,u),t.update(u,r,1)}function c(l,u,f){if(f===0)return;let m,g;if(s)m=i,g="drawArraysInstanced";else if(m=e.get("ANGLE_instanced_arrays"),g="drawArraysInstancedANGLE",m===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[g](r,l,u,f),t.update(u,r,f)}function h(l,u,f){if(f===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let g=0;g<f;g++)this.render(l[g],u[g]);else{m.multiDrawArraysWEBGL(r,l,0,u,0,f);let g=0;for(let x=0;x<f;x++)g+=u[x];t.update(g,r,1)}}this.setMode=a,this.render=o,this.renderInstances=c,this.renderMultiDraw=h}function S0(i,e,t){let n;function s(){if(n!==void 0)return n;if(e.has("EXT_texture_filter_anisotropic")===!0){let T=e.get("EXT_texture_filter_anisotropic");n=i.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(T){if(T==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let a=typeof WebGL2RenderingContext<"u"&&i.constructor.name==="WebGL2RenderingContext",o=t.precision!==void 0?t.precision:"highp",c=r(o);c!==o&&(console.warn("THREE.WebGLRenderer:",o,"not supported, using",c,"instead."),o=c);let h=a||e.has("WEBGL_draw_buffers"),l=t.logarithmicDepthBuffer===!0,u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),f=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),x=i.getParameter(i.MAX_VERTEX_ATTRIBS),p=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),d=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),v=f>0,w=a||e.has("OES_texture_float"),C=v&&w,b=a?i.getParameter(i.MAX_SAMPLES):0;return{isWebGL2:a,drawBuffers:h,getMaxAnisotropy:s,getMaxPrecision:r,precision:o,logarithmicDepthBuffer:l,maxTextures:u,maxVertexTextures:f,maxTextureSize:m,maxCubemapSize:g,maxAttributes:x,maxVertexUniforms:p,maxVaryings:d,maxFragmentUniforms:_,vertexTextures:v,floatFragmentTextures:w,floatVertexTextures:C,maxSamples:b}}function E0(i){let e=this,t=null,n=0,s=!1,r=!1,a=new Qn,o=new Ge,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let m=u.length!==0||f||n!==0||s;return s=f,n=u.length,m},this.beginShadows=function(){r=!0,l(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=l(u,f,0)},this.setState=function(u,f,m){let g=u.clippingPlanes,x=u.clipIntersection,p=u.clipShadows,d=i.get(u);if(!s||g===null||g.length===0||r&&!p)r?l(null):h();else{let _=r?0:n,v=_*4,w=d.clippingState||null;c.value=w,w=l(g,f,v,m);for(let C=0;C!==v;++C)w[C]=t[C];d.clippingState=w,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=_}};function h(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function l(u,f,m,g){let x=u!==null?u.length:0,p=null;if(x!==0){if(p=c.value,g!==!0||p===null){let d=m+x*4,_=f.matrixWorldInverse;o.getNormalMatrix(_),(p===null||p.length<d)&&(p=new Float32Array(d));for(let v=0,w=m;v!==x;++v,w+=4)a.copy(u[v]).applyMatrix4(_,o),a.normal.toArray(p,w),p[w+3]=a.constant}c.value=p,c.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,p}}function T0(i){let e=new WeakMap;function t(a,o){return o===ya?a.mapping=bs:o===ba&&(a.mapping=Ms),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===ya||o===ba)if(e.has(a)){let c=e.get(a).texture;return t(c,a.mapping)}else{let c=a.image;if(c&&c.height>0){let h=new Pa(c.height/2);return h.fromEquirectangularTexture(i,a),e.set(a,h),a.addEventListener("dispose",s),t(h.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let c=e.get(o);c!==void 0&&(e.delete(o),c.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var io=class extends to{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let h=(this.right-this.left)/this.view.fullWidth/this.zoom,l=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=h*this.view.offsetX,a=r+h*this.view.width,o-=l*this.view.offsetY,c=o-l*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},gs=4,Rl=[.125,.215,.35,.446,.526,.582],Oi=20,ua=new io,Cl=new Re,fa=null,da=0,pa=0,Ui=(1+Math.sqrt(5))/2,ds=1/Ui,Pl=[new U(1,1,1),new U(-1,1,1),new U(1,1,-1),new U(-1,1,-1),new U(0,Ui,ds),new U(0,Ui,-ds),new U(ds,0,Ui),new U(-ds,0,Ui),new U(Ui,ds,0),new U(-Ui,ds,0)],so=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){fa=this._renderer.getRenderTarget(),da=this._renderer.getActiveCubeFace(),pa=this._renderer.getActiveMipmapLevel(),this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,n,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Dl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ll(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(fa,da,pa),e.scissorTest=!1,Fr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===bs||e.mapping===Ms?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),fa=this._renderer.getRenderTarget(),da=this._renderer.getActiveCubeFace(),pa=this._renderer.getActiveMipmapLevel();let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:An,minFilter:An,generateMipmaps:!1,type:Qs,format:kn,colorSpace:ti,depthBuffer:!1},s=Il(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Il(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=A0(r)),this._blurMaterial=R0(r,e,t)}return s}_compileMaterial(e){let t=new vt(this._lodPlanes[0],e);this._renderer.compile(t,ua)}_sceneToCubeUV(e,t,n,s){let o=new en(90,1,t,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],l=this._renderer,u=l.autoClear,f=l.toneMapping;l.getClearColor(Cl),l.toneMapping=_i,l.autoClear=!1;let m=new jr({name:"PMREM.Background",side:tn,depthWrite:!1,depthTest:!1}),g=new vt(new Hi,m),x=!1,p=e.background;p?p.isColor&&(m.color.copy(p),e.background=null,x=!0):(m.color.copy(Cl),x=!0);for(let d=0;d<6;d++){let _=d%3;_===0?(o.up.set(0,c[d],0),o.lookAt(h[d],0,0)):_===1?(o.up.set(0,0,c[d]),o.lookAt(0,h[d],0)):(o.up.set(0,c[d],0),o.lookAt(0,0,h[d]));let v=this._cubeSize;Fr(s,_*v,d>2?v:0,v,v),l.setRenderTarget(s),x&&l.render(g,o),l.render(e,o)}g.geometry.dispose(),g.material.dispose(),l.toneMapping=f,l.autoClear=u,e.background=p}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===bs||e.mapping===Ms;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Dl()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ll());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new vt(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;let c=this._cubeSize;Fr(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(a,ua)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){let r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=Pl[(s-1)%Pl.length];this._blur(e,s-1,s,r,a)}t.autoClear=n}_blur(e,t,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){let c=this._renderer,h=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let l=3,u=new vt(this._lodPlanes[s],h),f=h.uniforms,m=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*m):2*Math.PI/(2*Oi-1),x=r/g,p=isFinite(r)?1+Math.floor(l*x):Oi;p>Oi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Oi}`);let d=[],_=0;for(let T=0;T<Oi;++T){let P=T/x,y=Math.exp(-P*P/2);d.push(y),T===0?_+=y:T<p&&(_+=2*y)}for(let T=0;T<d.length;T++)d[T]=d[T]/_;f.envMap.value=e.texture,f.samples.value=p,f.weights.value=d,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:v}=this;f.dTheta.value=g,f.mipInt.value=v-n;let w=this._sizeLods[s],C=3*w*(s>v-gs?s-v+gs:0),b=4*(this._cubeSize-w);Fr(t,C,b,3*w,2*w),c.setRenderTarget(t),c.render(u,ua)}};function A0(i){let e=[],t=[],n=[],s=i,r=i-gs+1+Rl.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);t.push(o);let c=1/o;a>i-gs?c=Rl[a-i+gs-1]:a===0&&(c=0),n.push(c);let h=1/(o-2),l=-h,u=1+h,f=[l,l,u,l,u,u,l,l,u,u,l,u],m=6,g=6,x=3,p=2,d=1,_=new Float32Array(x*g*m),v=new Float32Array(p*g*m),w=new Float32Array(d*g*m);for(let b=0;b<m;b++){let T=b%3*2/3-1,P=b>2?0:-1,y=[T,P,0,T+2/3,P,0,T+2/3,P+1,0,T,P,0,T+2/3,P+1,0,T,P+1,0];_.set(y,x*g*b),v.set(f,p*g*b);let M=[b,b,b,b,b,b];w.set(M,d*g*b)}let C=new Nt;C.setAttribute("position",new Mt(_,x)),C.setAttribute("uv",new Mt(v,p)),C.setAttribute("faceIndex",new Mt(w,d)),e.push(C),s>gs&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Il(i,e,t){let n=new ni(i,e,t);return n.texture.mapping=po,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Fr(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function R0(i,e,t){let n=new Float32Array(Oi),s=new U(0,1,0);return new Bt({name:"SphericalGaussianBlur",defines:{n:Oi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:cc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:xi,depthTest:!1,depthWrite:!1})}function Ll(){return new Bt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:cc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:xi,depthTest:!1,depthWrite:!1})}function Dl(){return new Bt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:cc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:xi,depthTest:!1,depthWrite:!1})}function cc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function C0(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){let c=o.mapping,h=c===ya||c===ba,l=c===bs||c===Ms;if(h||l)if(o.isRenderTargetTexture&&o.needsPMREMUpdate===!0){o.needsPMREMUpdate=!1;let u=e.get(o);return t===null&&(t=new so(i)),u=h?t.fromEquirectangular(o,u):t.fromCubemap(o,u),e.set(o,u),u.texture}else{if(e.has(o))return e.get(o).texture;{let u=o.image;if(h&&u&&u.height>0||l&&u&&s(u)){t===null&&(t=new so(i));let f=h?t.fromEquirectangular(o):t.fromCubemap(o);return e.set(o,f),o.addEventListener("dispose",r),f.texture}else return null}}}return o}function s(o){let c=0,h=6;for(let l=0;l<h;l++)o[l]!==void 0&&c++;return c===h}function r(o){let c=o.target;c.removeEventListener("dispose",r);let h=e.get(c);h!==void 0&&(e.delete(c),h.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function P0(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(n){n.isWebGL2?(t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance")):(t("WEBGL_depth_texture"),t("OES_texture_float"),t("OES_texture_half_float"),t("OES_texture_half_float_linear"),t("OES_standard_derivatives"),t("OES_element_index_uint"),t("OES_vertex_array_object"),t("ANGLE_instanced_arrays")),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture")},get:function(n){let s=t(n);return s===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function I0(i,e,t,n){let s={},r=new WeakMap;function a(u){let f=u.target;f.index!==null&&e.remove(f.index);for(let g in f.attributes)e.remove(f.attributes[g]);for(let g in f.morphAttributes){let x=f.morphAttributes[g];for(let p=0,d=x.length;p<d;p++)e.remove(x[p])}f.removeEventListener("dispose",a),delete s[f.id];let m=r.get(f);m&&(e.remove(m),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(u,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,t.memory.geometries++),f}function c(u){let f=u.attributes;for(let g in f)e.update(f[g],i.ARRAY_BUFFER);let m=u.morphAttributes;for(let g in m){let x=m[g];for(let p=0,d=x.length;p<d;p++)e.update(x[p],i.ARRAY_BUFFER)}}function h(u){let f=[],m=u.index,g=u.attributes.position,x=0;if(m!==null){let _=m.array;x=m.version;for(let v=0,w=_.length;v<w;v+=3){let C=_[v+0],b=_[v+1],T=_[v+2];f.push(C,b,b,T,T,C)}}else if(g!==void 0){let _=g.array;x=g.version;for(let v=0,w=_.length/3-1;v<w;v+=3){let C=v+0,b=v+1,T=v+2;f.push(C,b,b,T,T,C)}}else return;let p=new(gh(f)?eo:Qr)(f,1);p.version=x;let d=r.get(u);d&&e.remove(d),r.set(u,p)}function l(u){let f=r.get(u);if(f){let m=u.index;m!==null&&f.version<m.version&&h(u)}else h(u);return r.get(u)}return{get:o,update:c,getWireframeAttribute:l}}function L0(i,e,t,n){let s=n.isWebGL2,r;function a(m){r=m}let o,c;function h(m){o=m.type,c=m.bytesPerElement}function l(m,g){i.drawElements(r,g,o,m*c),t.update(g,r,1)}function u(m,g,x){if(x===0)return;let p,d;if(s)p=i,d="drawElementsInstanced";else if(p=e.get("ANGLE_instanced_arrays"),d="drawElementsInstancedANGLE",p===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}p[d](r,g,o,m*c,x),t.update(g,r,x)}function f(m,g,x){if(x===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let d=0;d<x;d++)this.render(m[d]/c,g[d]);else{p.multiDrawElementsWEBGL(r,g,0,o,m,0,x);let d=0;for(let _=0;_<x;_++)d+=g[_];t.update(d,r,1)}}this.setMode=a,this.setIndex=h,this.render=l,this.renderInstances=u,this.renderMultiDraw=f}function D0(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function U0(i,e){return i[0]-e[0]}function N0(i,e){return Math.abs(e[1])-Math.abs(i[1])}function O0(i,e,t){let n={},s=new Float32Array(8),r=new WeakMap,a=new _t,o=[];for(let h=0;h<8;h++)o[h]=[h,0];function c(h,l,u){let f=h.morphTargetInfluences;if(e.isWebGL2===!0){let m=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,g=m!==void 0?m.length:0,x=r.get(l);if(x===void 0||x.count!==g){let I=function(){F.dispose(),r.delete(l),l.removeEventListener("dispose",I)};x!==void 0&&x.texture.dispose();let _=l.morphAttributes.position!==void 0,v=l.morphAttributes.normal!==void 0,w=l.morphAttributes.color!==void 0,C=l.morphAttributes.position||[],b=l.morphAttributes.normal||[],T=l.morphAttributes.color||[],P=0;_===!0&&(P=1),v===!0&&(P=2),w===!0&&(P=3);let y=l.attributes.position.count*P,M=1;y>e.maxTextureSize&&(M=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);let N=new Float32Array(y*M*4*g),F=new $r(N,y,M,g);F.type=gi,F.needsUpdate=!0;let q=P*4;for(let k=0;k<g;k++){let Y=C[k],j=b[k],K=T[k],$=y*M*4*k;for(let se=0;se<Y.count;se++){let ce=se*q;_===!0&&(a.fromBufferAttribute(Y,se),N[$+ce+0]=a.x,N[$+ce+1]=a.y,N[$+ce+2]=a.z,N[$+ce+3]=0),v===!0&&(a.fromBufferAttribute(j,se),N[$+ce+4]=a.x,N[$+ce+5]=a.y,N[$+ce+6]=a.z,N[$+ce+7]=0),w===!0&&(a.fromBufferAttribute(K,se),N[$+ce+8]=a.x,N[$+ce+9]=a.y,N[$+ce+10]=a.z,N[$+ce+11]=K.itemSize===4?a.w:1)}}x={count:g,texture:F,size:new Be(y,M)},r.set(l,x),l.addEventListener("dispose",I)}let p=0;for(let _=0;_<f.length;_++)p+=f[_];let d=l.morphTargetsRelative?1:1-p;u.getUniforms().setValue(i,"morphTargetBaseInfluence",d),u.getUniforms().setValue(i,"morphTargetInfluences",f),u.getUniforms().setValue(i,"morphTargetsTexture",x.texture,t),u.getUniforms().setValue(i,"morphTargetsTextureSize",x.size)}else{let m=f===void 0?0:f.length,g=n[l.id];if(g===void 0||g.length!==m){g=[];for(let v=0;v<m;v++)g[v]=[v,0];n[l.id]=g}for(let v=0;v<m;v++){let w=g[v];w[0]=v,w[1]=f[v]}g.sort(N0);for(let v=0;v<8;v++)v<m&&g[v][1]?(o[v][0]=g[v][0],o[v][1]=g[v][1]):(o[v][0]=Number.MAX_SAFE_INTEGER,o[v][1]=0);o.sort(U0);let x=l.morphAttributes.position,p=l.morphAttributes.normal,d=0;for(let v=0;v<8;v++){let w=o[v],C=w[0],b=w[1];C!==Number.MAX_SAFE_INTEGER&&b?(x&&l.getAttribute("morphTarget"+v)!==x[C]&&l.setAttribute("morphTarget"+v,x[C]),p&&l.getAttribute("morphNormal"+v)!==p[C]&&l.setAttribute("morphNormal"+v,p[C]),s[v]=b,d+=b):(x&&l.hasAttribute("morphTarget"+v)===!0&&l.deleteAttribute("morphTarget"+v),p&&l.hasAttribute("morphNormal"+v)===!0&&l.deleteAttribute("morphNormal"+v),s[v]=0)}let _=l.morphTargetsRelative?1:1-d;u.getUniforms().setValue(i,"morphTargetBaseInfluence",_),u.getUniforms().setValue(i,"morphTargetInfluences",s)}}return{update:c}}function F0(i,e,t,n){let s=new WeakMap;function r(c){let h=n.render.frame,l=c.geometry,u=e.get(c,l);if(s.get(u)!==h&&(e.update(u),s.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),s.get(c)!==h&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==h&&(f.update(),s.set(f,h))}return u}function a(){s=new WeakMap}function o(c){let h=c.target;h.removeEventListener("dispose",o),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:r,dispose:a}}var ro=class extends Cn{constructor(e,t,n,s,r,a,o,c,h,l){if(l=l!==void 0?l:ki,l!==ki&&l!==ws)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&l===ki&&(n=mi),n===void 0&&l===ws&&(n=Fi),super(null,s,r,a,o,c,l,n,h),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:an,this.minFilter=c!==void 0?c:an,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},yh=new Cn,bh=new ro(1,1);bh.compareFunction=mh;var Mh=new $r,wh=new Aa,Sh=new no,Ul=[],Nl=[],Ol=new Float32Array(16),Fl=new Float32Array(9),kl=new Float32Array(4);function Rs(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Ul[s];if(r===void 0&&(r=new Float32Array(s),Ul[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Ht(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Vt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function go(i,e){let t=Nl[e];t===void 0&&(t=new Int32Array(e),Nl[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function k0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function z0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ht(t,e))return;i.uniform2fv(this.addr,e),Vt(t,e)}}function B0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Ht(t,e))return;i.uniform3fv(this.addr,e),Vt(t,e)}}function H0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ht(t,e))return;i.uniform4fv(this.addr,e),Vt(t,e)}}function V0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Ht(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Vt(t,e)}else{if(Ht(t,n))return;kl.set(n),i.uniformMatrix2fv(this.addr,!1,kl),Vt(t,n)}}function G0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Ht(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Vt(t,e)}else{if(Ht(t,n))return;Fl.set(n),i.uniformMatrix3fv(this.addr,!1,Fl),Vt(t,n)}}function W0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Ht(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Vt(t,e)}else{if(Ht(t,n))return;Ol.set(n),i.uniformMatrix4fv(this.addr,!1,Ol),Vt(t,n)}}function X0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function q0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ht(t,e))return;i.uniform2iv(this.addr,e),Vt(t,e)}}function Y0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ht(t,e))return;i.uniform3iv(this.addr,e),Vt(t,e)}}function Z0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ht(t,e))return;i.uniform4iv(this.addr,e),Vt(t,e)}}function J0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function $0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ht(t,e))return;i.uniform2uiv(this.addr,e),Vt(t,e)}}function K0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ht(t,e))return;i.uniform3uiv(this.addr,e),Vt(t,e)}}function j0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ht(t,e))return;i.uniform4uiv(this.addr,e),Vt(t,e)}}function Q0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r=this.type===i.SAMPLER_2D_SHADOW?bh:yh;t.setTexture2D(e||r,s)}function em(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||wh,s)}function tm(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Sh,s)}function nm(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Mh,s)}function im(i){switch(i){case 5126:return k0;case 35664:return z0;case 35665:return B0;case 35666:return H0;case 35674:return V0;case 35675:return G0;case 35676:return W0;case 5124:case 35670:return X0;case 35667:case 35671:return q0;case 35668:case 35672:return Y0;case 35669:case 35673:return Z0;case 5125:return J0;case 36294:return $0;case 36295:return K0;case 36296:return j0;case 35678:case 36198:case 36298:case 36306:case 35682:return Q0;case 35679:case 36299:case 36307:return em;case 35680:case 36300:case 36308:case 36293:return tm;case 36289:case 36303:case 36311:case 36292:return nm}}function sm(i,e){i.uniform1fv(this.addr,e)}function rm(i,e){let t=Rs(e,this.size,2);i.uniform2fv(this.addr,t)}function om(i,e){let t=Rs(e,this.size,3);i.uniform3fv(this.addr,t)}function am(i,e){let t=Rs(e,this.size,4);i.uniform4fv(this.addr,t)}function cm(i,e){let t=Rs(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function lm(i,e){let t=Rs(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function hm(i,e){let t=Rs(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function um(i,e){i.uniform1iv(this.addr,e)}function fm(i,e){i.uniform2iv(this.addr,e)}function dm(i,e){i.uniform3iv(this.addr,e)}function pm(i,e){i.uniform4iv(this.addr,e)}function mm(i,e){i.uniform1uiv(this.addr,e)}function gm(i,e){i.uniform2uiv(this.addr,e)}function xm(i,e){i.uniform3uiv(this.addr,e)}function _m(i,e){i.uniform4uiv(this.addr,e)}function vm(i,e,t){let n=this.cache,s=e.length,r=go(t,s);Ht(n,r)||(i.uniform1iv(this.addr,r),Vt(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||yh,r[a])}function ym(i,e,t){let n=this.cache,s=e.length,r=go(t,s);Ht(n,r)||(i.uniform1iv(this.addr,r),Vt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||wh,r[a])}function bm(i,e,t){let n=this.cache,s=e.length,r=go(t,s);Ht(n,r)||(i.uniform1iv(this.addr,r),Vt(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||Sh,r[a])}function Mm(i,e,t){let n=this.cache,s=e.length,r=go(t,s);Ht(n,r)||(i.uniform1iv(this.addr,r),Vt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Mh,r[a])}function wm(i){switch(i){case 5126:return sm;case 35664:return rm;case 35665:return om;case 35666:return am;case 35674:return cm;case 35675:return lm;case 35676:return hm;case 5124:case 35670:return um;case 35667:case 35671:return fm;case 35668:case 35672:return dm;case 35669:case 35673:return pm;case 5125:return mm;case 36294:return gm;case 36295:return xm;case 36296:return _m;case 35678:case 36198:case 36298:case 36306:case 35682:return vm;case 35679:case 36299:case 36307:return ym;case 35680:case 36300:case 36308:case 36293:return bm;case 36289:case 36303:case 36311:case 36292:return Mm}}var Ia=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=im(t.type)}},La=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=wm(t.type)}},Da=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},ma=/(\w+)(\])?(\[|\.)?/g;function zl(i,e){i.seq.push(e),i.map[e.id]=e}function Sm(i,e,t){let n=i.name,s=n.length;for(ma.lastIndex=0;;){let r=ma.exec(n),a=ma.lastIndex,o=r[1],c=r[2]==="]",h=r[3];if(c&&(o=o|0),h===void 0||h==="["&&a+2===s){zl(t,h===void 0?new Ia(o,i,e):new La(o,i,e));break}else{let u=t.map[o];u===void 0&&(u=new Da(o),zl(t,u)),t=u}}}var ys=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);Sm(r,a,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function Bl(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Em=37297,Tm=0;function Am(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}function Rm(i){let e=ft.getPrimaries(ft.workingColorSpace),t=ft.getPrimaries(i),n;switch(e===t?n="":e===qr&&t===Xr?n="LinearDisplayP3ToLinearSRGB":e===Xr&&t===qr&&(n="LinearSRGBToLinearDisplayP3"),i){case ti:case mo:return[n,"LinearTransferOETF"];case zt:case ac:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function Hl(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+Am(i.getShaderSource(e),a)}else return s}function Cm(i,e){let t=Rm(e);return`vec4 ${i}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function Pm(i,e){let t;switch(e){case Zu:t="Linear";break;case Ju:t="Reinhard";break;case $u:t="OptimizedCineon";break;case rc:t="ACESFilmic";break;case ju:t="AgX";break;case Ku:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function Im(i){return[i.extensionDerivatives||i.envMapCubeUVHeight||i.bumpMap||i.normalMapTangentSpace||i.clearcoatNormalMap||i.flatShading||i.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(i.extensionFragDepth||i.logarithmicDepthBuffer)&&i.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",i.extensionDrawBuffers&&i.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(i.extensionShaderTextureLOD||i.envMap||i.transmission)&&i.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(xs).join(`
`)}function Lm(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(xs).join(`
`)}function Dm(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Um(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function xs(i){return i!==""}function Vl(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Gl(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Nm=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ua(i){return i.replace(Nm,Fm)}var Om=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function Fm(i,e){let t=Xe[e];if(t===void 0){let n=Om.get(e);if(n!==void 0)t=Xe[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Ua(t)}var km=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Wl(i){return i.replace(km,zm)}function zm(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Xl(i){let e="precision "+i.precision+` float;
precision `+i.precision+" int;";return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Bm(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===th?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===tc?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===jn&&(e="SHADOWMAP_TYPE_VSM"),e}function Hm(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case bs:case Ms:e="ENVMAP_TYPE_CUBE";break;case po:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Vm(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Ms&&(e="ENVMAP_MODE_REFRACTION"),e}function Gm(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case nh:e="ENVMAP_BLENDING_MULTIPLY";break;case qu:e="ENVMAP_BLENDING_MIX";break;case Yu:e="ENVMAP_BLENDING_ADD";break}return e}function Wm(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Xm(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=Bm(t),h=Hm(t),l=Vm(t),u=Gm(t),f=Wm(t),m=t.isWebGL2?"":Im(t),g=Lm(t),x=Dm(r),p=s.createProgram(),d,_,v=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(xs).join(`
`),d.length>0&&(d+=`
`),_=[m,"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(xs).join(`
`),_.length>0&&(_+=`
`)):(d=[Xl(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors&&t.isWebGL2?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(xs).join(`
`),_=[m,Xl(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.envMap?"#define "+l:"",t.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==_i?"#define TONE_MAPPING":"",t.toneMapping!==_i?Xe.tonemapping_pars_fragment:"",t.toneMapping!==_i?Pm("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Xe.colorspace_pars_fragment,Cm("linearToOutputTexel",t.outputColorSpace),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(xs).join(`
`)),a=Ua(a),a=Vl(a,t),a=Gl(a,t),o=Ua(o),o=Vl(o,t),o=Gl(o,t),a=Wl(a),o=Wl(o),t.isWebGL2&&t.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,d=[g,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+d,_=["precision mediump sampler2DArray;","#define varying in",t.glslVersion===hl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===hl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+_);let w=v+d+a,C=v+_+o,b=Bl(s,s.VERTEX_SHADER,w),T=Bl(s,s.FRAGMENT_SHADER,C);s.attachShader(p,b),s.attachShader(p,T),t.index0AttributeName!==void 0?s.bindAttribLocation(p,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function P(F){if(i.debug.checkShaderErrors){let q=s.getProgramInfoLog(p).trim(),I=s.getShaderInfoLog(b).trim(),k=s.getShaderInfoLog(T).trim(),Y=!0,j=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(Y=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,b,T);else{let K=Hl(s,b,"vertex"),$=Hl(s,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Program Info Log: `+q+`
`+K+`
`+$)}else q!==""?console.warn("THREE.WebGLProgram: Program Info Log:",q):(I===""||k==="")&&(j=!1);j&&(F.diagnostics={runnable:Y,programLog:q,vertexShader:{log:I,prefix:d},fragmentShader:{log:k,prefix:_}})}s.deleteShader(b),s.deleteShader(T),y=new ys(s,p),M=Um(s,p)}let y;this.getUniforms=function(){return y===void 0&&P(this),y};let M;this.getAttributes=function(){return M===void 0&&P(this),M};let N=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return N===!1&&(N=s.getProgramParameter(p,Em)),N},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Tm++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=b,this.fragmentShader=T,this}var qm=0,Na=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Oa(e),t.set(e,n)),n}},Oa=class{constructor(e){this.id=qm++,this.code=e,this.usedTimes=0}};function Ym(i,e,t,n,s,r,a){let o=new Kr,c=new Na,h=[],l=s.isWebGL2,u=s.logarithmicDepthBuffer,f=s.vertexTextures,m=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(y){return y===0?"uv":`uv${y}`}function p(y,M,N,F,q){let I=F.fog,k=q.geometry,Y=y.isMeshStandardMaterial?F.environment:null,j=(y.isMeshStandardMaterial?t:e).get(y.envMap||Y),K=j&&j.mapping===po?j.image.height:null,$=g[y.type];y.precision!==null&&(m=s.getMaxPrecision(y.precision),m!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",m,"instead."));let se=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,ce=se!==void 0?se.length:0,pe=0;k.morphAttributes.position!==void 0&&(pe=1),k.morphAttributes.normal!==void 0&&(pe=2),k.morphAttributes.color!==void 0&&(pe=3);let J,Q,A,L;if($){let Ct=Gn[$];J=Ct.vertexShader,Q=Ct.fragmentShader}else J=y.vertexShader,Q=y.fragmentShader,c.update(y),A=c.getVertexShaderID(y),L=c.getFragmentShaderID(y);let W=i.getRenderTarget(),ee=q.isInstancedMesh===!0,ue=q.isBatchedMesh===!0,le=!!y.map,Ce=!!y.matcap,H=!!j,mt=!!y.aoMap,Ae=!!y.lightMap,Fe=!!y.bumpMap,ye=!!y.normalMap,at=!!y.displacementMap,Ve=!!y.emissiveMap,R=!!y.metalnessMap,E=!!y.roughnessMap,G=y.anisotropy>0,oe=y.clearcoat>0,ie=y.iridescence>0,ae=y.sheen>0,Se=y.transmission>0,fe=G&&!!y.anisotropyMap,Me=oe&&!!y.clearcoatMap,Pe=oe&&!!y.clearcoatNormalMap,qe=oe&&!!y.clearcoatRoughnessMap,re=ie&&!!y.iridescenceMap,et=ie&&!!y.iridescenceThicknessMap,Je=ae&&!!y.sheenColorMap,Ne=ae&&!!y.sheenRoughnessMap,Ie=!!y.specularMap,we=!!y.specularColorMap,ke=!!y.specularIntensityMap,it=Se&&!!y.transmissionMap,xt=Se&&!!y.thicknessMap,ze=!!y.gradientMap,he=!!y.alphaMap,D=y.alphaTest>0,me=!!y.alphaHash,_e=!!y.extensions,Oe=!!k.attributes.uv1,Le=!!k.attributes.uv2,st=!!k.attributes.uv3,ot=_i;return y.toneMapped&&(W===null||W.isXRRenderTarget===!0)&&(ot=i.toneMapping),{isWebGL2:l,shaderID:$,shaderType:y.type,shaderName:y.name,vertexShader:J,fragmentShader:Q,defines:y.defines,customVertexShaderID:A,customFragmentShaderID:L,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:m,batching:ue,instancing:ee,instancingColor:ee&&q.instanceColor!==null,supportsVertexTextures:f,outputColorSpace:W===null?i.outputColorSpace:W.isXRRenderTarget===!0?W.texture.colorSpace:ti,map:le,matcap:Ce,envMap:H,envMapMode:H&&j.mapping,envMapCubeUVHeight:K,aoMap:mt,lightMap:Ae,bumpMap:Fe,normalMap:ye,displacementMap:f&&at,emissiveMap:Ve,normalMapObjectSpace:ye&&y.normalMapType===uf,normalMapTangentSpace:ye&&y.normalMapType===fh,metalnessMap:R,roughnessMap:E,anisotropy:G,anisotropyMap:fe,clearcoat:oe,clearcoatMap:Me,clearcoatNormalMap:Pe,clearcoatRoughnessMap:qe,iridescence:ie,iridescenceMap:re,iridescenceThicknessMap:et,sheen:ae,sheenColorMap:Je,sheenRoughnessMap:Ne,specularMap:Ie,specularColorMap:we,specularIntensityMap:ke,transmission:Se,transmissionMap:it,thicknessMap:xt,gradientMap:ze,opaque:y.transparent===!1&&y.blending===_s,alphaMap:he,alphaTest:D,alphaHash:me,combine:y.combine,mapUv:le&&x(y.map.channel),aoMapUv:mt&&x(y.aoMap.channel),lightMapUv:Ae&&x(y.lightMap.channel),bumpMapUv:Fe&&x(y.bumpMap.channel),normalMapUv:ye&&x(y.normalMap.channel),displacementMapUv:at&&x(y.displacementMap.channel),emissiveMapUv:Ve&&x(y.emissiveMap.channel),metalnessMapUv:R&&x(y.metalnessMap.channel),roughnessMapUv:E&&x(y.roughnessMap.channel),anisotropyMapUv:fe&&x(y.anisotropyMap.channel),clearcoatMapUv:Me&&x(y.clearcoatMap.channel),clearcoatNormalMapUv:Pe&&x(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:qe&&x(y.clearcoatRoughnessMap.channel),iridescenceMapUv:re&&x(y.iridescenceMap.channel),iridescenceThicknessMapUv:et&&x(y.iridescenceThicknessMap.channel),sheenColorMapUv:Je&&x(y.sheenColorMap.channel),sheenRoughnessMapUv:Ne&&x(y.sheenRoughnessMap.channel),specularMapUv:Ie&&x(y.specularMap.channel),specularColorMapUv:we&&x(y.specularColorMap.channel),specularIntensityMapUv:ke&&x(y.specularIntensityMap.channel),transmissionMapUv:it&&x(y.transmissionMap.channel),thicknessMapUv:xt&&x(y.thicknessMap.channel),alphaMapUv:he&&x(y.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(ye||G),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,vertexUv1s:Oe,vertexUv2s:Le,vertexUv3s:st,pointsUvs:q.isPoints===!0&&!!k.attributes.uv&&(le||he),fog:!!I,useFog:y.fog===!0,fogExp2:I&&I.isFogExp2,flatShading:y.flatShading===!0,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:u,skinning:q.isSkinnedMesh===!0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:ce,morphTextureStride:pe,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:y.dithering,shadowMapEnabled:i.shadowMap.enabled&&N.length>0,shadowMapType:i.shadowMap.type,toneMapping:ot,useLegacyLights:i._useLegacyLights,decodeVideoTexture:le&&y.map.isVideoTexture===!0&&ft.getTransfer(y.map.colorSpace)===yt,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===Zt,flipSided:y.side===tn,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionDerivatives:_e&&y.extensions.derivatives===!0,extensionFragDepth:_e&&y.extensions.fragDepth===!0,extensionDrawBuffers:_e&&y.extensions.drawBuffers===!0,extensionShaderTextureLOD:_e&&y.extensions.shaderTextureLOD===!0,extensionClipCullDistance:_e&&y.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:l||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:l||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:l||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()}}function d(y){let M=[];if(y.shaderID?M.push(y.shaderID):(M.push(y.customVertexShaderID),M.push(y.customFragmentShaderID)),y.defines!==void 0)for(let N in y.defines)M.push(N),M.push(y.defines[N]);return y.isRawShaderMaterial===!1&&(_(M,y),v(M,y),M.push(i.outputColorSpace)),M.push(y.customProgramCacheKey),M.join()}function _(y,M){y.push(M.precision),y.push(M.outputColorSpace),y.push(M.envMapMode),y.push(M.envMapCubeUVHeight),y.push(M.mapUv),y.push(M.alphaMapUv),y.push(M.lightMapUv),y.push(M.aoMapUv),y.push(M.bumpMapUv),y.push(M.normalMapUv),y.push(M.displacementMapUv),y.push(M.emissiveMapUv),y.push(M.metalnessMapUv),y.push(M.roughnessMapUv),y.push(M.anisotropyMapUv),y.push(M.clearcoatMapUv),y.push(M.clearcoatNormalMapUv),y.push(M.clearcoatRoughnessMapUv),y.push(M.iridescenceMapUv),y.push(M.iridescenceThicknessMapUv),y.push(M.sheenColorMapUv),y.push(M.sheenRoughnessMapUv),y.push(M.specularMapUv),y.push(M.specularColorMapUv),y.push(M.specularIntensityMapUv),y.push(M.transmissionMapUv),y.push(M.thicknessMapUv),y.push(M.combine),y.push(M.fogExp2),y.push(M.sizeAttenuation),y.push(M.morphTargetsCount),y.push(M.morphAttributeCount),y.push(M.numDirLights),y.push(M.numPointLights),y.push(M.numSpotLights),y.push(M.numSpotLightMaps),y.push(M.numHemiLights),y.push(M.numRectAreaLights),y.push(M.numDirLightShadows),y.push(M.numPointLightShadows),y.push(M.numSpotLightShadows),y.push(M.numSpotLightShadowsWithMaps),y.push(M.numLightProbes),y.push(M.shadowMapType),y.push(M.toneMapping),y.push(M.numClippingPlanes),y.push(M.numClipIntersection),y.push(M.depthPacking)}function v(y,M){o.disableAll(),M.isWebGL2&&o.enable(0),M.supportsVertexTextures&&o.enable(1),M.instancing&&o.enable(2),M.instancingColor&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),y.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.skinning&&o.enable(4),M.morphTargets&&o.enable(5),M.morphNormals&&o.enable(6),M.morphColors&&o.enable(7),M.premultipliedAlpha&&o.enable(8),M.shadowMapEnabled&&o.enable(9),M.useLegacyLights&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),y.push(o.mask)}function w(y){let M=g[y.type],N;if(M){let F=Gn[M];N=Of.clone(F.uniforms)}else N=y.uniforms;return N}function C(y,M){let N;for(let F=0,q=h.length;F<q;F++){let I=h[F];if(I.cacheKey===M){N=I,++N.usedTimes;break}}return N===void 0&&(N=new Xm(i,M,y,r),h.push(N)),N}function b(y){if(--y.usedTimes===0){let M=h.indexOf(y);h[M]=h[h.length-1],h.pop(),y.destroy()}}function T(y){c.remove(y)}function P(){c.dispose()}return{getParameters:p,getProgramCacheKey:d,getUniforms:w,acquireProgram:C,releaseProgram:b,releaseShaderCache:T,programs:h,dispose:P}}function Zm(){let i=new WeakMap;function e(r){let a=i.get(r);return a===void 0&&(a={},i.set(r,a)),a}function t(r){i.delete(r)}function n(r,a,o){i.get(r)[a]=o}function s(){i=new WeakMap}return{get:e,remove:t,update:n,dispose:s}}function Jm(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function ql(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Yl(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u,f,m,g,x,p){let d=i[e];return d===void 0?(d={id:u.id,object:u,geometry:f,material:m,groupOrder:g,renderOrder:u.renderOrder,z:x,group:p},i[e]=d):(d.id=u.id,d.object=u,d.geometry=f,d.material=m,d.groupOrder=g,d.renderOrder=u.renderOrder,d.z=x,d.group=p),e++,d}function o(u,f,m,g,x,p){let d=a(u,f,m,g,x,p);m.transmission>0?n.push(d):m.transparent===!0?s.push(d):t.push(d)}function c(u,f,m,g,x,p){let d=a(u,f,m,g,x,p);m.transmission>0?n.unshift(d):m.transparent===!0?s.unshift(d):t.unshift(d)}function h(u,f){t.length>1&&t.sort(u||Jm),n.length>1&&n.sort(f||ql),s.length>1&&s.sort(f||ql)}function l(){for(let u=e,f=i.length;u<f;u++){let m=i[u];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:c,finish:l,sort:h}}function $m(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new Yl,i.set(n,[a])):s>=r.length?(a=new Yl,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function Km(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new U,color:new Re};break;case"SpotLight":t={position:new U,direction:new U,color:new Re,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new U,color:new Re,distance:0,decay:0};break;case"HemisphereLight":t={direction:new U,skyColor:new Re,groundColor:new Re};break;case"RectAreaLight":t={color:new Re,position:new U,halfWidth:new U,halfHeight:new U};break}return i[e.id]=t,t}}}function jm(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be};break;case"SpotLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be};break;case"PointLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Be,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Qm=0;function eg(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function tg(i,e){let t=new Km,n=jm(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)s.probe.push(new U);let r=new U,a=new lt,o=new lt;function c(l,u){let f=0,m=0,g=0;for(let F=0;F<9;F++)s.probe[F].set(0,0,0);let x=0,p=0,d=0,_=0,v=0,w=0,C=0,b=0,T=0,P=0,y=0;l.sort(eg);let M=u===!0?Math.PI:1;for(let F=0,q=l.length;F<q;F++){let I=l[F],k=I.color,Y=I.intensity,j=I.distance,K=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)f+=k.r*Y*M,m+=k.g*Y*M,g+=k.b*Y*M;else if(I.isLightProbe){for(let $=0;$<9;$++)s.probe[$].addScaledVector(I.sh.coefficients[$],Y);y++}else if(I.isDirectionalLight){let $=t.get(I);if($.color.copy(I.color).multiplyScalar(I.intensity*M),I.castShadow){let se=I.shadow,ce=n.get(I);ce.shadowBias=se.bias,ce.shadowNormalBias=se.normalBias,ce.shadowRadius=se.radius,ce.shadowMapSize=se.mapSize,s.directionalShadow[x]=ce,s.directionalShadowMap[x]=K,s.directionalShadowMatrix[x]=I.shadow.matrix,w++}s.directional[x]=$,x++}else if(I.isSpotLight){let $=t.get(I);$.position.setFromMatrixPosition(I.matrixWorld),$.color.copy(k).multiplyScalar(Y*M),$.distance=j,$.coneCos=Math.cos(I.angle),$.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),$.decay=I.decay,s.spot[d]=$;let se=I.shadow;if(I.map&&(s.spotLightMap[T]=I.map,T++,se.updateMatrices(I),I.castShadow&&P++),s.spotLightMatrix[d]=se.matrix,I.castShadow){let ce=n.get(I);ce.shadowBias=se.bias,ce.shadowNormalBias=se.normalBias,ce.shadowRadius=se.radius,ce.shadowMapSize=se.mapSize,s.spotShadow[d]=ce,s.spotShadowMap[d]=K,b++}d++}else if(I.isRectAreaLight){let $=t.get(I);$.color.copy(k).multiplyScalar(Y),$.halfWidth.set(I.width*.5,0,0),$.halfHeight.set(0,I.height*.5,0),s.rectArea[_]=$,_++}else if(I.isPointLight){let $=t.get(I);if($.color.copy(I.color).multiplyScalar(I.intensity*M),$.distance=I.distance,$.decay=I.decay,I.castShadow){let se=I.shadow,ce=n.get(I);ce.shadowBias=se.bias,ce.shadowNormalBias=se.normalBias,ce.shadowRadius=se.radius,ce.shadowMapSize=se.mapSize,ce.shadowCameraNear=se.camera.near,ce.shadowCameraFar=se.camera.far,s.pointShadow[p]=ce,s.pointShadowMap[p]=K,s.pointShadowMatrix[p]=I.shadow.matrix,C++}s.point[p]=$,p++}else if(I.isHemisphereLight){let $=t.get(I);$.skyColor.copy(I.color).multiplyScalar(Y*M),$.groundColor.copy(I.groundColor).multiplyScalar(Y*M),s.hemi[v]=$,v++}}_>0&&(e.isWebGL2?i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=de.LTC_FLOAT_1,s.rectAreaLTC2=de.LTC_FLOAT_2):(s.rectAreaLTC1=de.LTC_HALF_1,s.rectAreaLTC2=de.LTC_HALF_2):i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=de.LTC_FLOAT_1,s.rectAreaLTC2=de.LTC_FLOAT_2):i.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=de.LTC_HALF_1,s.rectAreaLTC2=de.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=f,s.ambient[1]=m,s.ambient[2]=g;let N=s.hash;(N.directionalLength!==x||N.pointLength!==p||N.spotLength!==d||N.rectAreaLength!==_||N.hemiLength!==v||N.numDirectionalShadows!==w||N.numPointShadows!==C||N.numSpotShadows!==b||N.numSpotMaps!==T||N.numLightProbes!==y)&&(s.directional.length=x,s.spot.length=d,s.rectArea.length=_,s.point.length=p,s.hemi.length=v,s.directionalShadow.length=w,s.directionalShadowMap.length=w,s.pointShadow.length=C,s.pointShadowMap.length=C,s.spotShadow.length=b,s.spotShadowMap.length=b,s.directionalShadowMatrix.length=w,s.pointShadowMatrix.length=C,s.spotLightMatrix.length=b+T-P,s.spotLightMap.length=T,s.numSpotLightShadowsWithMaps=P,s.numLightProbes=y,N.directionalLength=x,N.pointLength=p,N.spotLength=d,N.rectAreaLength=_,N.hemiLength=v,N.numDirectionalShadows=w,N.numPointShadows=C,N.numSpotShadows=b,N.numSpotMaps=T,N.numLightProbes=y,s.version=Qm++)}function h(l,u){let f=0,m=0,g=0,x=0,p=0,d=u.matrixWorldInverse;for(let _=0,v=l.length;_<v;_++){let w=l[_];if(w.isDirectionalLight){let C=s.directional[f];C.direction.setFromMatrixPosition(w.matrixWorld),r.setFromMatrixPosition(w.target.matrixWorld),C.direction.sub(r),C.direction.transformDirection(d),f++}else if(w.isSpotLight){let C=s.spot[g];C.position.setFromMatrixPosition(w.matrixWorld),C.position.applyMatrix4(d),C.direction.setFromMatrixPosition(w.matrixWorld),r.setFromMatrixPosition(w.target.matrixWorld),C.direction.sub(r),C.direction.transformDirection(d),g++}else if(w.isRectAreaLight){let C=s.rectArea[x];C.position.setFromMatrixPosition(w.matrixWorld),C.position.applyMatrix4(d),o.identity(),a.copy(w.matrixWorld),a.premultiply(d),o.extractRotation(a),C.halfWidth.set(w.width*.5,0,0),C.halfHeight.set(0,w.height*.5,0),C.halfWidth.applyMatrix4(o),C.halfHeight.applyMatrix4(o),x++}else if(w.isPointLight){let C=s.point[m];C.position.setFromMatrixPosition(w.matrixWorld),C.position.applyMatrix4(d),m++}else if(w.isHemisphereLight){let C=s.hemi[p];C.direction.setFromMatrixPosition(w.matrixWorld),C.direction.transformDirection(d),p++}}}return{setup:c,setupView:h,state:s}}function Zl(i,e){let t=new tg(i,e),n=[],s=[];function r(){n.length=0,s.length=0}function a(u){n.push(u)}function o(u){s.push(u)}function c(u){t.setup(n,u)}function h(u){t.setupView(n,u)}return{init:r,state:{lightsArray:n,shadowsArray:s,lights:t},setupLights:c,setupLightsView:h,pushLight:a,pushShadow:o}}function ng(i,e){let t=new WeakMap;function n(r,a=0){let o=t.get(r),c;return o===void 0?(c=new Zl(i,e),t.set(r,[c])):a>=o.length?(c=new Zl(i,e),o.push(c)):c=o[a],c}function s(){t=new WeakMap}return{get:n,dispose:s}}var Fa=class extends Bi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=lf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ka=class extends Bi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},ig=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,sg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function rg(i,e,t){let n=new tr,s=new Be,r=new Be,a=new _t,o=new Fa({depthPacking:hf}),c=new ka,h={},l=t.maxTextureSize,u={[yi]:tn,[tn]:yi,[Zt]:Zt},f=new Bt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Be},radius:{value:4}},vertexShader:ig,fragmentShader:sg}),m=f.clone();m.defines.HORIZONTAL_PASS=1;let g=new Nt;g.setAttribute("position",new Mt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new vt(g,f),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=th;let d=this.type;this.render=function(b,T,P){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||b.length===0)return;let y=i.getRenderTarget(),M=i.getActiveCubeFace(),N=i.getActiveMipmapLevel(),F=i.state;F.setBlending(xi),F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let q=d!==jn&&this.type===jn,I=d===jn&&this.type!==jn;for(let k=0,Y=b.length;k<Y;k++){let j=b[k],K=j.shadow;if(K===void 0){console.warn("THREE.WebGLShadowMap:",j,"has no shadow.");continue}if(K.autoUpdate===!1&&K.needsUpdate===!1)continue;s.copy(K.mapSize);let $=K.getFrameExtents();if(s.multiply($),r.copy(K.mapSize),(s.x>l||s.y>l)&&(s.x>l&&(r.x=Math.floor(l/$.x),s.x=r.x*$.x,K.mapSize.x=r.x),s.y>l&&(r.y=Math.floor(l/$.y),s.y=r.y*$.y,K.mapSize.y=r.y)),K.map===null||q===!0||I===!0){let ce=this.type!==jn?{minFilter:an,magFilter:an}:{};K.map!==null&&K.map.dispose(),K.map=new ni(s.x,s.y,ce),K.map.texture.name=j.name+".shadowMap",K.camera.updateProjectionMatrix()}i.setRenderTarget(K.map),i.clear();let se=K.getViewportCount();for(let ce=0;ce<se;ce++){let pe=K.getViewport(ce);a.set(r.x*pe.x,r.y*pe.y,r.x*pe.z,r.y*pe.w),F.viewport(a),K.updateMatrices(j,ce),n=K.getFrustum(),w(T,P,K.camera,j,this.type)}K.isPointLightShadow!==!0&&this.type===jn&&_(K,P),K.needsUpdate=!1}d=this.type,p.needsUpdate=!1,i.setRenderTarget(y,M,N)};function _(b,T){let P=e.update(x);f.defines.VSM_SAMPLES!==b.blurSamples&&(f.defines.VSM_SAMPLES=b.blurSamples,m.defines.VSM_SAMPLES=b.blurSamples,f.needsUpdate=!0,m.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new ni(s.x,s.y)),f.uniforms.shadow_pass.value=b.map.texture,f.uniforms.resolution.value=b.mapSize,f.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(T,null,P,f,x,null),m.uniforms.shadow_pass.value=b.mapPass.texture,m.uniforms.resolution.value=b.mapSize,m.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(T,null,P,m,x,null)}function v(b,T,P,y){let M=null,N=P.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(N!==void 0)M=N;else if(M=P.isPointLight===!0?c:o,i.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){let F=M.uuid,q=T.uuid,I=h[F];I===void 0&&(I={},h[F]=I);let k=I[q];k===void 0&&(k=M.clone(),I[q]=k,T.addEventListener("dispose",C)),M=k}if(M.visible=T.visible,M.wireframe=T.wireframe,y===jn?M.side=T.shadowSide!==null?T.shadowSide:T.side:M.side=T.shadowSide!==null?T.shadowSide:u[T.side],M.alphaMap=T.alphaMap,M.alphaTest=T.alphaTest,M.map=T.map,M.clipShadows=T.clipShadows,M.clippingPlanes=T.clippingPlanes,M.clipIntersection=T.clipIntersection,M.displacementMap=T.displacementMap,M.displacementScale=T.displacementScale,M.displacementBias=T.displacementBias,M.wireframeLinewidth=T.wireframeLinewidth,M.linewidth=T.linewidth,P.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let F=i.properties.get(M);F.light=P}return M}function w(b,T,P,y,M){if(b.visible===!1)return;if(b.layers.test(T.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&M===jn)&&(!b.frustumCulled||n.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,b.matrixWorld);let q=e.update(b),I=b.material;if(Array.isArray(I)){let k=q.groups;for(let Y=0,j=k.length;Y<j;Y++){let K=k[Y],$=I[K.materialIndex];if($&&$.visible){let se=v(b,$,y,M);b.onBeforeShadow(i,b,T,P,q,se,K),i.renderBufferDirect(P,null,q,se,b,K),b.onAfterShadow(i,b,T,P,q,se,K)}}}else if(I.visible){let k=v(b,I,y,M);b.onBeforeShadow(i,b,T,P,q,k,null),i.renderBufferDirect(P,null,q,k,b,null),b.onAfterShadow(i,b,T,P,q,k,null)}}let F=b.children;for(let q=0,I=F.length;q<I;q++)w(F[q],T,P,y,M)}function C(b){b.target.removeEventListener("dispose",C);for(let P in h){let y=h[P],M=b.target.uuid;M in y&&(y[M].dispose(),delete y[M])}}}function og(i,e,t){let n=t.isWebGL2;function s(){let D=!1,me=new _t,_e=null,Oe=new _t(0,0,0,0);return{setMask:function(Le){_e!==Le&&!D&&(i.colorMask(Le,Le,Le,Le),_e=Le)},setLocked:function(Le){D=Le},setClear:function(Le,st,ot,Tt,Ct){Ct===!0&&(Le*=Tt,st*=Tt,ot*=Tt),me.set(Le,st,ot,Tt),Oe.equals(me)===!1&&(i.clearColor(Le,st,ot,Tt),Oe.copy(me))},reset:function(){D=!1,_e=null,Oe.set(-1,0,0,0)}}}function r(){let D=!1,me=null,_e=null,Oe=null;return{setTest:function(Le){Le?ue(i.DEPTH_TEST):le(i.DEPTH_TEST)},setMask:function(Le){me!==Le&&!D&&(i.depthMask(Le),me=Le)},setFunc:function(Le){if(_e!==Le){switch(Le){case zu:i.depthFunc(i.NEVER);break;case Bu:i.depthFunc(i.ALWAYS);break;case Hu:i.depthFunc(i.LESS);break;case Hr:i.depthFunc(i.LEQUAL);break;case Vu:i.depthFunc(i.EQUAL);break;case Gu:i.depthFunc(i.GEQUAL);break;case Wu:i.depthFunc(i.GREATER);break;case Xu:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}_e=Le}},setLocked:function(Le){D=Le},setClear:function(Le){Oe!==Le&&(i.clearDepth(Le),Oe=Le)},reset:function(){D=!1,me=null,_e=null,Oe=null}}}function a(){let D=!1,me=null,_e=null,Oe=null,Le=null,st=null,ot=null,Tt=null,Ct=null;return{setTest:function(rt){D||(rt?ue(i.STENCIL_TEST):le(i.STENCIL_TEST))},setMask:function(rt){me!==rt&&!D&&(i.stencilMask(rt),me=rt)},setFunc:function(rt,kt,Sn){(_e!==rt||Oe!==kt||Le!==Sn)&&(i.stencilFunc(rt,kt,Sn),_e=rt,Oe=kt,Le=Sn)},setOp:function(rt,kt,Sn){(st!==rt||ot!==kt||Tt!==Sn)&&(i.stencilOp(rt,kt,Sn),st=rt,ot=kt,Tt=Sn)},setLocked:function(rt){D=rt},setClear:function(rt){Ct!==rt&&(i.clearStencil(rt),Ct=rt)},reset:function(){D=!1,me=null,_e=null,Oe=null,Le=null,st=null,ot=null,Tt=null,Ct=null}}}let o=new s,c=new r,h=new a,l=new WeakMap,u=new WeakMap,f={},m={},g=new WeakMap,x=[],p=null,d=!1,_=null,v=null,w=null,C=null,b=null,T=null,P=null,y=new Re(0,0,0),M=0,N=!1,F=null,q=null,I=null,k=null,Y=null,j=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),K=!1,$=0,se=i.getParameter(i.VERSION);se.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(se)[1]),K=$>=1):se.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(se)[1]),K=$>=2);let ce=null,pe={},J=i.getParameter(i.SCISSOR_BOX),Q=i.getParameter(i.VIEWPORT),A=new _t().fromArray(J),L=new _t().fromArray(Q);function W(D,me,_e,Oe){let Le=new Uint8Array(4),st=i.createTexture();i.bindTexture(D,st),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ot=0;ot<_e;ot++)n&&(D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY)?i.texImage3D(me,0,i.RGBA,1,1,Oe,0,i.RGBA,i.UNSIGNED_BYTE,Le):i.texImage2D(me+ot,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Le);return st}let ee={};ee[i.TEXTURE_2D]=W(i.TEXTURE_2D,i.TEXTURE_2D,1),ee[i.TEXTURE_CUBE_MAP]=W(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(ee[i.TEXTURE_2D_ARRAY]=W(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ee[i.TEXTURE_3D]=W(i.TEXTURE_3D,i.TEXTURE_3D,1,1)),o.setClear(0,0,0,1),c.setClear(1),h.setClear(0),ue(i.DEPTH_TEST),c.setFunc(Hr),Ve(!1),R(Rc),ue(i.CULL_FACE),ye(xi);function ue(D){f[D]!==!0&&(i.enable(D),f[D]=!0)}function le(D){f[D]!==!1&&(i.disable(D),f[D]=!1)}function Ce(D,me){return m[D]!==me?(i.bindFramebuffer(D,me),m[D]=me,n&&(D===i.DRAW_FRAMEBUFFER&&(m[i.FRAMEBUFFER]=me),D===i.FRAMEBUFFER&&(m[i.DRAW_FRAMEBUFFER]=me)),!0):!1}function H(D,me){let _e=x,Oe=!1;if(D)if(_e=g.get(me),_e===void 0&&(_e=[],g.set(me,_e)),D.isWebGLMultipleRenderTargets){let Le=D.texture;if(_e.length!==Le.length||_e[0]!==i.COLOR_ATTACHMENT0){for(let st=0,ot=Le.length;st<ot;st++)_e[st]=i.COLOR_ATTACHMENT0+st;_e.length=Le.length,Oe=!0}}else _e[0]!==i.COLOR_ATTACHMENT0&&(_e[0]=i.COLOR_ATTACHMENT0,Oe=!0);else _e[0]!==i.BACK&&(_e[0]=i.BACK,Oe=!0);Oe&&(t.isWebGL2?i.drawBuffers(_e):e.get("WEBGL_draw_buffers").drawBuffersWEBGL(_e))}function mt(D){return p!==D?(i.useProgram(D),p=D,!0):!1}let Ae={[Ni]:i.FUNC_ADD,[Tu]:i.FUNC_SUBTRACT,[Au]:i.FUNC_REVERSE_SUBTRACT};if(n)Ae[Ic]=i.MIN,Ae[Lc]=i.MAX;else{let D=e.get("EXT_blend_minmax");D!==null&&(Ae[Ic]=D.MIN_EXT,Ae[Lc]=D.MAX_EXT)}let Fe={[Ru]:i.ZERO,[ic]:i.ONE,[Cu]:i.SRC_COLOR,[_a]:i.SRC_ALPHA,[Uu]:i.SRC_ALPHA_SATURATE,[Du]:i.DST_COLOR,[Iu]:i.DST_ALPHA,[Pu]:i.ONE_MINUS_SRC_COLOR,[va]:i.ONE_MINUS_SRC_ALPHA,[sc]:i.ONE_MINUS_DST_COLOR,[Lu]:i.ONE_MINUS_DST_ALPHA,[Nu]:i.CONSTANT_COLOR,[Ou]:i.ONE_MINUS_CONSTANT_COLOR,[Fu]:i.CONSTANT_ALPHA,[ku]:i.ONE_MINUS_CONSTANT_ALPHA};function ye(D,me,_e,Oe,Le,st,ot,Tt,Ct,rt){if(D===xi){d===!0&&(le(i.BLEND),d=!1);return}if(d===!1&&(ue(i.BLEND),d=!0),D!==nc){if(D!==_||rt!==N){if((v!==Ni||b!==Ni)&&(i.blendEquation(i.FUNC_ADD),v=Ni,b=Ni),rt)switch(D){case _s:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Br:i.blendFunc(i.ONE,i.ONE);break;case Cc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Pc:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}else switch(D){case _s:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Br:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Cc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Pc:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}w=null,C=null,T=null,P=null,y.set(0,0,0),M=0,_=D,N=rt}return}Le=Le||me,st=st||_e,ot=ot||Oe,(me!==v||Le!==b)&&(i.blendEquationSeparate(Ae[me],Ae[Le]),v=me,b=Le),(_e!==w||Oe!==C||st!==T||ot!==P)&&(i.blendFuncSeparate(Fe[_e],Fe[Oe],Fe[st],Fe[ot]),w=_e,C=Oe,T=st,P=ot),(Tt.equals(y)===!1||Ct!==M)&&(i.blendColor(Tt.r,Tt.g,Tt.b,Ct),y.copy(Tt),M=Ct),_=D,N=!1}function at(D,me){D.side===Zt?le(i.CULL_FACE):ue(i.CULL_FACE);let _e=D.side===tn;me&&(_e=!_e),Ve(_e),D.blending===_s&&D.transparent===!1?ye(xi):ye(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),c.setFunc(D.depthFunc),c.setTest(D.depthTest),c.setMask(D.depthWrite),o.setMask(D.colorWrite);let Oe=D.stencilWrite;h.setTest(Oe),Oe&&(h.setMask(D.stencilWriteMask),h.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),h.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),G(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?ue(i.SAMPLE_ALPHA_TO_COVERAGE):le(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ve(D){F!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),F=D)}function R(D){D!==Su?(ue(i.CULL_FACE),D!==q&&(D===Rc?i.cullFace(i.BACK):D===Eu?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):le(i.CULL_FACE),q=D}function E(D){D!==I&&(K&&i.lineWidth(D),I=D)}function G(D,me,_e){D?(ue(i.POLYGON_OFFSET_FILL),(k!==me||Y!==_e)&&(i.polygonOffset(me,_e),k=me,Y=_e)):le(i.POLYGON_OFFSET_FILL)}function oe(D){D?ue(i.SCISSOR_TEST):le(i.SCISSOR_TEST)}function ie(D){D===void 0&&(D=i.TEXTURE0+j-1),ce!==D&&(i.activeTexture(D),ce=D)}function ae(D,me,_e){_e===void 0&&(ce===null?_e=i.TEXTURE0+j-1:_e=ce);let Oe=pe[_e];Oe===void 0&&(Oe={type:void 0,texture:void 0},pe[_e]=Oe),(Oe.type!==D||Oe.texture!==me)&&(ce!==_e&&(i.activeTexture(_e),ce=_e),i.bindTexture(D,me||ee[D]),Oe.type=D,Oe.texture=me)}function Se(){let D=pe[ce];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function fe(){try{i.compressedTexImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Me(){try{i.compressedTexImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Pe(){try{i.texSubImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function qe(){try{i.texSubImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function re(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function et(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Je(){try{i.texStorage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Ne(){try{i.texStorage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Ie(){try{i.texImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function we(){try{i.texImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ke(D){A.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),A.copy(D))}function it(D){L.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),L.copy(D))}function xt(D,me){let _e=u.get(me);_e===void 0&&(_e=new WeakMap,u.set(me,_e));let Oe=_e.get(D);Oe===void 0&&(Oe=i.getUniformBlockIndex(me,D.name),_e.set(D,Oe))}function ze(D,me){let Oe=u.get(me).get(D);l.get(me)!==Oe&&(i.uniformBlockBinding(me,Oe,D.__bindingPointIndex),l.set(me,Oe))}function he(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),n===!0&&(i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null)),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),f={},ce=null,pe={},m={},g=new WeakMap,x=[],p=null,d=!1,_=null,v=null,w=null,C=null,b=null,T=null,P=null,y=new Re(0,0,0),M=0,N=!1,F=null,q=null,I=null,k=null,Y=null,A.set(0,0,i.canvas.width,i.canvas.height),L.set(0,0,i.canvas.width,i.canvas.height),o.reset(),c.reset(),h.reset()}return{buffers:{color:o,depth:c,stencil:h},enable:ue,disable:le,bindFramebuffer:Ce,drawBuffers:H,useProgram:mt,setBlending:ye,setMaterial:at,setFlipSided:Ve,setCullFace:R,setLineWidth:E,setPolygonOffset:G,setScissorTest:oe,activeTexture:ie,bindTexture:ae,unbindTexture:Se,compressedTexImage2D:fe,compressedTexImage3D:Me,texImage2D:Ie,texImage3D:we,updateUBOMapping:xt,uniformBlockBinding:ze,texStorage2D:Je,texStorage3D:Ne,texSubImage2D:Pe,texSubImage3D:qe,compressedTexSubImage2D:re,compressedTexSubImage3D:et,scissor:ke,viewport:it,reset:he}}function ag(i,e,t,n,s,r,a){let o=s.isWebGL2,c=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,h=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new WeakMap,u,f=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,E){return m?new OffscreenCanvas(R,E):er("canvas")}function x(R,E,G,oe){let ie=1;if((R.width>oe||R.height>oe)&&(ie=oe/Math.max(R.width,R.height)),ie<1||E===!0)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap){let ae=E?Ea:Math.floor,Se=ae(ie*R.width),fe=ae(ie*R.height);u===void 0&&(u=g(Se,fe));let Me=G?g(Se,fe):u;return Me.width=Se,Me.height=fe,Me.getContext("2d").drawImage(R,0,0,Se,fe),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+R.width+"x"+R.height+") to ("+Se+"x"+fe+")."),Me}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+R.width+"x"+R.height+")."),R;return R}function p(R){return ul(R.width)&&ul(R.height)}function d(R){return o?!1:R.wrapS!==Fn||R.wrapT!==Fn||R.minFilter!==an&&R.minFilter!==An}function _(R,E){return R.generateMipmaps&&E&&R.minFilter!==an&&R.minFilter!==An}function v(R){i.generateMipmap(R)}function w(R,E,G,oe,ie=!1){if(o===!1)return E;if(R!==null){if(i[R]!==void 0)return i[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let ae=E;if(E===i.RED&&(G===i.FLOAT&&(ae=i.R32F),G===i.HALF_FLOAT&&(ae=i.R16F),G===i.UNSIGNED_BYTE&&(ae=i.R8)),E===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(ae=i.R8UI),G===i.UNSIGNED_SHORT&&(ae=i.R16UI),G===i.UNSIGNED_INT&&(ae=i.R32UI),G===i.BYTE&&(ae=i.R8I),G===i.SHORT&&(ae=i.R16I),G===i.INT&&(ae=i.R32I)),E===i.RG&&(G===i.FLOAT&&(ae=i.RG32F),G===i.HALF_FLOAT&&(ae=i.RG16F),G===i.UNSIGNED_BYTE&&(ae=i.RG8)),E===i.RGBA){let Se=ie?Wr:ft.getTransfer(oe);G===i.FLOAT&&(ae=i.RGBA32F),G===i.HALF_FLOAT&&(ae=i.RGBA16F),G===i.UNSIGNED_BYTE&&(ae=Se===yt?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT_4_4_4_4&&(ae=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(ae=i.RGB5_A1)}return(ae===i.R16F||ae===i.R32F||ae===i.RG16F||ae===i.RG32F||ae===i.RGBA16F||ae===i.RGBA32F)&&e.get("EXT_color_buffer_float"),ae}function C(R,E,G){return _(R,G)===!0||R.isFramebufferTexture&&R.minFilter!==an&&R.minFilter!==An?Math.log2(Math.max(E.width,E.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?E.mipmaps.length:1}function b(R){return R===an||R===Dc||R===zo?i.NEAREST:i.LINEAR}function T(R){let E=R.target;E.removeEventListener("dispose",T),y(E),E.isVideoTexture&&l.delete(E)}function P(R){let E=R.target;E.removeEventListener("dispose",P),N(E)}function y(R){let E=n.get(R);if(E.__webglInit===void 0)return;let G=R.source,oe=f.get(G);if(oe){let ie=oe[E.__cacheKey];ie.usedTimes--,ie.usedTimes===0&&M(R),Object.keys(oe).length===0&&f.delete(G)}n.remove(R)}function M(R){let E=n.get(R);i.deleteTexture(E.__webglTexture);let G=R.source,oe=f.get(G);delete oe[E.__cacheKey],a.memory.textures--}function N(R){let E=R.texture,G=n.get(R),oe=n.get(E);if(oe.__webglTexture!==void 0&&(i.deleteTexture(oe.__webglTexture),a.memory.textures--),R.depthTexture&&R.depthTexture.dispose(),R.isWebGLCubeRenderTarget)for(let ie=0;ie<6;ie++){if(Array.isArray(G.__webglFramebuffer[ie]))for(let ae=0;ae<G.__webglFramebuffer[ie].length;ae++)i.deleteFramebuffer(G.__webglFramebuffer[ie][ae]);else i.deleteFramebuffer(G.__webglFramebuffer[ie]);G.__webglDepthbuffer&&i.deleteRenderbuffer(G.__webglDepthbuffer[ie])}else{if(Array.isArray(G.__webglFramebuffer))for(let ie=0;ie<G.__webglFramebuffer.length;ie++)i.deleteFramebuffer(G.__webglFramebuffer[ie]);else i.deleteFramebuffer(G.__webglFramebuffer);if(G.__webglDepthbuffer&&i.deleteRenderbuffer(G.__webglDepthbuffer),G.__webglMultisampledFramebuffer&&i.deleteFramebuffer(G.__webglMultisampledFramebuffer),G.__webglColorRenderbuffer)for(let ie=0;ie<G.__webglColorRenderbuffer.length;ie++)G.__webglColorRenderbuffer[ie]&&i.deleteRenderbuffer(G.__webglColorRenderbuffer[ie]);G.__webglDepthRenderbuffer&&i.deleteRenderbuffer(G.__webglDepthRenderbuffer)}if(R.isWebGLMultipleRenderTargets)for(let ie=0,ae=E.length;ie<ae;ie++){let Se=n.get(E[ie]);Se.__webglTexture&&(i.deleteTexture(Se.__webglTexture),a.memory.textures--),n.remove(E[ie])}n.remove(E),n.remove(R)}let F=0;function q(){F=0}function I(){let R=F;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),F+=1,R}function k(R){let E=[];return E.push(R.wrapS),E.push(R.wrapT),E.push(R.wrapR||0),E.push(R.magFilter),E.push(R.minFilter),E.push(R.anisotropy),E.push(R.internalFormat),E.push(R.format),E.push(R.type),E.push(R.generateMipmaps),E.push(R.premultiplyAlpha),E.push(R.flipY),E.push(R.unpackAlignment),E.push(R.colorSpace),E.join()}function Y(R,E){let G=n.get(R);if(R.isVideoTexture&&at(R),R.isRenderTargetTexture===!1&&R.version>0&&G.__version!==R.version){let oe=R.image;if(oe===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(oe.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{A(G,R,E);return}}t.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+E)}function j(R,E){let G=n.get(R);if(R.version>0&&G.__version!==R.version){A(G,R,E);return}t.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+E)}function K(R,E){let G=n.get(R);if(R.version>0&&G.__version!==R.version){A(G,R,E);return}t.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+E)}function $(R,E){let G=n.get(R);if(R.version>0&&G.__version!==R.version){L(G,R,E);return}t.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+E)}let se={[Ks]:i.REPEAT,[Fn]:i.CLAMP_TO_EDGE,[Ma]:i.MIRRORED_REPEAT},ce={[an]:i.NEAREST,[Dc]:i.NEAREST_MIPMAP_NEAREST,[zo]:i.NEAREST_MIPMAP_LINEAR,[An]:i.LINEAR,[Qu]:i.LINEAR_MIPMAP_NEAREST,[js]:i.LINEAR_MIPMAP_LINEAR},pe={[ff]:i.NEVER,[_f]:i.ALWAYS,[df]:i.LESS,[mh]:i.LEQUAL,[pf]:i.EQUAL,[xf]:i.GEQUAL,[mf]:i.GREATER,[gf]:i.NOTEQUAL};function J(R,E,G){if(G?(i.texParameteri(R,i.TEXTURE_WRAP_S,se[E.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,se[E.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,se[E.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,ce[E.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,ce[E.minFilter])):(i.texParameteri(R,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(R,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,i.CLAMP_TO_EDGE),(E.wrapS!==Fn||E.wrapT!==Fn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),i.texParameteri(R,i.TEXTURE_MAG_FILTER,b(E.magFilter)),i.texParameteri(R,i.TEXTURE_MIN_FILTER,b(E.minFilter)),E.minFilter!==an&&E.minFilter!==An&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),E.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,pe[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){let oe=e.get("EXT_texture_filter_anisotropic");if(E.magFilter===an||E.minFilter!==zo&&E.minFilter!==js||E.type===gi&&e.has("OES_texture_float_linear")===!1||o===!1&&E.type===Qs&&e.has("OES_texture_half_float_linear")===!1)return;(E.anisotropy>1||n.get(E).__currentAnisotropy)&&(i.texParameterf(R,oe.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy)}}function Q(R,E){let G=!1;R.__webglInit===void 0&&(R.__webglInit=!0,E.addEventListener("dispose",T));let oe=E.source,ie=f.get(oe);ie===void 0&&(ie={},f.set(oe,ie));let ae=k(E);if(ae!==R.__cacheKey){ie[ae]===void 0&&(ie[ae]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,G=!0),ie[ae].usedTimes++;let Se=ie[R.__cacheKey];Se!==void 0&&(ie[R.__cacheKey].usedTimes--,Se.usedTimes===0&&M(E)),R.__cacheKey=ae,R.__webglTexture=ie[ae].texture}return G}function A(R,E,G){let oe=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(oe=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&(oe=i.TEXTURE_3D);let ie=Q(R,E),ae=E.source;t.bindTexture(oe,R.__webglTexture,i.TEXTURE0+G);let Se=n.get(ae);if(ae.version!==Se.__version||ie===!0){t.activeTexture(i.TEXTURE0+G);let fe=ft.getPrimaries(ft.workingColorSpace),Me=E.colorSpace===Rn?null:ft.getPrimaries(E.colorSpace),Pe=E.colorSpace===Rn||fe===Me?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Pe);let qe=d(E)&&p(E.image)===!1,re=x(E.image,qe,!1,s.maxTextureSize);re=Ve(E,re);let et=p(re)||o,Je=r.convert(E.format,E.colorSpace),Ne=r.convert(E.type),Ie=w(E.internalFormat,Je,Ne,E.colorSpace,E.isVideoTexture);J(oe,E,et);let we,ke=E.mipmaps,it=o&&E.isVideoTexture!==!0&&Ie!==hh,xt=Se.__version===void 0||ie===!0,ze=C(E,re,et);if(E.isDepthTexture)Ie=i.DEPTH_COMPONENT,o?E.type===gi?Ie=i.DEPTH_COMPONENT32F:E.type===mi?Ie=i.DEPTH_COMPONENT24:E.type===Fi?Ie=i.DEPTH24_STENCIL8:Ie=i.DEPTH_COMPONENT16:E.type===gi&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),E.format===ki&&Ie===i.DEPTH_COMPONENT&&E.type!==oc&&E.type!==mi&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),E.type=mi,Ne=r.convert(E.type)),E.format===ws&&Ie===i.DEPTH_COMPONENT&&(Ie=i.DEPTH_STENCIL,E.type!==Fi&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),E.type=Fi,Ne=r.convert(E.type))),xt&&(it?t.texStorage2D(i.TEXTURE_2D,1,Ie,re.width,re.height):t.texImage2D(i.TEXTURE_2D,0,Ie,re.width,re.height,0,Je,Ne,null));else if(E.isDataTexture)if(ke.length>0&&et){it&&xt&&t.texStorage2D(i.TEXTURE_2D,ze,Ie,ke[0].width,ke[0].height);for(let he=0,D=ke.length;he<D;he++)we=ke[he],it?t.texSubImage2D(i.TEXTURE_2D,he,0,0,we.width,we.height,Je,Ne,we.data):t.texImage2D(i.TEXTURE_2D,he,Ie,we.width,we.height,0,Je,Ne,we.data);E.generateMipmaps=!1}else it?(xt&&t.texStorage2D(i.TEXTURE_2D,ze,Ie,re.width,re.height),t.texSubImage2D(i.TEXTURE_2D,0,0,0,re.width,re.height,Je,Ne,re.data)):t.texImage2D(i.TEXTURE_2D,0,Ie,re.width,re.height,0,Je,Ne,re.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){it&&xt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,ze,Ie,ke[0].width,ke[0].height,re.depth);for(let he=0,D=ke.length;he<D;he++)we=ke[he],E.format!==kn?Je!==null?it?t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,0,we.width,we.height,re.depth,Je,we.data,0,0):t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,he,Ie,we.width,we.height,re.depth,0,we.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):it?t.texSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,0,we.width,we.height,re.depth,Je,Ne,we.data):t.texImage3D(i.TEXTURE_2D_ARRAY,he,Ie,we.width,we.height,re.depth,0,Je,Ne,we.data)}else{it&&xt&&t.texStorage2D(i.TEXTURE_2D,ze,Ie,ke[0].width,ke[0].height);for(let he=0,D=ke.length;he<D;he++)we=ke[he],E.format!==kn?Je!==null?it?t.compressedTexSubImage2D(i.TEXTURE_2D,he,0,0,we.width,we.height,Je,we.data):t.compressedTexImage2D(i.TEXTURE_2D,he,Ie,we.width,we.height,0,we.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):it?t.texSubImage2D(i.TEXTURE_2D,he,0,0,we.width,we.height,Je,Ne,we.data):t.texImage2D(i.TEXTURE_2D,he,Ie,we.width,we.height,0,Je,Ne,we.data)}else if(E.isDataArrayTexture)it?(xt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,ze,Ie,re.width,re.height,re.depth),t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,re.width,re.height,re.depth,Je,Ne,re.data)):t.texImage3D(i.TEXTURE_2D_ARRAY,0,Ie,re.width,re.height,re.depth,0,Je,Ne,re.data);else if(E.isData3DTexture)it?(xt&&t.texStorage3D(i.TEXTURE_3D,ze,Ie,re.width,re.height,re.depth),t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,re.width,re.height,re.depth,Je,Ne,re.data)):t.texImage3D(i.TEXTURE_3D,0,Ie,re.width,re.height,re.depth,0,Je,Ne,re.data);else if(E.isFramebufferTexture){if(xt)if(it)t.texStorage2D(i.TEXTURE_2D,ze,Ie,re.width,re.height);else{let he=re.width,D=re.height;for(let me=0;me<ze;me++)t.texImage2D(i.TEXTURE_2D,me,Ie,he,D,0,Je,Ne,null),he>>=1,D>>=1}}else if(ke.length>0&&et){it&&xt&&t.texStorage2D(i.TEXTURE_2D,ze,Ie,ke[0].width,ke[0].height);for(let he=0,D=ke.length;he<D;he++)we=ke[he],it?t.texSubImage2D(i.TEXTURE_2D,he,0,0,Je,Ne,we):t.texImage2D(i.TEXTURE_2D,he,Ie,Je,Ne,we);E.generateMipmaps=!1}else it?(xt&&t.texStorage2D(i.TEXTURE_2D,ze,Ie,re.width,re.height),t.texSubImage2D(i.TEXTURE_2D,0,0,0,Je,Ne,re)):t.texImage2D(i.TEXTURE_2D,0,Ie,Je,Ne,re);_(E,et)&&v(oe),Se.__version=ae.version,E.onUpdate&&E.onUpdate(E)}R.__version=E.version}function L(R,E,G){if(E.image.length!==6)return;let oe=Q(R,E),ie=E.source;t.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+G);let ae=n.get(ie);if(ie.version!==ae.__version||oe===!0){t.activeTexture(i.TEXTURE0+G);let Se=ft.getPrimaries(ft.workingColorSpace),fe=E.colorSpace===Rn?null:ft.getPrimaries(E.colorSpace),Me=E.colorSpace===Rn||Se===fe?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Me);let Pe=E.isCompressedTexture||E.image[0].isCompressedTexture,qe=E.image[0]&&E.image[0].isDataTexture,re=[];for(let he=0;he<6;he++)!Pe&&!qe?re[he]=x(E.image[he],!1,!0,s.maxCubemapSize):re[he]=qe?E.image[he].image:E.image[he],re[he]=Ve(E,re[he]);let et=re[0],Je=p(et)||o,Ne=r.convert(E.format,E.colorSpace),Ie=r.convert(E.type),we=w(E.internalFormat,Ne,Ie,E.colorSpace),ke=o&&E.isVideoTexture!==!0,it=ae.__version===void 0||oe===!0,xt=C(E,et,Je);J(i.TEXTURE_CUBE_MAP,E,Je);let ze;if(Pe){ke&&it&&t.texStorage2D(i.TEXTURE_CUBE_MAP,xt,we,et.width,et.height);for(let he=0;he<6;he++){ze=re[he].mipmaps;for(let D=0;D<ze.length;D++){let me=ze[D];E.format!==kn?Ne!==null?ke?t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,D,0,0,me.width,me.height,Ne,me.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,D,we,me.width,me.height,0,me.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ke?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,D,0,0,me.width,me.height,Ne,Ie,me.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,D,we,me.width,me.height,0,Ne,Ie,me.data)}}}else{ze=E.mipmaps,ke&&it&&(ze.length>0&&xt++,t.texStorage2D(i.TEXTURE_CUBE_MAP,xt,we,re[0].width,re[0].height));for(let he=0;he<6;he++)if(qe){ke?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,0,0,re[he].width,re[he].height,Ne,Ie,re[he].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,we,re[he].width,re[he].height,0,Ne,Ie,re[he].data);for(let D=0;D<ze.length;D++){let _e=ze[D].image[he].image;ke?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,D+1,0,0,_e.width,_e.height,Ne,Ie,_e.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,D+1,we,_e.width,_e.height,0,Ne,Ie,_e.data)}}else{ke?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,0,0,Ne,Ie,re[he]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,we,Ne,Ie,re[he]);for(let D=0;D<ze.length;D++){let me=ze[D];ke?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,D+1,0,0,Ne,Ie,me.image[he]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+he,D+1,we,Ne,Ie,me.image[he])}}}_(E,Je)&&v(i.TEXTURE_CUBE_MAP),ae.__version=ie.version,E.onUpdate&&E.onUpdate(E)}R.__version=E.version}function W(R,E,G,oe,ie,ae){let Se=r.convert(G.format,G.colorSpace),fe=r.convert(G.type),Me=w(G.internalFormat,Se,fe,G.colorSpace);if(!n.get(E).__hasExternalTextures){let qe=Math.max(1,E.width>>ae),re=Math.max(1,E.height>>ae);ie===i.TEXTURE_3D||ie===i.TEXTURE_2D_ARRAY?t.texImage3D(ie,ae,Me,qe,re,E.depth,0,Se,fe,null):t.texImage2D(ie,ae,Me,qe,re,0,Se,fe,null)}t.bindFramebuffer(i.FRAMEBUFFER,R),ye(E)?c.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,oe,ie,n.get(G).__webglTexture,0,Fe(E)):(ie===i.TEXTURE_2D||ie>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ie<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,oe,ie,n.get(G).__webglTexture,ae),t.bindFramebuffer(i.FRAMEBUFFER,null)}function ee(R,E,G){if(i.bindRenderbuffer(i.RENDERBUFFER,R),E.depthBuffer&&!E.stencilBuffer){let oe=o===!0?i.DEPTH_COMPONENT24:i.DEPTH_COMPONENT16;if(G||ye(E)){let ie=E.depthTexture;ie&&ie.isDepthTexture&&(ie.type===gi?oe=i.DEPTH_COMPONENT32F:ie.type===mi&&(oe=i.DEPTH_COMPONENT24));let ae=Fe(E);ye(E)?c.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ae,oe,E.width,E.height):i.renderbufferStorageMultisample(i.RENDERBUFFER,ae,oe,E.width,E.height)}else i.renderbufferStorage(i.RENDERBUFFER,oe,E.width,E.height);i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.RENDERBUFFER,R)}else if(E.depthBuffer&&E.stencilBuffer){let oe=Fe(E);G&&ye(E)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,oe,i.DEPTH24_STENCIL8,E.width,E.height):ye(E)?c.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,oe,i.DEPTH24_STENCIL8,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,i.DEPTH_STENCIL,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.RENDERBUFFER,R)}else{let oe=E.isWebGLMultipleRenderTargets===!0?E.texture:[E.texture];for(let ie=0;ie<oe.length;ie++){let ae=oe[ie],Se=r.convert(ae.format,ae.colorSpace),fe=r.convert(ae.type),Me=w(ae.internalFormat,Se,fe,ae.colorSpace),Pe=Fe(E);G&&ye(E)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Pe,Me,E.width,E.height):ye(E)?c.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Pe,Me,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,Me,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ue(R,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,R),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(E.depthTexture).__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),Y(E.depthTexture,0);let oe=n.get(E.depthTexture).__webglTexture,ie=Fe(E);if(E.depthTexture.format===ki)ye(E)?c.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,oe,0,ie):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,oe,0);else if(E.depthTexture.format===ws)ye(E)?c.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,oe,0,ie):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,oe,0);else throw new Error("Unknown depthTexture format")}function le(R){let E=n.get(R),G=R.isWebGLCubeRenderTarget===!0;if(R.depthTexture&&!E.__autoAllocateDepthBuffer){if(G)throw new Error("target.depthTexture not supported in Cube render targets");ue(E.__webglFramebuffer,R)}else if(G){E.__webglDepthbuffer=[];for(let oe=0;oe<6;oe++)t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[oe]),E.__webglDepthbuffer[oe]=i.createRenderbuffer(),ee(E.__webglDepthbuffer[oe],R,!1)}else t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer=i.createRenderbuffer(),ee(E.__webglDepthbuffer,R,!1);t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ce(R,E,G){let oe=n.get(R);E!==void 0&&W(oe.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&le(R)}function H(R){let E=R.texture,G=n.get(R),oe=n.get(E);R.addEventListener("dispose",P),R.isWebGLMultipleRenderTargets!==!0&&(oe.__webglTexture===void 0&&(oe.__webglTexture=i.createTexture()),oe.__version=E.version,a.memory.textures++);let ie=R.isWebGLCubeRenderTarget===!0,ae=R.isWebGLMultipleRenderTargets===!0,Se=p(R)||o;if(ie){G.__webglFramebuffer=[];for(let fe=0;fe<6;fe++)if(o&&E.mipmaps&&E.mipmaps.length>0){G.__webglFramebuffer[fe]=[];for(let Me=0;Me<E.mipmaps.length;Me++)G.__webglFramebuffer[fe][Me]=i.createFramebuffer()}else G.__webglFramebuffer[fe]=i.createFramebuffer()}else{if(o&&E.mipmaps&&E.mipmaps.length>0){G.__webglFramebuffer=[];for(let fe=0;fe<E.mipmaps.length;fe++)G.__webglFramebuffer[fe]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(ae)if(s.drawBuffers){let fe=R.texture;for(let Me=0,Pe=fe.length;Me<Pe;Me++){let qe=n.get(fe[Me]);qe.__webglTexture===void 0&&(qe.__webglTexture=i.createTexture(),a.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(o&&R.samples>0&&ye(R)===!1){let fe=ae?E:[E];G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let Me=0;Me<fe.length;Me++){let Pe=fe[Me];G.__webglColorRenderbuffer[Me]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[Me]);let qe=r.convert(Pe.format,Pe.colorSpace),re=r.convert(Pe.type),et=w(Pe.internalFormat,qe,re,Pe.colorSpace,R.isXRRenderTarget===!0),Je=Fe(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,Je,et,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Me,i.RENDERBUFFER,G.__webglColorRenderbuffer[Me])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),ee(G.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ie){t.bindTexture(i.TEXTURE_CUBE_MAP,oe.__webglTexture),J(i.TEXTURE_CUBE_MAP,E,Se);for(let fe=0;fe<6;fe++)if(o&&E.mipmaps&&E.mipmaps.length>0)for(let Me=0;Me<E.mipmaps.length;Me++)W(G.__webglFramebuffer[fe][Me],R,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Me);else W(G.__webglFramebuffer[fe],R,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0);_(E,Se)&&v(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ae){let fe=R.texture;for(let Me=0,Pe=fe.length;Me<Pe;Me++){let qe=fe[Me],re=n.get(qe);t.bindTexture(i.TEXTURE_2D,re.__webglTexture),J(i.TEXTURE_2D,qe,Se),W(G.__webglFramebuffer,R,qe,i.COLOR_ATTACHMENT0+Me,i.TEXTURE_2D,0),_(qe,Se)&&v(i.TEXTURE_2D)}t.unbindTexture()}else{let fe=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(o?fe=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),t.bindTexture(fe,oe.__webglTexture),J(fe,E,Se),o&&E.mipmaps&&E.mipmaps.length>0)for(let Me=0;Me<E.mipmaps.length;Me++)W(G.__webglFramebuffer[Me],R,E,i.COLOR_ATTACHMENT0,fe,Me);else W(G.__webglFramebuffer,R,E,i.COLOR_ATTACHMENT0,fe,0);_(E,Se)&&v(fe),t.unbindTexture()}R.depthBuffer&&le(R)}function mt(R){let E=p(R)||o,G=R.isWebGLMultipleRenderTargets===!0?R.texture:[R.texture];for(let oe=0,ie=G.length;oe<ie;oe++){let ae=G[oe];if(_(ae,E)){let Se=R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,fe=n.get(ae).__webglTexture;t.bindTexture(Se,fe),v(Se),t.unbindTexture()}}}function Ae(R){if(o&&R.samples>0&&ye(R)===!1){let E=R.isWebGLMultipleRenderTargets?R.texture:[R.texture],G=R.width,oe=R.height,ie=i.COLOR_BUFFER_BIT,ae=[],Se=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,fe=n.get(R),Me=R.isWebGLMultipleRenderTargets===!0;if(Me)for(let Pe=0;Pe<E.length;Pe++)t.bindFramebuffer(i.FRAMEBUFFER,fe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,fe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,fe.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,fe.__webglFramebuffer);for(let Pe=0;Pe<E.length;Pe++){ae.push(i.COLOR_ATTACHMENT0+Pe),R.depthBuffer&&ae.push(Se);let qe=fe.__ignoreDepthValues!==void 0?fe.__ignoreDepthValues:!1;if(qe===!1&&(R.depthBuffer&&(ie|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&(ie|=i.STENCIL_BUFFER_BIT)),Me&&i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,fe.__webglColorRenderbuffer[Pe]),qe===!0&&(i.invalidateFramebuffer(i.READ_FRAMEBUFFER,[Se]),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[Se])),Me){let re=n.get(E[Pe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,re,0)}i.blitFramebuffer(0,0,G,oe,0,0,G,oe,ie,i.NEAREST),h&&i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ae)}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Me)for(let Pe=0;Pe<E.length;Pe++){t.bindFramebuffer(i.FRAMEBUFFER,fe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pe,i.RENDERBUFFER,fe.__webglColorRenderbuffer[Pe]);let qe=n.get(E[Pe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,fe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pe,i.TEXTURE_2D,qe,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,fe.__webglMultisampledFramebuffer)}}function Fe(R){return Math.min(s.maxSamples,R.samples)}function ye(R){let E=n.get(R);return o&&R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function at(R){let E=a.render.frame;l.get(R)!==E&&(l.set(R,E),R.update())}function Ve(R,E){let G=R.colorSpace,oe=R.format,ie=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||R.format===wa||G!==ti&&G!==Rn&&(ft.getTransfer(G)===yt?o===!1?e.has("EXT_sRGB")===!0&&oe===kn?(R.format=wa,R.minFilter=An,R.generateMipmaps=!1):E=Zr.sRGBToLinear(E):(oe!==kn||ie!==vi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",G)),E}this.allocateTextureUnit=I,this.resetTextureUnits=q,this.setTexture2D=Y,this.setTexture2DArray=j,this.setTexture3D=K,this.setTextureCube=$,this.rebindTextures=Ce,this.setupRenderTarget=H,this.updateRenderTargetMipmap=mt,this.updateMultisampleRenderTarget=Ae,this.setupDepthRenderbuffer=le,this.setupFrameBufferTexture=W,this.useMultisampledRTT=ye}function cg(i,e,t){let n=t.isWebGL2;function s(r,a=Rn){let o,c=ft.getTransfer(a);if(r===vi)return i.UNSIGNED_BYTE;if(r===rh)return i.UNSIGNED_SHORT_4_4_4_4;if(r===oh)return i.UNSIGNED_SHORT_5_5_5_1;if(r===ef)return i.BYTE;if(r===tf)return i.SHORT;if(r===oc)return i.UNSIGNED_SHORT;if(r===sh)return i.INT;if(r===mi)return i.UNSIGNED_INT;if(r===gi)return i.FLOAT;if(r===Qs)return n?i.HALF_FLOAT:(o=e.get("OES_texture_half_float"),o!==null?o.HALF_FLOAT_OES:null);if(r===nf)return i.ALPHA;if(r===kn)return i.RGBA;if(r===sf)return i.LUMINANCE;if(r===rf)return i.LUMINANCE_ALPHA;if(r===ki)return i.DEPTH_COMPONENT;if(r===ws)return i.DEPTH_STENCIL;if(r===wa)return o=e.get("EXT_sRGB"),o!==null?o.SRGB_ALPHA_EXT:null;if(r===of)return i.RED;if(r===ah)return i.RED_INTEGER;if(r===af)return i.RG;if(r===ch)return i.RG_INTEGER;if(r===lh)return i.RGBA_INTEGER;if(r===Bo||r===Ho||r===Vo||r===Go)if(c===yt)if(o=e.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(r===Bo)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===Ho)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===Vo)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===Go)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=e.get("WEBGL_compressed_texture_s3tc"),o!==null){if(r===Bo)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===Ho)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===Vo)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===Go)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===Uc||r===Nc||r===Oc||r===Fc)if(o=e.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(r===Uc)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===Nc)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===Oc)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===Fc)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===hh)return o=e.get("WEBGL_compressed_texture_etc1"),o!==null?o.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===kc||r===zc)if(o=e.get("WEBGL_compressed_texture_etc"),o!==null){if(r===kc)return c===yt?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(r===zc)return c===yt?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===Bc||r===Hc||r===Vc||r===Gc||r===Wc||r===Xc||r===qc||r===Yc||r===Zc||r===Jc||r===$c||r===Kc||r===jc||r===Qc)if(o=e.get("WEBGL_compressed_texture_astc"),o!==null){if(r===Bc)return c===yt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===Hc)return c===yt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===Vc)return c===yt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===Gc)return c===yt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===Wc)return c===yt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===Xc)return c===yt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===qc)return c===yt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===Yc)return c===yt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===Zc)return c===yt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===Jc)return c===yt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===$c)return c===yt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===Kc)return c===yt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===jc)return c===yt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===Qc)return c===yt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===Wo||r===el||r===tl)if(o=e.get("EXT_texture_compression_bptc"),o!==null){if(r===Wo)return c===yt?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===el)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===tl)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===cf||r===nl||r===il||r===sl)if(o=e.get("EXT_texture_compression_rgtc"),o!==null){if(r===Wo)return o.COMPRESSED_RED_RGTC1_EXT;if(r===nl)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===il)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===sl)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===Fi?n?i.UNSIGNED_INT_24_8:(o=e.get("WEBGL_depth_texture"),o!==null?o.UNSIGNED_INT_24_8_WEBGL:null):i[r]!==void 0?i[r]:null}return{convert:s}}var za=class extends en{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},ct=class extends dt{constructor(){super(),this.isGroup=!0,this.type="Group"}},lg={type:"move"},$s=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ct,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ct,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ct,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,h=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(h&&e.hand){a=!0;for(let x of e.hand.values()){let p=t.getJointPose(x,n),d=this._getHandJoint(h,x);p!==null&&(d.matrix.fromArray(p.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=p.radius),d.visible=p!==null}let l=h.joints["index-finger-tip"],u=h.joints["thumb-tip"],f=l.position.distanceTo(u.position),m=.02,g=.005;h.inputState.pinching&&f>m+g?(h.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!h.inputState.pinching&&f<=m-g&&(h.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(lg)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),h!==null&&(h.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new ct;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Ba=class extends bi{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,h=null,l=null,u=null,f=null,m=null,g=null,x=t.getContextAttributes(),p=null,d=null,_=[],v=[],w=new Be,C=null,b=new en;b.layers.enable(1),b.viewport=new _t;let T=new en;T.layers.enable(2),T.viewport=new _t;let P=[b,T],y=new za;y.layers.enable(1),y.layers.enable(2);let M=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let Q=_[J];return Q===void 0&&(Q=new $s,_[J]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function(J){let Q=_[J];return Q===void 0&&(Q=new $s,_[J]=Q),Q.getGripSpace()},this.getHand=function(J){let Q=_[J];return Q===void 0&&(Q=new $s,_[J]=Q),Q.getHandSpace()};function F(J){let Q=v.indexOf(J.inputSource);if(Q===-1)return;let A=_[Q];A!==void 0&&(A.update(J.inputSource,J.frame,h||a),A.dispatchEvent({type:J.type,data:J.inputSource}))}function q(){s.removeEventListener("select",F),s.removeEventListener("selectstart",F),s.removeEventListener("selectend",F),s.removeEventListener("squeeze",F),s.removeEventListener("squeezestart",F),s.removeEventListener("squeezeend",F),s.removeEventListener("end",q),s.removeEventListener("inputsourceschange",I);for(let J=0;J<_.length;J++){let Q=v[J];Q!==null&&(v[J]=null,_[J].disconnect(Q))}M=null,N=null,e.setRenderTarget(p),m=null,f=null,u=null,s=null,d=null,pe.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(w.width,w.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){r=J,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){o=J,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return h||a},this.setReferenceSpace=function(J){h=J},this.getBaseLayer=function(){return f!==null?f:m},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(J){if(s=J,s!==null){if(p=e.getRenderTarget(),s.addEventListener("select",F),s.addEventListener("selectstart",F),s.addEventListener("selectend",F),s.addEventListener("squeeze",F),s.addEventListener("squeezestart",F),s.addEventListener("squeezeend",F),s.addEventListener("end",q),s.addEventListener("inputsourceschange",I),x.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(w),s.renderState.layers===void 0||e.capabilities.isWebGL2===!1){let Q={antialias:s.renderState.layers===void 0?x.antialias:!0,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,t,Q),s.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),d=new ni(m.framebufferWidth,m.framebufferHeight,{format:kn,type:vi,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil})}else{let Q=null,A=null,L=null;x.depth&&(L=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Q=x.stencil?ws:ki,A=x.stencil?Fi:mi);let W={colorFormat:t.RGBA8,depthFormat:L,scaleFactor:r};u=new XRWebGLBinding(s,t),f=u.createProjectionLayer(W),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),d=new ni(f.textureWidth,f.textureHeight,{format:kn,type:vi,depthTexture:new ro(f.textureWidth,f.textureHeight,A,void 0,void 0,void 0,void 0,void 0,void 0,Q),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0});let ee=e.properties.get(d);ee.__ignoreDepthValues=f.ignoreDepthValues}d.isXRRenderTarget=!0,this.setFoveation(c),h=null,a=await s.requestReferenceSpace(o),pe.setContext(s),pe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function I(J){for(let Q=0;Q<J.removed.length;Q++){let A=J.removed[Q],L=v.indexOf(A);L>=0&&(v[L]=null,_[L].disconnect(A))}for(let Q=0;Q<J.added.length;Q++){let A=J.added[Q],L=v.indexOf(A);if(L===-1){for(let ee=0;ee<_.length;ee++)if(ee>=v.length){v.push(A),L=ee;break}else if(v[ee]===null){v[ee]=A,L=ee;break}if(L===-1)break}let W=_[L];W&&W.connect(A)}}let k=new U,Y=new U;function j(J,Q,A){k.setFromMatrixPosition(Q.matrixWorld),Y.setFromMatrixPosition(A.matrixWorld);let L=k.distanceTo(Y),W=Q.projectionMatrix.elements,ee=A.projectionMatrix.elements,ue=W[14]/(W[10]-1),le=W[14]/(W[10]+1),Ce=(W[9]+1)/W[5],H=(W[9]-1)/W[5],mt=(W[8]-1)/W[0],Ae=(ee[8]+1)/ee[0],Fe=ue*mt,ye=ue*Ae,at=L/(-mt+Ae),Ve=at*-mt;Q.matrixWorld.decompose(J.position,J.quaternion,J.scale),J.translateX(Ve),J.translateZ(at),J.matrixWorld.compose(J.position,J.quaternion,J.scale),J.matrixWorldInverse.copy(J.matrixWorld).invert();let R=ue+at,E=le+at,G=Fe-Ve,oe=ye+(L-Ve),ie=Ce*le/E*R,ae=H*le/E*R;J.projectionMatrix.makePerspective(G,oe,ie,ae,R,E),J.projectionMatrixInverse.copy(J.projectionMatrix).invert()}function K(J,Q){Q===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(Q.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(s===null)return;y.near=T.near=b.near=J.near,y.far=T.far=b.far=J.far,(M!==y.near||N!==y.far)&&(s.updateRenderState({depthNear:y.near,depthFar:y.far}),M=y.near,N=y.far);let Q=J.parent,A=y.cameras;K(y,Q);for(let L=0;L<A.length;L++)K(A[L],Q);A.length===2?j(y,b,T):y.projectionMatrix.copy(b.projectionMatrix),$(J,y,Q)};function $(J,Q,A){A===null?J.matrix.copy(Q.matrixWorld):(J.matrix.copy(A.matrixWorld),J.matrix.invert(),J.matrix.multiply(Q.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(Q.projectionMatrix),J.projectionMatrixInverse.copy(Q.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=Sa*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(f===null&&m===null))return c},this.setFoveation=function(J){c=J,f!==null&&(f.fixedFoveation=J),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=J)};let se=null;function ce(J,Q){if(l=Q.getViewerPose(h||a),g=Q,l!==null){let A=l.views;m!==null&&(e.setRenderTargetFramebuffer(d,m.framebuffer),e.setRenderTarget(d));let L=!1;A.length!==y.cameras.length&&(y.cameras.length=0,L=!0);for(let W=0;W<A.length;W++){let ee=A[W],ue=null;if(m!==null)ue=m.getViewport(ee);else{let Ce=u.getViewSubImage(f,ee);ue=Ce.viewport,W===0&&(e.setRenderTargetTextures(d,Ce.colorTexture,f.ignoreDepthValues?void 0:Ce.depthStencilTexture),e.setRenderTarget(d))}let le=P[W];le===void 0&&(le=new en,le.layers.enable(W),le.viewport=new _t,P[W]=le),le.matrix.fromArray(ee.transform.matrix),le.matrix.decompose(le.position,le.quaternion,le.scale),le.projectionMatrix.fromArray(ee.projectionMatrix),le.projectionMatrixInverse.copy(le.projectionMatrix).invert(),le.viewport.set(ue.x,ue.y,ue.width,ue.height),W===0&&(y.matrix.copy(le.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),L===!0&&y.cameras.push(le)}}for(let A=0;A<_.length;A++){let L=v[A],W=_[A];L!==null&&W!==void 0&&W.update(L,Q,h||a)}se&&se(J,Q),Q.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Q}),g=null}let pe=new vh;pe.setAnimationLoop(ce),this.setAnimationLoop=function(J){se=J},this.dispose=function(){}}};function hg(i,e){function t(p,d){p.matrixAutoUpdate===!0&&p.updateMatrix(),d.value.copy(p.matrix)}function n(p,d){d.color.getRGB(p.fogColor.value,_h(i)),d.isFog?(p.fogNear.value=d.near,p.fogFar.value=d.far):d.isFogExp2&&(p.fogDensity.value=d.density)}function s(p,d,_,v,w){d.isMeshBasicMaterial||d.isMeshLambertMaterial?r(p,d):d.isMeshToonMaterial?(r(p,d),u(p,d)):d.isMeshPhongMaterial?(r(p,d),l(p,d)):d.isMeshStandardMaterial?(r(p,d),f(p,d),d.isMeshPhysicalMaterial&&m(p,d,w)):d.isMeshMatcapMaterial?(r(p,d),g(p,d)):d.isMeshDepthMaterial?r(p,d):d.isMeshDistanceMaterial?(r(p,d),x(p,d)):d.isMeshNormalMaterial?r(p,d):d.isLineBasicMaterial?(a(p,d),d.isLineDashedMaterial&&o(p,d)):d.isPointsMaterial?c(p,d,_,v):d.isSpriteMaterial?h(p,d):d.isShadowMaterial?(p.color.value.copy(d.color),p.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(p,d){p.opacity.value=d.opacity,d.color&&p.diffuse.value.copy(d.color),d.emissive&&p.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(p.map.value=d.map,t(d.map,p.mapTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,t(d.alphaMap,p.alphaMapTransform)),d.bumpMap&&(p.bumpMap.value=d.bumpMap,t(d.bumpMap,p.bumpMapTransform),p.bumpScale.value=d.bumpScale,d.side===tn&&(p.bumpScale.value*=-1)),d.normalMap&&(p.normalMap.value=d.normalMap,t(d.normalMap,p.normalMapTransform),p.normalScale.value.copy(d.normalScale),d.side===tn&&p.normalScale.value.negate()),d.displacementMap&&(p.displacementMap.value=d.displacementMap,t(d.displacementMap,p.displacementMapTransform),p.displacementScale.value=d.displacementScale,p.displacementBias.value=d.displacementBias),d.emissiveMap&&(p.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,p.emissiveMapTransform)),d.specularMap&&(p.specularMap.value=d.specularMap,t(d.specularMap,p.specularMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest);let _=e.get(d).envMap;if(_&&(p.envMap.value=_,p.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=d.reflectivity,p.ior.value=d.ior,p.refractionRatio.value=d.refractionRatio),d.lightMap){p.lightMap.value=d.lightMap;let v=i._useLegacyLights===!0?Math.PI:1;p.lightMapIntensity.value=d.lightMapIntensity*v,t(d.lightMap,p.lightMapTransform)}d.aoMap&&(p.aoMap.value=d.aoMap,p.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,p.aoMapTransform))}function a(p,d){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,d.map&&(p.map.value=d.map,t(d.map,p.mapTransform))}function o(p,d){p.dashSize.value=d.dashSize,p.totalSize.value=d.dashSize+d.gapSize,p.scale.value=d.scale}function c(p,d,_,v){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,p.size.value=d.size*_,p.scale.value=v*.5,d.map&&(p.map.value=d.map,t(d.map,p.uvTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,t(d.alphaMap,p.alphaMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest)}function h(p,d){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,p.rotation.value=d.rotation,d.map&&(p.map.value=d.map,t(d.map,p.mapTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,t(d.alphaMap,p.alphaMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest)}function l(p,d){p.specular.value.copy(d.specular),p.shininess.value=Math.max(d.shininess,1e-4)}function u(p,d){d.gradientMap&&(p.gradientMap.value=d.gradientMap)}function f(p,d){p.metalness.value=d.metalness,d.metalnessMap&&(p.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,p.metalnessMapTransform)),p.roughness.value=d.roughness,d.roughnessMap&&(p.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,p.roughnessMapTransform)),e.get(d).envMap&&(p.envMapIntensity.value=d.envMapIntensity)}function m(p,d,_){p.ior.value=d.ior,d.sheen>0&&(p.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),p.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(p.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,p.sheenColorMapTransform)),d.sheenRoughnessMap&&(p.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,p.sheenRoughnessMapTransform))),d.clearcoat>0&&(p.clearcoat.value=d.clearcoat,p.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(p.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,p.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(p.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===tn&&p.clearcoatNormalScale.value.negate())),d.iridescence>0&&(p.iridescence.value=d.iridescence,p.iridescenceIOR.value=d.iridescenceIOR,p.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(p.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,p.iridescenceMapTransform)),d.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),d.transmission>0&&(p.transmission.value=d.transmission,p.transmissionSamplerMap.value=_.texture,p.transmissionSamplerSize.value.set(_.width,_.height),d.transmissionMap&&(p.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,p.transmissionMapTransform)),p.thickness.value=d.thickness,d.thicknessMap&&(p.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=d.attenuationDistance,p.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(p.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(p.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=d.specularIntensity,p.specularColor.value.copy(d.specularColor),d.specularColorMap&&(p.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,p.specularColorMapTransform)),d.specularIntensityMap&&(p.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,d){d.matcap&&(p.matcap.value=d.matcap)}function x(p,d){let _=e.get(d).light;p.referencePosition.value.setFromMatrixPosition(_.matrixWorld),p.nearDistance.value=_.shadow.camera.near,p.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function ug(i,e,t,n){let s={},r={},a=[],o=t.isWebGL2?i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS):0;function c(_,v){let w=v.program;n.uniformBlockBinding(_,w)}function h(_,v){let w=s[_.id];w===void 0&&(g(_),w=l(_),s[_.id]=w,_.addEventListener("dispose",p));let C=v.program;n.updateUBOMapping(_,C);let b=e.render.frame;r[_.id]!==b&&(f(_),r[_.id]=b)}function l(_){let v=u();_.__bindingPointIndex=v;let w=i.createBuffer(),C=_.__size,b=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,w),i.bufferData(i.UNIFORM_BUFFER,C,b),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,v,w),w}function u(){for(let _=0;_<o;_++)if(a.indexOf(_)===-1)return a.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(_){let v=s[_.id],w=_.uniforms,C=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let b=0,T=w.length;b<T;b++){let P=Array.isArray(w[b])?w[b]:[w[b]];for(let y=0,M=P.length;y<M;y++){let N=P[y];if(m(N,b,y,C)===!0){let F=N.__offset,q=Array.isArray(N.value)?N.value:[N.value],I=0;for(let k=0;k<q.length;k++){let Y=q[k],j=x(Y);typeof Y=="number"||typeof Y=="boolean"?(N.__data[0]=Y,i.bufferSubData(i.UNIFORM_BUFFER,F+I,N.__data)):Y.isMatrix3?(N.__data[0]=Y.elements[0],N.__data[1]=Y.elements[1],N.__data[2]=Y.elements[2],N.__data[3]=0,N.__data[4]=Y.elements[3],N.__data[5]=Y.elements[4],N.__data[6]=Y.elements[5],N.__data[7]=0,N.__data[8]=Y.elements[6],N.__data[9]=Y.elements[7],N.__data[10]=Y.elements[8],N.__data[11]=0):(Y.toArray(N.__data,I),I+=j.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,F,N.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function m(_,v,w,C){let b=_.value,T=v+"_"+w;if(C[T]===void 0)return typeof b=="number"||typeof b=="boolean"?C[T]=b:C[T]=b.clone(),!0;{let P=C[T];if(typeof b=="number"||typeof b=="boolean"){if(P!==b)return C[T]=b,!0}else if(P.equals(b)===!1)return P.copy(b),!0}return!1}function g(_){let v=_.uniforms,w=0,C=16;for(let T=0,P=v.length;T<P;T++){let y=Array.isArray(v[T])?v[T]:[v[T]];for(let M=0,N=y.length;M<N;M++){let F=y[M],q=Array.isArray(F.value)?F.value:[F.value];for(let I=0,k=q.length;I<k;I++){let Y=q[I],j=x(Y),K=w%C;K!==0&&C-K<j.boundary&&(w+=C-K),F.__data=new Float32Array(j.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=w,w+=j.storage}}}let b=w%C;return b>0&&(w+=C-b),_.__size=w,_.__cache={},this}function x(_){let v={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(v.boundary=4,v.storage=4):_.isVector2?(v.boundary=8,v.storage=8):_.isVector3||_.isColor?(v.boundary=16,v.storage=12):_.isVector4?(v.boundary=16,v.storage=16):_.isMatrix3?(v.boundary=48,v.storage=48):_.isMatrix4?(v.boundary=64,v.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),v}function p(_){let v=_.target;v.removeEventListener("dispose",p);let w=a.indexOf(v.__bindingPointIndex);a.splice(w,1),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function d(){for(let _ in s)i.deleteBuffer(s[_]);a=[],s={},r={}}return{bind:c,update:h,dispose:d}}var nr=class{constructor(e={}){let{canvas:t=yf(),context:n=null,depth:s=!0,stencil:r=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:h=!1,powerPreference:l="default",failIfMajorPerformanceCaveat:u=!1}=e;this.isWebGLRenderer=!0;let f;n!==null?f=n.getContextAttributes().alpha:f=a;let m=new Uint32Array(4),g=new Int32Array(4),x=null,p=null,d=[],_=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=zt,this._useLegacyLights=!1,this.toneMapping=_i,this.toneMappingExposure=1;let v=this,w=!1,C=0,b=0,T=null,P=-1,y=null,M=new _t,N=new _t,F=null,q=new Re(0),I=0,k=t.width,Y=t.height,j=1,K=null,$=null,se=new _t(0,0,k,Y),ce=new _t(0,0,k,Y),pe=!1,J=new tr,Q=!1,A=!1,L=null,W=new lt,ee=new Be,ue=new U,le={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function Ce(){return T===null?j:1}let H=n;function mt(S,O){for(let B=0;B<S.length;B++){let X=S[B],V=t.getContext(X,O);if(V!==null)return V}return null}try{let S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:h,powerPreference:l,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r160"),t.addEventListener("webglcontextlost",he,!1),t.addEventListener("webglcontextrestored",D,!1),t.addEventListener("webglcontextcreationerror",me,!1),H===null){let O=["webgl2","webgl","experimental-webgl"];if(v.isWebGL1Renderer===!0&&O.shift(),H=mt(O,S),H===null)throw mt(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&H instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),H.getShaderPrecisionFormat===void 0&&(H.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}let Ae,Fe,ye,at,Ve,R,E,G,oe,ie,ae,Se,fe,Me,Pe,qe,re,et,Je,Ne,Ie,we,ke,it;function xt(){Ae=new P0(H),Fe=new S0(H,Ae,e),Ae.init(Fe),we=new cg(H,Ae,Fe),ye=new og(H,Ae,Fe),at=new D0(H),Ve=new Zm,R=new ag(H,Ae,ye,Ve,Fe,we,at),E=new T0(v),G=new C0(v),oe=new Hf(H,Fe),ke=new M0(H,Ae,oe,Fe),ie=new I0(H,oe,at,ke),ae=new F0(H,ie,oe,at),Je=new O0(H,Fe,R),qe=new E0(Ve),Se=new Ym(v,E,G,Ae,Fe,ke,qe),fe=new hg(v,Ve),Me=new $m,Pe=new ng(Ae,Fe),et=new b0(v,E,G,ye,ae,f,c),re=new rg(v,ae,Fe),it=new ug(H,at,Fe,ye),Ne=new w0(H,Ae,at,Fe),Ie=new L0(H,Ae,at,Fe),at.programs=Se.programs,v.capabilities=Fe,v.extensions=Ae,v.properties=Ve,v.renderLists=Me,v.shadowMap=re,v.state=ye,v.info=at}xt();let ze=new Ba(v,H);this.xr=ze,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let S=Ae.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=Ae.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return j},this.setPixelRatio=function(S){S!==void 0&&(j=S,this.setSize(k,Y,!1))},this.getSize=function(S){return S.set(k,Y)},this.setSize=function(S,O,B=!0){if(ze.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=S,Y=O,t.width=Math.floor(S*j),t.height=Math.floor(O*j),B===!0&&(t.style.width=S+"px",t.style.height=O+"px"),this.setViewport(0,0,S,O)},this.getDrawingBufferSize=function(S){return S.set(k*j,Y*j).floor()},this.setDrawingBufferSize=function(S,O,B){k=S,Y=O,j=B,t.width=Math.floor(S*B),t.height=Math.floor(O*B),this.setViewport(0,0,S,O)},this.getCurrentViewport=function(S){return S.copy(M)},this.getViewport=function(S){return S.copy(se)},this.setViewport=function(S,O,B,X){S.isVector4?se.set(S.x,S.y,S.z,S.w):se.set(S,O,B,X),ye.viewport(M.copy(se).multiplyScalar(j).floor())},this.getScissor=function(S){return S.copy(ce)},this.setScissor=function(S,O,B,X){S.isVector4?ce.set(S.x,S.y,S.z,S.w):ce.set(S,O,B,X),ye.scissor(N.copy(ce).multiplyScalar(j).floor())},this.getScissorTest=function(){return pe},this.setScissorTest=function(S){ye.setScissorTest(pe=S)},this.setOpaqueSort=function(S){K=S},this.setTransparentSort=function(S){$=S},this.getClearColor=function(S){return S.copy(et.getClearColor())},this.setClearColor=function(){et.setClearColor.apply(et,arguments)},this.getClearAlpha=function(){return et.getClearAlpha()},this.setClearAlpha=function(){et.setClearAlpha.apply(et,arguments)},this.clear=function(S=!0,O=!0,B=!0){let X=0;if(S){let V=!1;if(T!==null){let xe=T.texture.format;V=xe===lh||xe===ch||xe===ah}if(V){let xe=T.texture.type,Ee=xe===vi||xe===mi||xe===oc||xe===Fi||xe===rh||xe===oh,De=et.getClearColor(),Ue=et.getClearAlpha(),$e=De.r,We=De.g,Ye=De.b;Ee?(m[0]=$e,m[1]=We,m[2]=Ye,m[3]=Ue,H.clearBufferuiv(H.COLOR,0,m)):(g[0]=$e,g[1]=We,g[2]=Ye,g[3]=Ue,H.clearBufferiv(H.COLOR,0,g))}else X|=H.COLOR_BUFFER_BIT}O&&(X|=H.DEPTH_BUFFER_BIT),B&&(X|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",he,!1),t.removeEventListener("webglcontextrestored",D,!1),t.removeEventListener("webglcontextcreationerror",me,!1),Me.dispose(),Pe.dispose(),Ve.dispose(),E.dispose(),G.dispose(),ae.dispose(),ke.dispose(),it.dispose(),Se.dispose(),ze.dispose(),ze.removeEventListener("sessionstart",Ct),ze.removeEventListener("sessionend",rt),L&&(L.dispose(),L=null),kt.stop()};function he(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),w=!0}function D(){console.log("THREE.WebGLRenderer: Context Restored."),w=!1;let S=at.autoReset,O=re.enabled,B=re.autoUpdate,X=re.needsUpdate,V=re.type;xt(),at.autoReset=S,re.enabled=O,re.autoUpdate=B,re.needsUpdate=X,re.type=V}function me(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function _e(S){let O=S.target;O.removeEventListener("dispose",_e),Oe(O)}function Oe(S){Le(S),Ve.remove(S)}function Le(S){let O=Ve.get(S).programs;O!==void 0&&(O.forEach(function(B){Se.releaseProgram(B)}),S.isShaderMaterial&&Se.releaseShaderCache(S))}this.renderBufferDirect=function(S,O,B,X,V,xe){O===null&&(O=le);let Ee=V.isMesh&&V.matrixWorld.determinant()<0,De=ve(S,O,B,X,V);ye.setMaterial(X,Ee);let Ue=B.index,$e=1;if(X.wireframe===!0){if(Ue=ie.getWireframeAttribute(B),Ue===void 0)return;$e=2}let We=B.drawRange,Ye=B.attributes.position,Pt=We.start*$e,mn=(We.start+We.count)*$e;xe!==null&&(Pt=Math.max(Pt,xe.start*$e),mn=Math.min(mn,(xe.start+xe.count)*$e)),Ue!==null?(Pt=Math.max(Pt,0),mn=Math.min(mn,Ue.count)):Ye!=null&&(Pt=Math.max(Pt,0),mn=Math.min(mn,Ye.count));let Wt=mn-Pt;if(Wt<0||Wt===1/0)return;ke.setup(V,X,De,B,Ue);let qn,St=Ne;if(Ue!==null&&(qn=oe.get(Ue),St=Ie,St.setIndex(qn)),V.isMesh)X.wireframe===!0?(ye.setLineWidth(X.wireframeLinewidth*Ce()),St.setMode(H.LINES)):St.setMode(H.TRIANGLES);else if(V.isLine){let je=X.linewidth;je===void 0&&(je=1),ye.setLineWidth(je*Ce()),V.isLineSegments?St.setMode(H.LINES):V.isLineLoop?St.setMode(H.LINE_LOOP):St.setMode(H.LINE_STRIP)}else V.isPoints?St.setMode(H.POINTS):V.isSprite&&St.setMode(H.TRIANGLES);if(V.isBatchedMesh)St.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else if(V.isInstancedMesh)St.renderInstances(Pt,Wt,V.count);else if(B.isInstancedBufferGeometry){let je=B._maxInstanceCount!==void 0?B._maxInstanceCount:1/0,No=Math.min(B.instanceCount,je);St.renderInstances(Pt,Wt,No)}else St.render(Pt,Wt)};function st(S,O,B){S.transparent===!0&&S.side===Zt&&S.forceSinglePass===!1?(S.side=tn,S.needsUpdate=!0,z(S,O,B),S.side=yi,S.needsUpdate=!0,z(S,O,B),S.side=Zt):z(S,O,B)}this.compile=function(S,O,B=null){B===null&&(B=S),p=Pe.get(B),p.init(),_.push(p),B.traverseVisible(function(V){V.isLight&&V.layers.test(O.layers)&&(p.pushLight(V),V.castShadow&&p.pushShadow(V))}),S!==B&&S.traverseVisible(function(V){V.isLight&&V.layers.test(O.layers)&&(p.pushLight(V),V.castShadow&&p.pushShadow(V))}),p.setupLights(v._useLegacyLights);let X=new Set;return S.traverse(function(V){let xe=V.material;if(xe)if(Array.isArray(xe))for(let Ee=0;Ee<xe.length;Ee++){let De=xe[Ee];st(De,B,V),X.add(De)}else st(xe,B,V),X.add(xe)}),_.pop(),p=null,X},this.compileAsync=function(S,O,B=null){let X=this.compile(S,O,B);return new Promise(V=>{function xe(){if(X.forEach(function(Ee){Ve.get(Ee).currentProgram.isReady()&&X.delete(Ee)}),X.size===0){V(S);return}setTimeout(xe,10)}Ae.get("KHR_parallel_shader_compile")!==null?xe():setTimeout(xe,10)})};let ot=null;function Tt(S){ot&&ot(S)}function Ct(){kt.stop()}function rt(){kt.start()}let kt=new vh;kt.setAnimationLoop(Tt),typeof self<"u"&&kt.setContext(self),this.setAnimationLoop=function(S){ot=S,ze.setAnimationLoop(S),S===null?kt.stop():kt.start()},ze.addEventListener("sessionstart",Ct),ze.addEventListener("sessionend",rt),this.render=function(S,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),ze.enabled===!0&&ze.isPresenting===!0&&(ze.cameraAutoUpdate===!0&&ze.updateCamera(O),O=ze.getCamera()),S.isScene===!0&&S.onBeforeRender(v,S,O,T),p=Pe.get(S,_.length),p.init(),_.push(p),W.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),J.setFromProjectionMatrix(W),A=this.localClippingEnabled,Q=qe.init(this.clippingPlanes,A),x=Me.get(S,d.length),x.init(),d.push(x),Sn(S,O,0,v.sortObjects),x.finish(),v.sortObjects===!0&&x.sort(K,$),this.info.render.frame++,Q===!0&&qe.beginShadows();let B=p.state.shadowsArray;if(re.render(B,S,O),Q===!0&&qe.endShadows(),this.info.autoReset===!0&&this.info.reset(),et.render(x,S),p.setupLights(v._useLegacyLights),O.isArrayCamera){let X=O.cameras;for(let V=0,xe=X.length;V<xe;V++){let Ee=X[V];ks(x,S,Ee,Ee.viewport)}}else ks(x,S,O);T!==null&&(R.updateMultisampleRenderTarget(T),R.updateRenderTargetMipmap(T)),S.isScene===!0&&S.onAfterRender(v,S,O),ke.resetDefaultState(),P=-1,y=null,_.pop(),_.length>0?p=_[_.length-1]:p=null,d.pop(),d.length>0?x=d[d.length-1]:x=null};function Sn(S,O,B,X){if(S.visible===!1)return;if(S.layers.test(O.layers)){if(S.isGroup)B=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(O);else if(S.isLight)p.pushLight(S),S.castShadow&&p.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||J.intersectsSprite(S)){X&&ue.setFromMatrixPosition(S.matrixWorld).applyMatrix4(W);let Ee=ae.update(S),De=S.material;De.visible&&x.push(S,Ee,De,B,ue.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||J.intersectsObject(S))){let Ee=ae.update(S),De=S.material;if(X&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),ue.copy(S.boundingSphere.center)):(Ee.boundingSphere===null&&Ee.computeBoundingSphere(),ue.copy(Ee.boundingSphere.center)),ue.applyMatrix4(S.matrixWorld).applyMatrix4(W)),Array.isArray(De)){let Ue=Ee.groups;for(let $e=0,We=Ue.length;$e<We;$e++){let Ye=Ue[$e],Pt=De[Ye.materialIndex];Pt&&Pt.visible&&x.push(S,Ee,Pt,B,ue.z,Ye)}}else De.visible&&x.push(S,Ee,De,B,ue.z,null)}}let xe=S.children;for(let Ee=0,De=xe.length;Ee<De;Ee++)Sn(xe[Ee],O,B,X)}function ks(S,O,B,X){let V=S.opaque,xe=S.transmissive,Ee=S.transparent;p.setupLightsView(B),Q===!0&&qe.setGlobalState(v.clippingPlanes,B),xe.length>0&&zs(V,xe,O,B),X&&ye.viewport(M.copy(X)),V.length>0&&Ai(V,O,B),xe.length>0&&Ai(xe,O,B),Ee.length>0&&Ai(Ee,O,B),ye.buffers.depth.setTest(!0),ye.buffers.depth.setMask(!0),ye.buffers.color.setMask(!0),ye.setPolygonOffset(!1)}function zs(S,O,B,X){if((B.isScene===!0?B.overrideMaterial:null)!==null)return;let xe=Fe.isWebGL2;L===null&&(L=new ni(1,1,{generateMipmaps:!0,type:Ae.has("EXT_color_buffer_half_float")?Qs:vi,minFilter:js,samples:xe?4:0})),v.getDrawingBufferSize(ee),xe?L.setSize(ee.x,ee.y):L.setSize(Ea(ee.x),Ea(ee.y));let Ee=v.getRenderTarget();v.setRenderTarget(L),v.getClearColor(q),I=v.getClearAlpha(),I<1&&v.setClearColor(16777215,.5),v.clear();let De=v.toneMapping;v.toneMapping=_i,Ai(S,B,X),R.updateMultisampleRenderTarget(L),R.updateRenderTargetMipmap(L);let Ue=!1;for(let $e=0,We=O.length;$e<We;$e++){let Ye=O[$e],Pt=Ye.object,mn=Ye.geometry,Wt=Ye.material,qn=Ye.group;if(Wt.side===Zt&&Pt.layers.test(X.layers)){let St=Wt.side;Wt.side=tn,Wt.needsUpdate=!0,Ki(Pt,B,X,mn,Wt,qn),Wt.side=St,Wt.needsUpdate=!0,Ue=!0}}Ue===!0&&(R.updateMultisampleRenderTarget(L),R.updateRenderTargetMipmap(L)),v.setRenderTarget(Ee),v.setClearColor(q,I),v.toneMapping=De}function Ai(S,O,B){let X=O.isScene===!0?O.overrideMaterial:null;for(let V=0,xe=S.length;V<xe;V++){let Ee=S[V],De=Ee.object,Ue=Ee.geometry,$e=X===null?Ee.material:X,We=Ee.group;De.layers.test(B.layers)&&Ki(De,O,B,Ue,$e,We)}}function Ki(S,O,B,X,V,xe){S.onBeforeRender(v,O,B,X,V,xe),S.modelViewMatrix.multiplyMatrices(B.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),V.onBeforeRender(v,O,B,X,S,xe),V.transparent===!0&&V.side===Zt&&V.forceSinglePass===!1?(V.side=tn,V.needsUpdate=!0,v.renderBufferDirect(B,O,X,V,S,xe),V.side=yi,V.needsUpdate=!0,v.renderBufferDirect(B,O,X,V,S,xe),V.side=Zt):v.renderBufferDirect(B,O,X,V,S,xe),S.onAfterRender(v,O,B,X,V,xe)}function z(S,O,B){O.isScene!==!0&&(O=le);let X=Ve.get(S),V=p.state.lights,xe=p.state.shadowsArray,Ee=V.state.version,De=Se.getParameters(S,V.state,xe,O,B),Ue=Se.getProgramCacheKey(De),$e=X.programs;X.environment=S.isMeshStandardMaterial?O.environment:null,X.fog=O.fog,X.envMap=(S.isMeshStandardMaterial?G:E).get(S.envMap||X.environment),$e===void 0&&(S.addEventListener("dispose",_e),$e=new Map,X.programs=$e);let We=$e.get(Ue);if(We!==void 0){if(X.currentProgram===We&&X.lightsStateVersion===Ee)return ge(S,De),We}else De.uniforms=Se.getUniforms(S),S.onBuild(B,De,v),S.onBeforeCompile(De,v),We=Se.acquireProgram(De,Ue),$e.set(Ue,We),X.uniforms=De.uniforms;let Ye=X.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Ye.clippingPlanes=qe.uniform),ge(S,De),X.needsLights=tt(S),X.lightsStateVersion=Ee,X.needsLights&&(Ye.ambientLightColor.value=V.state.ambient,Ye.lightProbe.value=V.state.probe,Ye.directionalLights.value=V.state.directional,Ye.directionalLightShadows.value=V.state.directionalShadow,Ye.spotLights.value=V.state.spot,Ye.spotLightShadows.value=V.state.spotShadow,Ye.rectAreaLights.value=V.state.rectArea,Ye.ltc_1.value=V.state.rectAreaLTC1,Ye.ltc_2.value=V.state.rectAreaLTC2,Ye.pointLights.value=V.state.point,Ye.pointLightShadows.value=V.state.pointShadow,Ye.hemisphereLights.value=V.state.hemi,Ye.directionalShadowMap.value=V.state.directionalShadowMap,Ye.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Ye.spotShadowMap.value=V.state.spotShadowMap,Ye.spotLightMatrix.value=V.state.spotLightMatrix,Ye.spotLightMap.value=V.state.spotLightMap,Ye.pointShadowMap.value=V.state.pointShadowMap,Ye.pointShadowMatrix.value=V.state.pointShadowMatrix),X.currentProgram=We,X.uniformsList=null,We}function Z(S){if(S.uniformsList===null){let O=S.currentProgram.getUniforms();S.uniformsList=ys.seqWithValue(O.seq,S.uniforms)}return S.uniformsList}function ge(S,O){let B=Ve.get(S);B.outputColorSpace=O.outputColorSpace,B.batching=O.batching,B.instancing=O.instancing,B.instancingColor=O.instancingColor,B.skinning=O.skinning,B.morphTargets=O.morphTargets,B.morphNormals=O.morphNormals,B.morphColors=O.morphColors,B.morphTargetsCount=O.morphTargetsCount,B.numClippingPlanes=O.numClippingPlanes,B.numIntersection=O.numClipIntersection,B.vertexAlphas=O.vertexAlphas,B.vertexTangents=O.vertexTangents,B.toneMapping=O.toneMapping}function ve(S,O,B,X,V){O.isScene!==!0&&(O=le),R.resetTextureUnits();let xe=O.fog,Ee=X.isMeshStandardMaterial?O.environment:null,De=T===null?v.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:ti,Ue=(X.isMeshStandardMaterial?G:E).get(X.envMap||Ee),$e=X.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,We=!!B.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Ye=!!B.morphAttributes.position,Pt=!!B.morphAttributes.normal,mn=!!B.morphAttributes.color,Wt=_i;X.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(Wt=v.toneMapping);let qn=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,St=qn!==void 0?qn.length:0,je=Ve.get(X),No=p.state.lights;if(Q===!0&&(A===!0||S!==y)){let En=S===y&&X.id===P;qe.setState(X,S,En)}let At=!1;X.version===je.__version?(je.needsLights&&je.lightsStateVersion!==No.state.version||je.outputColorSpace!==De||V.isBatchedMesh&&je.batching===!1||!V.isBatchedMesh&&je.batching===!0||V.isInstancedMesh&&je.instancing===!1||!V.isInstancedMesh&&je.instancing===!0||V.isSkinnedMesh&&je.skinning===!1||!V.isSkinnedMesh&&je.skinning===!0||V.isInstancedMesh&&je.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&je.instancingColor===!1&&V.instanceColor!==null||je.envMap!==Ue||X.fog===!0&&je.fog!==xe||je.numClippingPlanes!==void 0&&(je.numClippingPlanes!==qe.numPlanes||je.numIntersection!==qe.numIntersection)||je.vertexAlphas!==$e||je.vertexTangents!==We||je.morphTargets!==Ye||je.morphNormals!==Pt||je.morphColors!==mn||je.toneMapping!==Wt||Fe.isWebGL2===!0&&je.morphTargetsCount!==St)&&(At=!0):(At=!0,je.__version=X.version);let Ri=je.currentProgram;At===!0&&(Ri=z(X,O,V));let Tc=!1,Bs=!1,Oo=!1,Kt=Ri.getUniforms(),Ci=je.uniforms;if(ye.useProgram(Ri.program)&&(Tc=!0,Bs=!0,Oo=!0),X.id!==P&&(P=X.id,Bs=!0),Tc||y!==S){Kt.setValue(H,"projectionMatrix",S.projectionMatrix),Kt.setValue(H,"viewMatrix",S.matrixWorldInverse);let En=Kt.map.cameraPosition;En!==void 0&&En.setValue(H,ue.setFromMatrixPosition(S.matrixWorld)),Fe.logarithmicDepthBuffer&&Kt.setValue(H,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&Kt.setValue(H,"isOrthographic",S.isOrthographicCamera===!0),y!==S&&(y=S,Bs=!0,Oo=!0)}if(V.isSkinnedMesh){Kt.setOptional(H,V,"bindMatrix"),Kt.setOptional(H,V,"bindMatrixInverse");let En=V.skeleton;En&&(Fe.floatVertexTextures?(En.boneTexture===null&&En.computeBoneTexture(),Kt.setValue(H,"boneTexture",En.boneTexture,R)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}V.isBatchedMesh&&(Kt.setOptional(H,V,"batchingTexture"),Kt.setValue(H,"batchingTexture",V._matricesTexture,R));let Fo=B.morphAttributes;if((Fo.position!==void 0||Fo.normal!==void 0||Fo.color!==void 0&&Fe.isWebGL2===!0)&&Je.update(V,B,Ri),(Bs||je.receiveShadow!==V.receiveShadow)&&(je.receiveShadow=V.receiveShadow,Kt.setValue(H,"receiveShadow",V.receiveShadow)),X.isMeshGouraudMaterial&&X.envMap!==null&&(Ci.envMap.value=Ue,Ci.flipEnvMap.value=Ue.isCubeTexture&&Ue.isRenderTargetTexture===!1?-1:1),Bs&&(Kt.setValue(H,"toneMappingExposure",v.toneMappingExposure),je.needsLights&&Te(Ci,Oo),xe&&X.fog===!0&&fe.refreshFogUniforms(Ci,xe),fe.refreshMaterialUniforms(Ci,X,j,Y,L),ys.upload(H,Z(je),Ci,R)),X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(ys.upload(H,Z(je),Ci,R),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&Kt.setValue(H,"center",V.center),Kt.setValue(H,"modelViewMatrix",V.modelViewMatrix),Kt.setValue(H,"normalMatrix",V.normalMatrix),Kt.setValue(H,"modelMatrix",V.matrixWorld),X.isShaderMaterial||X.isRawShaderMaterial){let En=X.uniformsGroups;for(let ko=0,wu=En.length;ko<wu;ko++)if(Fe.isWebGL2){let Ac=En[ko];it.update(Ac,Ri),it.bind(Ac,Ri)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Ri}function Te(S,O){S.ambientLightColor.needsUpdate=O,S.lightProbe.needsUpdate=O,S.directionalLights.needsUpdate=O,S.directionalLightShadows.needsUpdate=O,S.pointLights.needsUpdate=O,S.pointLightShadows.needsUpdate=O,S.spotLights.needsUpdate=O,S.spotLightShadows.needsUpdate=O,S.rectAreaLights.needsUpdate=O,S.hemisphereLights.needsUpdate=O}function tt(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return b},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(S,O,B){Ve.get(S.texture).__webglTexture=O,Ve.get(S.depthTexture).__webglTexture=B;let X=Ve.get(S);X.__hasExternalTextures=!0,X.__hasExternalTextures&&(X.__autoAllocateDepthBuffer=B===void 0,X.__autoAllocateDepthBuffer||Ae.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),X.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(S,O){let B=Ve.get(S);B.__webglFramebuffer=O,B.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(S,O=0,B=0){T=S,C=O,b=B;let X=!0,V=null,xe=!1,Ee=!1;if(S){let Ue=Ve.get(S);Ue.__useDefaultFramebuffer!==void 0?(ye.bindFramebuffer(H.FRAMEBUFFER,null),X=!1):Ue.__webglFramebuffer===void 0?R.setupRenderTarget(S):Ue.__hasExternalTextures&&R.rebindTextures(S,Ve.get(S.texture).__webglTexture,Ve.get(S.depthTexture).__webglTexture);let $e=S.texture;($e.isData3DTexture||$e.isDataArrayTexture||$e.isCompressedArrayTexture)&&(Ee=!0);let We=Ve.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(We[O])?V=We[O][B]:V=We[O],xe=!0):Fe.isWebGL2&&S.samples>0&&R.useMultisampledRTT(S)===!1?V=Ve.get(S).__webglMultisampledFramebuffer:Array.isArray(We)?V=We[B]:V=We,M.copy(S.viewport),N.copy(S.scissor),F=S.scissorTest}else M.copy(se).multiplyScalar(j).floor(),N.copy(ce).multiplyScalar(j).floor(),F=pe;if(ye.bindFramebuffer(H.FRAMEBUFFER,V)&&Fe.drawBuffers&&X&&ye.drawBuffers(S,V),ye.viewport(M),ye.scissor(N),ye.setScissorTest(F),xe){let Ue=Ve.get(S.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+O,Ue.__webglTexture,B)}else if(Ee){let Ue=Ve.get(S.texture),$e=O||0;H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,Ue.__webglTexture,B||0,$e)}P=-1},this.readRenderTargetPixels=function(S,O,B,X,V,xe,Ee){if(!(S&&S.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let De=Ve.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Ee!==void 0&&(De=De[Ee]),De){ye.bindFramebuffer(H.FRAMEBUFFER,De);try{let Ue=S.texture,$e=Ue.format,We=Ue.type;if($e!==kn&&we.convert($e)!==H.getParameter(H.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}let Ye=We===Qs&&(Ae.has("EXT_color_buffer_half_float")||Fe.isWebGL2&&Ae.has("EXT_color_buffer_float"));if(We!==vi&&we.convert(We)!==H.getParameter(H.IMPLEMENTATION_COLOR_READ_TYPE)&&!(We===gi&&(Fe.isWebGL2||Ae.has("OES_texture_float")||Ae.has("WEBGL_color_buffer_float")))&&!Ye){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=S.width-X&&B>=0&&B<=S.height-V&&H.readPixels(O,B,X,V,we.convert($e),we.convert(We),xe)}finally{let Ue=T!==null?Ve.get(T).__webglFramebuffer:null;ye.bindFramebuffer(H.FRAMEBUFFER,Ue)}}},this.copyFramebufferToTexture=function(S,O,B=0){let X=Math.pow(2,-B),V=Math.floor(O.image.width*X),xe=Math.floor(O.image.height*X);R.setTexture2D(O,0),H.copyTexSubImage2D(H.TEXTURE_2D,B,0,0,S.x,S.y,V,xe),ye.unbindTexture()},this.copyTextureToTexture=function(S,O,B,X=0){let V=O.image.width,xe=O.image.height,Ee=we.convert(B.format),De=we.convert(B.type);R.setTexture2D(B,0),H.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,B.flipY),H.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),H.pixelStorei(H.UNPACK_ALIGNMENT,B.unpackAlignment),O.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,X,S.x,S.y,V,xe,Ee,De,O.image.data):O.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,X,S.x,S.y,O.mipmaps[0].width,O.mipmaps[0].height,Ee,O.mipmaps[0].data):H.texSubImage2D(H.TEXTURE_2D,X,S.x,S.y,Ee,De,O.image),X===0&&B.generateMipmaps&&H.generateMipmap(H.TEXTURE_2D),ye.unbindTexture()},this.copyTextureToTexture3D=function(S,O,B,X,V=0){if(v.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}let xe=S.max.x-S.min.x+1,Ee=S.max.y-S.min.y+1,De=S.max.z-S.min.z+1,Ue=we.convert(X.format),$e=we.convert(X.type),We;if(X.isData3DTexture)R.setTexture3D(X,0),We=H.TEXTURE_3D;else if(X.isDataArrayTexture||X.isCompressedArrayTexture)R.setTexture2DArray(X,0),We=H.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}H.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,X.flipY),H.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,X.premultiplyAlpha),H.pixelStorei(H.UNPACK_ALIGNMENT,X.unpackAlignment);let Ye=H.getParameter(H.UNPACK_ROW_LENGTH),Pt=H.getParameter(H.UNPACK_IMAGE_HEIGHT),mn=H.getParameter(H.UNPACK_SKIP_PIXELS),Wt=H.getParameter(H.UNPACK_SKIP_ROWS),qn=H.getParameter(H.UNPACK_SKIP_IMAGES),St=B.isCompressedTexture?B.mipmaps[V]:B.image;H.pixelStorei(H.UNPACK_ROW_LENGTH,St.width),H.pixelStorei(H.UNPACK_IMAGE_HEIGHT,St.height),H.pixelStorei(H.UNPACK_SKIP_PIXELS,S.min.x),H.pixelStorei(H.UNPACK_SKIP_ROWS,S.min.y),H.pixelStorei(H.UNPACK_SKIP_IMAGES,S.min.z),B.isDataTexture||B.isData3DTexture?H.texSubImage3D(We,V,O.x,O.y,O.z,xe,Ee,De,Ue,$e,St.data):B.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),H.compressedTexSubImage3D(We,V,O.x,O.y,O.z,xe,Ee,De,Ue,St.data)):H.texSubImage3D(We,V,O.x,O.y,O.z,xe,Ee,De,Ue,$e,St),H.pixelStorei(H.UNPACK_ROW_LENGTH,Ye),H.pixelStorei(H.UNPACK_IMAGE_HEIGHT,Pt),H.pixelStorei(H.UNPACK_SKIP_PIXELS,mn),H.pixelStorei(H.UNPACK_SKIP_ROWS,Wt),H.pixelStorei(H.UNPACK_SKIP_IMAGES,qn),V===0&&X.generateMipmaps&&H.generateMipmap(We),ye.unbindTexture()},this.initTexture=function(S){S.isCubeTexture?R.setTextureCube(S,0):S.isData3DTexture?R.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?R.setTexture2DArray(S,0):R.setTexture2D(S,0),ye.unbindTexture()},this.resetState=function(){C=0,b=0,T=null,ye.reset(),ke.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ei}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=e===ac?"display-p3":"srgb",t.unpackColorSpace=ft.workingColorSpace===mo?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===zt?zi:uh}set outputEncoding(e){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=e===zi?zt:ti}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(e){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=e}},Ha=class extends nr{};Ha.prototype.isWebGL1Renderer=!0;var oo=class i{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Re(e),this.density=t}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var ao=class extends dt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t}};var _n=class extends Mt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ps=new lt,Jl=new lt,kr=[],$l=new zn,fg=new lt,qs=new vt,Ys=new ii,vn=class extends vt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new _n(new Float32Array(n*16),16),this.instanceColor=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,fg)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new zn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ps),$l.copy(e.boundingBox).applyMatrix4(ps),this.boundingBox.union($l)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ii),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ps),Ys.copy(e.boundingSphere).applyMatrix4(ps),this.boundingSphere.union(Ys)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}raycast(e,t){let n=this.matrixWorld,s=this.count;if(qs.geometry=this.geometry,qs.material=this.material,qs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ys.copy(this.boundingSphere),Ys.applyMatrix4(n),e.ray.intersectsSphere(Ys)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ps),Jl.multiplyMatrices(n,ps),qs.matrixWorld=Jl,qs.raycast(e,kr);for(let a=0,o=kr.length;a<o;a++){let c=kr[a];c.instanceId=r,c.object=this,t.push(c)}kr.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new _n(new Float32Array(this.instanceMatrix.count*3),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}};var Es=class i extends Nt{constructor(e=[new Be(0,-.5),new Be(.5,0),new Be(0,.5)],t=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:s},t=Math.floor(t),s=cn(s,0,Math.PI*2);let r=[],a=[],o=[],c=[],h=[],l=1/t,u=new U,f=new Be,m=new U,g=new U,x=new U,p=0,d=0;for(let _=0;_<=e.length-1;_++)switch(_){case 0:p=e[_+1].x-e[_].x,d=e[_+1].y-e[_].y,m.x=d*1,m.y=-p,m.z=d*0,x.copy(m),m.normalize(),c.push(m.x,m.y,m.z);break;case e.length-1:c.push(x.x,x.y,x.z);break;default:p=e[_+1].x-e[_].x,d=e[_+1].y-e[_].y,m.x=d*1,m.y=-p,m.z=d*0,g.copy(m),m.x+=x.x,m.y+=x.y,m.z+=x.z,m.normalize(),c.push(m.x,m.y,m.z),x.copy(g)}for(let _=0;_<=t;_++){let v=n+_*l*s,w=Math.sin(v),C=Math.cos(v);for(let b=0;b<=e.length-1;b++){u.x=e[b].x*w,u.y=e[b].y,u.z=e[b].x*C,a.push(u.x,u.y,u.z),f.x=_/t,f.y=b/(e.length-1),o.push(f.x,f.y);let T=c[3*b+0]*w,P=c[3*b+1],y=c[3*b+0]*C;h.push(T,P,y)}}for(let _=0;_<t;_++)for(let v=0;v<e.length-1;v++){let w=v+_*e.length,C=w,b=w+e.length,T=w+e.length+1,P=w+1;r.push(C,b,P),r.push(T,P,b)}this.setIndex(r),this.setAttribute("position",new Ze(a,3)),this.setAttribute("uv",new Ze(o,2)),this.setAttribute("normal",new Ze(h,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.points,e.segments,e.phiStart,e.phiLength)}};var Wn=class i extends Nt{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let h=this;s=Math.floor(s),r=Math.floor(r);let l=[],u=[],f=[],m=[],g=0,x=[],p=n/2,d=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute("position",new Ze(u,3)),this.setAttribute("normal",new Ze(f,3)),this.setAttribute("uv",new Ze(m,2));function _(){let w=new U,C=new U,b=0,T=(t-e)/n;for(let P=0;P<=r;P++){let y=[],M=P/r,N=M*(t-e)+e;for(let F=0;F<=s;F++){let q=F/s,I=q*c+o,k=Math.sin(I),Y=Math.cos(I);C.x=N*k,C.y=-M*n+p,C.z=N*Y,u.push(C.x,C.y,C.z),w.set(k,T,Y).normalize(),f.push(w.x,w.y,w.z),m.push(q,1-M),y.push(g++)}x.push(y)}for(let P=0;P<s;P++)for(let y=0;y<r;y++){let M=x[y][P],N=x[y+1][P],F=x[y+1][P+1],q=x[y][P+1];l.push(M,N,q),l.push(N,F,q),b+=6}h.addGroup(d,b,0),d+=b}function v(w){let C=g,b=new Be,T=new U,P=0,y=w===!0?e:t,M=w===!0?1:-1;for(let F=1;F<=s;F++)u.push(0,p*M,0),f.push(0,M,0),m.push(.5,.5),g++;let N=g;for(let F=0;F<=s;F++){let I=F/s*c+o,k=Math.cos(I),Y=Math.sin(I);T.x=y*Y,T.y=p*M,T.z=y*k,u.push(T.x,T.y,T.z),f.push(0,M,0),b.x=k*.5+.5,b.y=Y*.5*M+.5,m.push(b.x,b.y),g++}for(let F=0;F<s;F++){let q=C+F,I=N+F;w===!0?l.push(I,I+1,q):l.push(I+1,I,q),P+=3}h.addGroup(d,P,w===!0?1:2),d+=P}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Va=class i extends Nt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];o(s),h(n),l(),this.setAttribute("position",new Ze(r,3)),this.setAttribute("normal",new Ze(r.slice(),3)),this.setAttribute("uv",new Ze(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(_){let v=new U,w=new U,C=new U;for(let b=0;b<t.length;b+=3)m(t[b+0],v),m(t[b+1],w),m(t[b+2],C),c(v,w,C,_)}function c(_,v,w,C){let b=C+1,T=[];for(let P=0;P<=b;P++){T[P]=[];let y=_.clone().lerp(w,P/b),M=v.clone().lerp(w,P/b),N=b-P;for(let F=0;F<=N;F++)F===0&&P===b?T[P][F]=y:T[P][F]=y.clone().lerp(M,F/N)}for(let P=0;P<b;P++)for(let y=0;y<2*(b-P)-1;y++){let M=Math.floor(y/2);y%2===0?(f(T[P][M+1]),f(T[P+1][M]),f(T[P][M])):(f(T[P][M+1]),f(T[P+1][M+1]),f(T[P+1][M]))}}function h(_){let v=new U;for(let w=0;w<r.length;w+=3)v.x=r[w+0],v.y=r[w+1],v.z=r[w+2],v.normalize().multiplyScalar(_),r[w+0]=v.x,r[w+1]=v.y,r[w+2]=v.z}function l(){let _=new U;for(let v=0;v<r.length;v+=3){_.x=r[v+0],_.y=r[v+1],_.z=r[v+2];let w=p(_)/2/Math.PI+.5,C=d(_)/Math.PI+.5;a.push(w,1-C)}g(),u()}function u(){for(let _=0;_<a.length;_+=6){let v=a[_+0],w=a[_+2],C=a[_+4],b=Math.max(v,w,C),T=Math.min(v,w,C);b>.9&&T<.1&&(v<.2&&(a[_+0]+=1),w<.2&&(a[_+2]+=1),C<.2&&(a[_+4]+=1))}}function f(_){r.push(_.x,_.y,_.z)}function m(_,v){let w=_*3;v.x=e[w+0],v.y=e[w+1],v.z=e[w+2]}function g(){let _=new U,v=new U,w=new U,C=new U,b=new Be,T=new Be,P=new Be;for(let y=0,M=0;y<r.length;y+=9,M+=6){_.set(r[y+0],r[y+1],r[y+2]),v.set(r[y+3],r[y+4],r[y+5]),w.set(r[y+6],r[y+7],r[y+8]),b.set(a[M+0],a[M+1]),T.set(a[M+2],a[M+3]),P.set(a[M+4],a[M+5]),C.copy(_).add(v).add(w).divideScalar(3);let N=p(C);x(b,M+0,_,N),x(T,M+2,v,N),x(P,M+4,w,N)}}function x(_,v,w,C){C<0&&_.x===1&&(a[v]=_.x-1),w.x===0&&w.z===0&&(a[v]=C/2/Math.PI+.5)}function p(_){return Math.atan2(_.z,-_.x)}function d(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.details)}};var ir=class i extends Va{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var Xn=class i extends Nt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),h=0,l=[],u=new U,f=new U,m=[],g=[],x=[],p=[];for(let d=0;d<=n;d++){let _=[],v=d/n,w=0;d===0&&a===0?w=.5/t:d===n&&c===Math.PI&&(w=-.5/t);for(let C=0;C<=t;C++){let b=C/t;u.x=-e*Math.cos(s+b*r)*Math.sin(a+v*o),u.y=e*Math.cos(a+v*o),u.z=e*Math.sin(s+b*r)*Math.sin(a+v*o),g.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),p.push(b+w,1-v),_.push(h++)}l.push(_)}for(let d=0;d<n;d++)for(let _=0;_<t;_++){let v=l[d][_+1],w=l[d][_],C=l[d+1][_],b=l[d+1][_+1];(d!==0||a>0)&&m.push(v,w,b),(d!==n-1||c<Math.PI)&&m.push(w,C,b)}this.setIndex(m),this.setAttribute("position",new Ze(g,3)),this.setAttribute("normal",new Ze(x,3)),this.setAttribute("uv",new Ze(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var In=class i extends Nt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let a=[],o=[],c=[],h=[],l=new U,u=new U,f=new U;for(let m=0;m<=n;m++)for(let g=0;g<=s;g++){let x=g/s*r,p=m/n*Math.PI*2;u.x=(e+t*Math.cos(p))*Math.cos(x),u.y=(e+t*Math.cos(p))*Math.sin(x),u.z=t*Math.sin(p),o.push(u.x,u.y,u.z),l.x=e*Math.cos(x),l.y=e*Math.sin(x),f.subVectors(u,l).normalize(),c.push(f.x,f.y,f.z),h.push(g/s),h.push(m/n)}for(let m=1;m<=n;m++)for(let g=1;g<=s;g++){let x=(s+1)*m+g-1,p=(s+1)*(m-1)+g-1,d=(s+1)*(m-1)+g,_=(s+1)*m+g;a.push(x,p,_),a.push(p,d,_)}this.setIndex(a),this.setAttribute("position",new Ze(o,3)),this.setAttribute("normal",new Ze(c,3)),this.setAttribute("uv",new Ze(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var Ts=class extends Bi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Re(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Re(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=fh,this.normalScale=new Be(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function zr(i,e,t){return!i||!t&&i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function dg(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var As=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Ga=class extends As{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:rl,endingEnd:rl}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case ol:r=e,o=2*t-n;break;case al:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case ol:a=e,c=2*n-t;break;case al:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let h=(n-t)*.5,l=this.valueSize;this._weightPrev=h/(t-o),this._weightNext=h/(c-n),this._offsetPrev=r*l,this._offsetNext=a*l}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,h=c-o,l=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,m=this._weightNext,g=(n-t)/(s-t),x=g*g,p=x*g,d=-f*p+2*f*x-f*g,_=(1+f)*p+(-1.5-2*f)*x+(-.5+f)*g+1,v=(-1-m)*p+(1.5+m)*x+.5*g,w=m*p-m*x;for(let C=0;C!==o;++C)r[C]=d*a[l+C]+_*a[h+C]+v*a[c+C]+w*a[u+C];return r}},Wa=class extends As{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,h=c-o,l=(n-t)/(s-t),u=1-l;for(let f=0;f!==o;++f)r[f]=a[h+f]*u+a[c+f]*l;return r}},Xa=class extends As{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Bn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=zr(t,this.TimeBufferType),this.values=zr(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:zr(e.times,Array),values:zr(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Xa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Wa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ga(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Vr:t=this.InterpolantFactoryMethodDiscrete;break;case Gr:t=this.InterpolantFactoryMethodLinear;break;case Xo:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Vr;case this.InterpolantFactoryMethodLinear:return Gr;case this.InterpolantFactoryMethodSmooth:return Xo}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&dg(s))for(let o=0,c=s.length;o!==c;++o){let h=s[o];if(isNaN(h)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,h),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Xo,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,h=e[o],l=e[o+1];if(h!==l&&(o!==1||h!==e[0]))if(s)c=!0;else{let u=o*n,f=u-n,m=u+n;for(let g=0;g!==n;++g){let x=t[u+g];if(x!==t[f+g]||x!==t[m+g]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let u=o*n,f=a*n;for(let m=0;m!==n;++m)t[f+m]=t[u+m]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,h=0;h!==n;++h)t[c+h]=t[o+h];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};Bn.prototype.TimeBufferType=Float32Array;Bn.prototype.ValueBufferType=Float32Array;Bn.prototype.DefaultInterpolation=Gr;var Gi=class extends Bn{};Gi.prototype.ValueTypeName="bool";Gi.prototype.ValueBufferType=Array;Gi.prototype.DefaultInterpolation=Vr;Gi.prototype.InterpolantFactoryMethodLinear=void 0;Gi.prototype.InterpolantFactoryMethodSmooth=void 0;var qa=class extends Bn{};qa.prototype.ValueTypeName="color";var Ya=class extends Bn{};Ya.prototype.ValueTypeName="number";var Za=class extends As{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),h=e*o;for(let l=h+o;h!==l;h+=4)Pn.slerpFlat(r,0,a,h-o,a,h,c);return r}},sr=class extends Bn{InterpolantFactoryMethodLinear(e){return new Za(this.times,this.values,this.getValueSize(),e)}};sr.prototype.ValueTypeName="quaternion";sr.prototype.DefaultInterpolation=Gr;sr.prototype.InterpolantFactoryMethodSmooth=void 0;var Wi=class extends Bn{};Wi.prototype.ValueTypeName="string";Wi.prototype.ValueBufferType=Array;Wi.prototype.DefaultInterpolation=Vr;Wi.prototype.InterpolantFactoryMethodLinear=void 0;Wi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ja=class extends Bn{};Ja.prototype.ValueTypeName="vector";var Kl={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},$a=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,h=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(l){o++,r===!1&&s.onStart!==void 0&&s.onStart(l,a,o),r=!0},this.itemEnd=function(l){a++,s.onProgress!==void 0&&s.onProgress(l,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(l){s.onError!==void 0&&s.onError(l)},this.resolveURL=function(l){return c?c(l):l},this.setURLModifier=function(l){return c=l,this},this.addHandler=function(l,u){return h.push(l,u),this},this.removeHandler=function(l){let u=h.indexOf(l);return u!==-1&&h.splice(u,2),this},this.getHandler=function(l){for(let u=0,f=h.length;u<f;u+=2){let m=h[u],g=h[u+1];if(m.global&&(m.lastIndex=0),m.test(l))return g}return null}}},pg=new $a,rr=class{constructor(e){this.manager=e!==void 0?e:pg,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};rr.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ka=class extends rr{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Kl.get(e);if(a!==void 0)return r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a;let o=er("img");function c(){l(),Kl.add(e,this),t&&t(this),r.manager.itemEnd(e)}function h(u){l(),s&&s(u),r.manager.itemError(e),r.manager.itemEnd(e)}function l(){o.removeEventListener("load",c,!1),o.removeEventListener("error",h,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",h,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),r.manager.itemStart(e),o.src=e,o}};var co=class extends rr{constructor(e){super(e)}load(e,t,n,s){let r=new Cn,a=new Ka(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},or=class extends dt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Re(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}},lo=class extends or{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(dt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Re(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},ga=new lt,jl=new U,Ql=new U,ho=class{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Be(512,512),this.map=null,this.mapPass=null,this.matrix=new lt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new tr,this._frameExtents=new Be(1,1),this._viewportCount=1,this._viewports=[new _t(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;jl.setFromMatrixPosition(e.matrixWorld),t.position.copy(jl),Ql.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Ql),t.updateMatrixWorld(),ga.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ga),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(ga)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var eh=new lt,Zs=new U,xa=new U,ja=class extends ho{constructor(){super(new en(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Be(4,2),this._viewportCount=6,this._viewports=[new _t(2,1,1,1),new _t(0,1,1,1),new _t(3,1,1,1),new _t(1,1,1,1),new _t(3,0,1,1),new _t(1,0,1,1)],this._cubeDirections=[new U(1,0,0),new U(-1,0,0),new U(0,0,1),new U(0,0,-1),new U(0,1,0),new U(0,-1,0)],this._cubeUps=[new U(0,1,0),new U(0,1,0),new U(0,1,0),new U(0,1,0),new U(0,0,1),new U(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Zs.setFromMatrixPosition(e.matrixWorld),n.position.copy(Zs),xa.copy(n.position),xa.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(xa),n.updateMatrixWorld(),s.makeTranslation(-Zs.x,-Zs.y,-Zs.z),eh.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(eh)}},uo=class extends or{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new ja}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},Qa=class extends ho{constructor(){super(new io(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},fo=class extends or{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(dt.DEFAULT_UP),this.updateMatrix(),this.target=new dt,this.shadow=new Qa}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Mi=class extends Nt{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}};var lc="\\[\\]\\.:\\/",mg=new RegExp("["+lc+"]","g"),hc="[^"+lc+"]",gg="[^"+lc.replace("\\.","")+"]",xg=/((?:WC+[\/:])*)/.source.replace("WC",hc),_g=/(WCOD+)?/.source.replace("WCOD",gg),vg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",hc),yg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",hc),bg=new RegExp("^"+xg+_g+vg+yg+"$"),Mg=["material","materials","bones","map"],ec=class{constructor(e,t,n){let s=n||bt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},bt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(mg,"")}static parseTrackName(e){let t=bg.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Mg.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let h=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let l=0;l<e.length;l++)if(e[l].name===h){h=l;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(h!==void 0){if(e[h]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[h]}}let a=e[s];if(a===void 0){let h=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+h+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};bt.Composite=ec;bt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};bt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};bt.prototype.GetterByBindingType=[bt.prototype._getValue_direct,bt.prototype._getValue_array,bt.prototype._getValue_arrayElement,bt.prototype._getValue_toArray];bt.prototype.SetterByBindingTypeAndVersioning=[[bt.prototype._setValue_direct,bt.prototype._setValue_direct_setNeedsUpdate,bt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[bt.prototype._setValue_array,bt.prototype._setValue_array_setNeedsUpdate,bt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[bt.prototype._setValue_arrayElement,bt.prototype._setValue_arrayElement_setNeedsUpdate,bt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[bt.prototype._setValue_fromArray,bt.prototype._setValue_fromArray_setNeedsUpdate,bt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var I1=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"160"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="160");var wi=Math.PI*2,Ot=(i,e=0,t=1)=>Math.max(e,Math.min(t,i)),ht=(i,e,t)=>i+(e-i)*t,Qe=(i,e,t)=>{let n=Ot((t-i)/(e-i));return n*n*(3-2*n)};function wt(i){let e=i>>>0,t=()=>{e=e+1831565813|0;let n=Math.imul(e^e>>>15,1|e);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296};return t.between=(n,s)=>n+(s-n)*t(),t.pick=n=>n[Math.floor(t()*n.length)],t}var xo=(i,e)=>{let t=Math.sin(i*127.1+e*311.7)*43758.5453;return t-Math.floor(t)};function pt(i,e){let t=Math.floor(i),n=Math.floor(e),s=Qe(0,1,i-t),r=Qe(0,1,e-n);return ht(ht(xo(t,n),xo(t+1,n),s),ht(xo(t,n+1),xo(t+1,n+1),s),r)}var Jt=(i,e)=>pt(i,e)*.55+pt(i*2.1+9,e*2.1)*.28+pt(i*4.3,e*4.3+5)*.17,ut={uTime:{value:0},uSun:{value:new U(.4,.7,.5)},uGlow:{value:new Re},uNight:{value:0},uSeason:{value:new U(0,0,0)},uZenith:{value:new Re},uHorizon:{value:new Re},uLight:{value:new Re},uHall:{value:new _t(0,0,0,0)},uHallTop:{value:0},uHaze:{value:16e-5},uShade:{value:.35},uEmpty:{value:0}},ri={url:"",version:"",size:"large"},wg=new co,uc=[];function Sg(i,e,t=!0){let n=wg.load(`${ri.url}${ri.size}/${i}.webp${ri.version}`,void 0,void 0,()=>Xi.count+=1);return uc.push(new Promise(s=>{let r=()=>n.image&&n.image.complete&&n.image.width||Xi.count?s():setTimeout(r,40);r()})),t&&(n.wrapS=n.wrapT=Ks),e&&(n.colorSpace=zt),n.anisotropy=8,n}var Xi={count:0},Eg={},fn=(i,e)=>Eg[i]??=Sg(i,e);function ln(i,{worn:e=0,ground:t=!1,stencil:n=!1}={}){return i.onBeforeCompile=s=>{Object.assign(s.uniforms,ut,{tNoise:{value:fn("ground")}}),s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vW;`+(t?"attribute vec3 land; varying vec3 vLand; varying vec3 vUp;":"")).replace("#include <project_vertex>",`#include <project_vertex>
        vec4 atW = vec4(transformed,1.);
        #ifdef USE_INSTANCING
          atW = instanceMatrix*atW;
        #endif
        vW = (modelMatrix*atW).xyz;`+(t?"vLand=land; vUp=normal;":""));let r=s.fragmentShader.replace("#include <common>",`#include <common>
      varying vec3 vW; uniform float uTime,uNight,uHallTop,uHaze,uShade,uEmpty; uniform vec3 uSun,uGlow,uSeason,uZenith,uHorizon,uLight; uniform vec4 uHall; uniform sampler2D tNoise;
      ${t?"varying vec3 vLand; varying vec3 vUp;":""}
      float insideHall(vec3 p){ if(uHallTop<=0.) return 0.; vec2 a=smoothstep(uHall.xy-vec2(1.,1.),uHall.xy+vec2(9.,3.),p.xz)*(1.-smoothstep(uHall.zw-vec2(9.,3.),uHall.zw+vec2(1.,1.),p.xz)); return a.x*a.y*(1.-smoothstep(uHallTop-.6,uHallTop+.4,p.y)); }`);r=r.replace("#include <lights_fragment_end>",`
      float inHall=insideHall(vW);
      float nave=exp(-abs(vW.z)/11.);
      irradiance*=mix(1.,.16+.24*nave+.05*smoothstep(0.,14.,vW.y),inHall);
      irradiance+=vec3(1.,.74,.46)*inHall*(1.-uNight)*(.16+.46*nave)*(1.-.45*smoothstep(4.,20.,vW.y));
      #include <lights_fragment_end>`),e&&(r=r.replace("#include <map_fragment>",`#include <map_fragment>
      { vec2 q=vec2(vW.x+vW.z,vW.y); float n=texture2D(tNoise,q*.019).r*.55+texture2D(tNoise,q*.07+.3).r*.45; float bare=smoothstep(${(1.02-e*.36).toFixed(3)},${(.86-e*.36).toFixed(3)},n);
        float lum=dot(diffuseColor.rgb,vec3(.3,.5,.2)); vec3 stone=vec3(.70,.55,.37)*(.62+.45*lum); diffuseColor.rgb=mix(mix(diffuseColor.rgb,stone,${(e*.42).toFixed(3)}),stone,bare); }`)),t&&(r=r.replace("#include <map_fragment>",Tg).replace("#include <normal_fragment_maps>",Xe.normal_fragment_maps.replace("texture2D( normalMap, vNormalMapUv )","mix(texture2D(normalMap,vNormalMapUv),mix(texture2D(normalMap,vec2((vW.x+vW.z)*.034,vW.y*.02)),texture2D(normalMap,vec2(vW.y*.05,(vW.x+vW.z)*.02).yx*vec2(.4,2.)),.5),1.-smoothstep(.62,.9,normalize(vUp).y))"))),r=r.replace("#include <fog_fragment>",`
      ${t?`{ vec2 cell=vec2(vW.x/46.,vW.z/17.+floor(vW.x/46.)*.37),in_=fract(cell); float kept=step(.62,fract(sin(dot(floor(cell),vec2(12.9898,78.233)))*43758.5453)); float bank=(1.-kept)*3.+min(min(in_.x,1.-in_.x)*46.,min(in_.y,1.-in_.y)*17.); float far=length(vW-cameraPosition);
        float level=texture2D(tNoise,vW.xz*.004).r*.5+texture2D(tNoise,vW.xz*.0013+.3).r*.5; float wet=smoothstep(.98,.72,level+1.-uSeason.x*1.3)*smoothstep(.75,.95,vLand.y)*mix(smoothstep(.4,1.,bank),.94,smoothstep(350.,1200.,far));
        vec3 way=(vW-cameraPosition)/far; float w=texture2D(tNoise,vW.xz*.045+uTime*.006).r-texture2D(tNoise,vW.xz*.052-uTime*.005+.4).r; vec3 nn=normalize(vec3(w*.10,1.,w*.07)); vec3 r=reflect(way,nn); r.y=abs(r.y);
        float f=.05+.95*pow(1.-max(dot(-way,nn),0.),4.); vec3 sea=mix(vec3(.15,.125,.07)*(uLight*.85+.05),mix(uHorizon,uZenith,pow(r.y,.5)),f*.9)+uLight*(pow(max(dot(r,uSun),0.),220.)*3.+pow(max(dot(r,uSun),0.),24.)*.12);
        // this runs after the picture's colours are made ready for the screen, so the water needs the same
        #ifdef TONE_MAPPING
          sea=toneMapping(sea);
        #endif
        gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(sea,1.)).rgb,wet); }`:""}
      { vec3 way=vW-cameraPosition; float far=length(way); way/=max(far,.001);
        float low=exp(-max(vW.y,0.)/260.);
        float haze=1.-exp(-pow(far*uHaze,1.25)*(.35+.65*low));
        haze*=1.-insideHall(vW)*.9;
        vec3 air=mix(fogColor,uGlow,pow(max(dot(way,uSun),0.),5.)*.75);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,air,clamp(haze,0.,1.)); }`),s.fragmentShader=r,i.userData.shader=s},i.customProgramCacheKey=()=>"d"+e+t+n,i}var Tg=`
  { vec2 p=vW.xz; vec3 grain=texture2D(map,p*.021).rgb; float near=texture2D(map,p*.17).r; float wide=texture2D(map,p*.0023).r;
    float g=grain.r*.5+near*.5;
    vec3 sand=mix(vec3(.50,.315,.165),vec3(.63,.43,.245),smoothstep(.55,1.,wide))*(.40+.70*g);
    vec3 dirt=mix(vec3(.30,.205,.125),vec3(.45,.325,.205),wide)*(.38+.78*g); dirt=mix(dirt,sand,uEmpty);
    // fields: long strips between ditches, each in its own state
    vec2 cell=vec2(p.x/46.,p.y/17.+floor(p.x/46.)*.37); vec2 id=floor(cell), in_=fract(cell);
    float h=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453);
    float rows=.86+.14*sin(p.y*7.)+.1*(near-.8);
    vec3 crop=h<.42?vec3(.17,.28,.07):h<.66?vec3(.30,.37,.10):h<.84?vec3(.60,.47,.18):vec3(.24,.16,.09);
    // x is the flood, y the growing, z the harvest. Without any of them every field is in its own state.
    crop=mix(crop,vec3(.20,.15,.09),uSeason.x); crop=mix(crop,mix(vec3(.13,.29,.05),vec3(.25,.40,.09),h),uSeason.y); crop=mix(crop,mix(vec3(.72,.50,.15),vec3(.56,.40,.13),h),uSeason.z);
    crop=mix(crop*rows*(.42+.5*g),sand,uEmpty*.0);
    float ditch=min(min(in_.x,1.-in_.x)*46.,min(in_.y,1.-in_.y)*17.); ditch=mix(ditch,9.,uSeason.x*.8);
    crop=mix(vec3(.09,.12,.07),mix(vec3(.30,.27,.12)*g*1.2,crop,smoothstep(1.,2.2,ditch)),smoothstep(.25,.7,ditch));
    float steep=1.-smoothstep(.62,.90,normalize(vUp).y);
    float bed=texture2D(map,vec2(p.x+p.y,vW.y*3.1)*.0065).r*.6+texture2D(map,vec2(vW.y*.031,(p.x-p.y)*.0012)).r*.4;
    float gully=texture2D(map,vec2((p.x+p.y)*.011,vW.y*.0012)).r; vec3 rock=mix(vec3(.30,.18,.10),vec3(.66,.44,.26),smoothstep(.66,1.,bed))*(.5+.6*g)*mix(.45,1.12,smoothstep(.62,.95,gully));
    if(vLand.x<-.5) steep=0.; vec3 c=mix(sand,dirt,max(vLand.x,0.)); c=mix(c,crop,vLand.y); c=mix(c,rock,steep*(1.-vLand.y));
    c=mix(c,vec3(.13,.11,.07)*(.6+.6*g),vLand.z);
    diffuseColor.rgb*=c*1.12; }`,yn=i=>new Ts({roughness:.95,metalness:0,...i}),vo={},Ag={stone:8,mud:7,walls:16,walls2:16,maat:8,ceiling:5,plain:4,granite:8,gold:4,cloth:3,wood:3,paving:9};function dn(i){if(vo[i])return vo[i];let[e,t]=i.split("-"),n=t==="old"?1:t==="used"?.45:0,s=(a,o)=>({normalMap:fn(a+"-n"),normalScale:new Be(o,o)}),r={stone:()=>ln(yn({map:fn("stone",1),...s("stone",.9),vertexColors:!0})),paving:()=>ln(yn({map:fn("stone",1),...s("stone",.7),vertexColors:!0})),mud:()=>ln(yn({map:fn("mud",1),...s("mud",1.1),vertexColors:!0})),...Object.fromEntries(["walls","walls2","maat"].map(a=>[a,()=>ln(yn({map:fn(a,1),...s(a,1.5),vertexColors:!0,roughness:.88}),{worn:n})])),column:()=>ln(yn({map:fn("column",1),...s("column",1.4),vertexColors:!0,roughness:.88}),{worn:n}),capital:()=>ln(yn({map:fn("capital",1),vertexColors:!0,roughness:.88}),{worn:n}),ceiling:()=>ln(yn({map:fn("ceiling",1),vertexColors:!0})),obelisk:()=>ln(yn({map:fn("obelisk",1),...s("obelisk",1.4),vertexColors:!0,roughness:.5})),granite:()=>ln(yn({map:fn("ground"),vertexColors:!0,roughness:.55})),gold:()=>ln(yn({color:"#ffc65a",metalness:.75,roughness:.32,emissive:"#6b3c06",emissiveIntensity:.5,vertexColors:!0})),plain:()=>ln(yn({map:fn("ground"),vertexColors:!0})),cloth:()=>ln(yn({map:fn("ground"),vertexColors:!0,side:Zt})),ground:()=>ln(yn({map:fn("ground"),...s("ground",.55)}),{ground:!0})}[e]();return vo[i]=r}var Th=()=>Object.values(vo),cr=new Re,bn=new U,Eh=new Ge,Ke=class{constructor(){this.sets={},this.m=new lt,this.stack=[],this.tint=[1,1,1],this.name="stone"}use(e,t){return this.name=e,t&&this.dye(t),this}dye(e){return cr.set(e),this.tint=[cr.r,cr.g,cr.b],this}at(e,t,n,s,r,a=0,o=0){return this.stack.push(this.m.clone()),this.m.multiply(new lt().makeTranslation(e,t,n)).multiply(new lt().makeRotationFromEuler(new si(a,s,o,"YXZ"))),r(),this.m=this.stack.pop(),this}get set(){return this.sets[this.name]??={p:[],n:[],u:[],c:[],i:[]}}quad(e,t,n,s,r,a=[1,1,1,1]){let o=this.set,c=o.p.length/3,h=new U().subVectors(bn.fromArray(t).clone(),new U().fromArray(e)).cross(new U().fromArray(s).sub(new U().fromArray(e)));Eh.getNormalMatrix(this.m),h.applyMatrix3(Eh).normalize(),[e,t,n,s].forEach((l,u)=>{bn.fromArray(l).applyMatrix4(this.m),o.p.push(bn.x,bn.y,bn.z),o.n.push(h.x,h.y,h.z),o.u.push(r[u][0],r[u][1]),o.c.push(this.tint[0]*a[u],this.tint[1]*a[u],this.tint[2]*a[u])}),o.i.push(c,c+1,c+2,c,c+2,c+3)}box(e,t,n,s,r,a,o={}){let[c,h]=o.top||[s,a],l=Ag[this.name.split("-")[0]]||8,u=o.low??.72,f=o.ox||0,m=o.oz||0,g=[[-s/2,a/2],[s/2,a/2],[s/2,-a/2],[-s/2,-a/2]].map(([w,C])=>[e+w,t,n+C]),x=[[-c/2,h/2],[c/2,h/2],[c/2,-h/2],[-c/2,-h/2]].map(([w,C])=>[e+w+f,t+r,n+C+m]),p=o.fit?0:t/l,d=o.fit?o.fit:(t+r)/l,_=o.fit?r/o.fit:l,v=o.fit?0:(e*.618+n*.37)/l;for(let w=0;w<4;w++){let C=(w+1)%4,b=w%2?a:s,T=w%2?h:c,P=o.shift||0;this.quad(g[w],g[C],x[C],x[w],[[v+P,p],[v+P+b/_,p],[v+P+(b+T)/2/_,d],[v+P+(b-T)/2/_,d]],[u,u,1,1])}return o.noTop||this.quad(x[0],x[1],x[2],x[3],[[0,0],[c/l,0],[c/l,h/l],[0,h/l]]),o.under&&this.quad(g[3],g[2],g[1],g[0],[[0,0],[s/l,0],[s/l,a/l],[0,a/l]]),this}add(e,t=0,n=0,s=0,r={}){let a=e,o=this.set,c=o.p.length/3,h=a.attributes.position,l=a.attributes.normal,u=a.attributes.uv,f=a.attributes.color,m=this.m.clone().multiply(new lt().compose(new U(t,n,s),new Pn().setFromEuler(new si(r.rx||0,r.ry||0,r.rz||0,"YXZ")),new U(...r.s?r.s.length?r.s:[r.s,r.s,r.s]:[1,1,1]))),g=new Ge().getNormalMatrix(m),[x,p]=r.uv||[1,1];for(let v=0;v<h.count;v++){bn.fromBufferAttribute(h,v).applyMatrix4(m),o.p.push(bn.x,bn.y,bn.z),bn.fromBufferAttribute(l,v).applyMatrix3(g).normalize(),o.n.push(bn.x,bn.y,bn.z),o.u.push(u?u.getX(v)*x:0,u?u.getY(v)*p:0);let w=f?[f.getX(v),f.getY(v),f.getZ(v)]:[1,1,1];o.c.push(this.tint[0]*w[0],this.tint[1]*w[1],this.tint[2]*w[2])}let d=a.index,_=r.s&&r.s.length&&r.s[0]*r.s[1]*r.s[2]<0;for(let v=0;v<(d?d.count:h.count);v+=3){let w=[0,1,2].map(C=>c+(d?d.getX(v+C):v+C));_?o.i.push(w[1],w[0],w[2]):o.i.push(...w)}return this}geometry(e){let t=this.sets[e],n=new Nt;return n.setAttribute("position",new Ze(t.p,3)),n.setAttribute("normal",new Ze(t.n,3)),n.setAttribute("uv",new Ze(t.u,2)),n.setAttribute("color",new Ze(t.c,3)),n.setIndex(t.i),n}meshes(e,{cast:t=!0}={}){for(let n in this.sets){let s=new vt(this.geometry(n),dn(n));s.castShadow=t,s.receiveShadow=!0,e.add(s)}return e}},Cs=new dt;function gt(i,e,t,{cast:n=!0,receive:s=!0}={}){let r=[];for(let a in i.sets){let o=new vn(i.geometry(a),dn(a),e.length);e.forEach((c,h)=>{Cs.position.set(c[0],c[1],c[2]),Cs.rotation.set(c[6]||0,c[3]||0,c[7]||0,"YXZ"),Array.isArray(c[4])?Cs.scale.set(...c[4]):Cs.scale.setScalar(c[4]||1),Cs.updateMatrix(),o.setMatrixAt(h,Cs.matrix),c[5]&&o.setColorAt(h,cr.set(c[5]))}),o.castShadow=n,o.receiveShadow=s,t.add(o),r.push(o)}return r}var Ah={},nt=(i,e=16)=>new Es(i.map(([t,n])=>new Be(t,n)),e),be=(i=10,e=7)=>Ah["b"+i+e]??=new Xn(1,i,e),te=(i,e,t,n=8,s=!1)=>Ah[[i,e,t,n,s]]??=new Wn(i,e,t,n,1,s).translate(0,t/2,0),Rh,Ch=()=>fetch(ri.url+"statues.json"+ri.version).then(i=>i.ok?i.json():Promise.reject(new Error("no statues"))).then(i=>Rh=i).catch(()=>Xi.count+=1),_o=i=>Uint8Array.from(atob(i),e=>e.charCodeAt(0));function Vn(i,e,{headless:t=!1,onlyHead:n=!1}={}){let s=Rh[i],r=new Uint16Array(_o(s.p).buffer),a=new Int8Array(_o(s.n).buffer),o=_o(s.c),c=new Uint16Array(_o(s.i).buffer);s.whole&&(c=c.slice(0,s.whole).length?Uint16Array.from([...c.slice(0,s.whole),...c.slice(s.head)]):c);let h=e/s.hi[1],l=new Float32Array(r.length),u=new Float32Array(r.length),f=new Float32Array(r.length/3*2),m=(s.lo[2]+s.hi[2])/2;for(let p=0;p<r.length;p+=3){l[p]=(r[p]*s.s+s.lo[0])*h,l[p+1]=(r[p+1]*s.s+s.lo[1])*h,l[p+2]=(r[p+2]*s.s+s.lo[2]-m)*h;let d=.35+.65*(o[p/3]/255);u[p]=d,u[p+1]=d*ht(.9,1,d),u[p+2]=d*ht(.8,1,d),f[p/3*2]=(l[p]+l[p+2])/4,f[p/3*2+1]=l[p+1]/4}let g=e*.745;(t||n)&&(c=c.filter((p,d)=>{let _=d-d%3,v=Math.min(l[c[_]*3+1],l[c[_+1]*3+1],l[c[_+2]*3+1]);return n?v>g:v<=g}));let x=new Nt;return x.setAttribute("position",new Mt(l,3)),x.setAttribute("normal",new Mt(Float32Array.from(a,p=>p/127),3)),x.setAttribute("uv",new Mt(f,2)),x.setAttribute("color",new Mt(u,3)),x.setIndex(new Mt(c,1)),x}function Ps(i,e,t,n,s,r,a,o=1.6,c=()=>0){for(let h=0;h<a;h++){let l=e()*wi,u=Math.sqrt(e()),f=t+Math.cos(l)*u*s,m=n+Math.sin(l)*u*r,g=o*(.35+e()*e());i.at(f,c(f,m)+(1-u)*o*1.1-.2,m,e()*wi,()=>i.box(0,0,0,g*e.between(.9,2),g,g*e.between(.8,1.3),{under:!0}),e.between(-.5,.5),e.between(-.5,.5))}}var Rt=0,nn=1,Ln=2,Et={body:0,legs:[1,2],arms:[3,4],basket:5,spear:6,dress:7,wig:8,shield:9,chest:10,cropped:11,sidelock:12,head:13,headcloth:14,collar:15},ne=2.29,sn=.38,Is=.58,qt=.638,qi={hip:sn*ne,knee:(sn-.18)*ne,shoulder:Is*ne,elbow:(Is-.125)*ne,neck:qt*ne},oi="#17110f",Ph="#e6dcc6",lr=class{constructor(){this.d={position:[],normal:[],limb:[],dye:[],shade:[]},this.index=[]}add(e,t,n,s,r,a,o,c="#ffffff",h=0,l=0){let u=new lt().compose(new U(t,n,s),new Pn().setFromEuler(new si(h,0,l)),new U(...r)),f=new Ge().getNormalMatrix(u),m=this.d.limb.length,g=e.attributes.position,x=e.attributes.normal,p=new U,d=new Re(c);for(let _=0;_<g.count;_++)p.fromBufferAttribute(g,_).applyMatrix4(u),this.d.position.push(p.x,p.y,p.z),p.fromBufferAttribute(x,_).applyMatrix3(f).normalize(),this.d.normal.push(p.x,p.y,p.z),this.d.limb.push(a),this.d.dye.push(o),this.d.shade.push(d.r,d.g,d.b);for(let _=0;_<e.index.count;_++)this.index.push(m+e.index.getX(_));return this}},Ih=new Hi(1,1,1),ai=[ne,ne,ne];function Rg(i,e){let t=new Xn(1,i,e),n=t.attributes.position;for(let s=0;s<n.count;s++){let r=n.getY(s),a=r<0?1+r*.3:1;n.setXYZ(s,n.getX(s)*.046*a,r*.061,n.getZ(s)*.054*a)}return t.computeVertexNormals(),t}var Cg=i=>new Xn(1,i,5,0,Math.PI*2,0,Math.PI*.4).scale(.053,.068,.061),Pg=(i,e,t)=>new Xn(1,i,4,Math.PI-.3,Math.PI+.6,Math.PI*.4,Math.PI*e).scale(.053*t,.068,.061*t),Ig=i=>new Es([[.047,-.026],[.061,-.02],[.06,.02],[.052,.066],[.038,.066],[.038,-.026],[.047,-.026]].map(([e,t])=>new Be(e,t)),i,Math.PI*.36,Math.PI*1.28);function yo(i){let e=new lr,t=i===0,n=i===2,s=n?1:.6,r=x=>Math.max(5,Math.round(x*s)),a=(x,p)=>be(r(x),Math.max(4,Math.round(p*s))),o=(x,p)=>nt(x,r(p)),c=(x,p,d,_,v,w,C,b,T,P=0,y=0)=>e.add(Ih,x*ne,p*ne,d*ne,[_*ne,v*ne,w*ne],C,b,T,P,y),{body:h,legs:l,arms:u,head:f}=Et,m=sn-.355;if(t){for(let x of[0,1]){let p=x?1:-1;c(p*.04,sn-.17,0,.05,.36,.055,l[x],nn),c(p*.112,Is-.12,0,.043,.26,.048,u[x],nn)}e.add(te(.066,.086,.2,5,!0),0,(sn-.155)*ne,0,[ne,ne,ne*.84],h,Ln).add(te(.088,.06,.235,5),0,(sn-.01)*ne,0,[ne,ne,ne*.64],Et.chest,nn),e.add(be(5,4),0,(qt+.043)*ne,.006*ne,[.047*ne,.066*ne,.055*ne],f,nn).add(be(5,4),0,(qt+.062)*ne,-.012*ne,[.056*ne,.058*ne,.058*ne],Et.cropped,Rt,oi).add(be(5,4),0,(qt+.04)*ne,-.014*ne,[.062*ne,.078*ne,.056*ne],Et.wig,Rt,oi)}else{let x=o([[0,-.03],[.058,-.012],[.06,.01],[.055,.055],[.07,.11],[.084,.16],[.084,.192],[.062,.214],[.028,.226],[.024,.275]],12);if(e.add(x,0,sn*ne,0,[ne,ne,ne*.66],Et.chest,nn),n)for(let T of[-1,1])e.add(be(8,6),T*.034*ne,(sn+.165)*ne,.047*ne,[.038*ne,.024*ne,.009*ne],Et.chest,nn);e.add(Rg(r(12),r(10)),0,(qt+.045)*ne,.006*ne,ai,f,nn).add(te(5e-4,.0095,.03,4),0,(qt+.03)*ne,.057*ne,ai,f,nn,"#ffffff",-.25);for(let T of[-1,1])c(T*.018,qt+.0508,.0525,.015,.0055,.006,f,Rt,"#2a1710"),c(T*.018,qt+.0612,.053,.019,.003,.006,f,Rt,"#2a1710"),e.add(be(5,4),T*.046*ne,(qt+.043)*ne,0,[.008*ne,.014*ne,.01*ne],f,nn);c(0,qt+.018,.052,.02,.004,.006,f,nn,"#a07060");let p=Cg(r(12)),d=(T,P,y,M)=>e.add(p,0,(qt+.047)*ne,.004*ne,ai,T,Rt,P).add(Pg(r(10),y,M),0,(qt+.047)*ne,.004*ne,ai,T,Rt,P);d(Et.cropped,oi,.22,1),d(Et.headcloth,"#f3ead6",.24,1.02),c(0,qt-.02,-.056,.05,.06,.014,Et.headcloth,Rt,"#dccfb2",.2),d(Et.wig,oi,.2,1),e.add(Ig(r(12)),0,qt*ne,0,ai,Et.wig,Rt,oi);for(let T of[-1,1])c(T*.05,qt+.02,.014,.016,.092,.026,Et.wig,Rt,oi);c(0,qt+.07,.05,.076,.014,.012,Et.wig,Rt,oi),e.add(be(7,5),-.038*ne,(qt+.082)*ne,-.006*ne,[.02*ne,.018*ne,.024*ne],Et.sidelock,Rt,oi).add(be(7,5),-.054*ne,(qt+.04)*ne,-.008*ne,[.012*ne,.045*ne,.014*ne],Et.sidelock,Rt,oi),e.add(o([[.03,.232],[.05,.222],[.072,.21],[.088,.186],[.086,.18]],12),0,sn*ne,.001*ne,[ne*1.02,ne,ne*.74],Et.collar,Rt,"#c9a24a");let _=o([[0,-.028],[.024,-.018],[.029,.004],[.024,.05],[.019,.125]],7),v=o([[0,-.016],[.019,-.004],[.021,.03],[.013,.112]],7),w=o([[0,-.02],[.032,0],[.034,.07],[.028,.18]],8),C=o([[0,-.024],[.026,-.008],[.029,.05],[.016,.15],[.018,.18]],7),b=Math.PI;for(let T of[0,1]){let P=T?1:-1;e.add(w,P*.04*ne,sn*ne,0,ai,l[T],nn,"#ffffff",0,b).add(C,P*.04*ne,(sn-.18)*ne,0,ai,l[T]+20,nn,"#ffffff",0,b),c(P*.04,m+.01,.024,.036,.02,.085,l[T]+20,nn),e.add(_,P*.09*ne,Is*ne,0,ai,u[T],nn,"#ffffff",0,b-P*.09).add(v,P*.101*ne,(Is-.125)*ne,0,ai,u[T]+20,nn,"#ffffff",0,b).add(a(6,5),P*.101*ne,(Is-.253)*ne,0,[.016*ne,.023*ne,.019*ne],u[T]+20,nn)}e.add(o([[.092,-.165],[.088,-.09],[.078,-.01],[.062,.04],[.056,.045]],12),0,sn*ne,0,[ne,ne,ne*.86],h,Ln).add(o([[.064,.026],[.0635,.047]],12),0,sn*ne,0,[ne,ne,ne*.86],h,Ln,Ph),c(0,sn-.06,.074,.05,.17,.008,h,Ln,Ph,-.09)}e.add(t?te(.066,.09,.34,5,!0):o([[.094,-.325],[.09,-.2],[.087,-.07],[.078,0],[.062,.045],[.06,.06]],12),0,(t?sn-.325:sn)*ne,0,[ne,ne,ne*.84],Et.dress,Ln),e.add(n?o([[.12,0],[.2,.05],[.25,.2],[.24,.25],[.2,.22]],10):te(.24,.17,.24,t?4:6),0,1.72,0,[1,1,1],Et.basket,Rt,"#a8814c"),e.add(te(.016,.016,2.1,4,!0),.31,0,.16,[1,1,1],Et.spear,Rt,"#6b4526").add(te(.002,.05,.24,4),.31,2.08,.16,[1,1,1],Et.spear,Rt,"#b06a3a");let g=t?5:12;if(e.add(te(.26,.26,.04,g),-.3,1.2,.24,[1,1,1],Et.shield,Rt,"#eadcc0",Math.PI/2).add(Ih,-.3,.92,.26,[.52,.56,.04],Et.shield,Rt,"#eadcc0"),!t)for(let[x,p,d]of[[-.22,1.22,.1],[-.4,.98,.07],[-.2,.84,.06]])e.add(te(d,d,.05,7),x,p,.262,[1,1,1],Et.shield,Rt,"#7a4526",Math.PI/2);return e}var Lg={walk:0,stand:1,work:2,pull:3,cheer:4,sit:5,carry:6,guard:7,march:8,pour:9};function fc(i){let e=new lr,t=be(8,6),n=c=>te(.07,.05,c,4,!0),[s,r,a,o]={ox:[1.5,.95,.42,"#7a4a2a"],donkey:[1.15,.8,.3,"#8c8074"],goat:[.75,.48,.2,"#5b4130"]}[i];if(e.add(t,0,r+a*.55,0,[a*.95,a*.95,s*.56],0,Ln),[[-1,1,1],[1,1,2],[-1,-1,2],[1,-1,1]].forEach(([c,h,l])=>e.add(n(r),c*a*.55,0,h*s*.36,[1,1,1],l,Ln)),e.add(te(a*.35,a*.5,s*.42,6),0,r+a*.7,s*.42,[1,1,1],0,Ln,"#ffffff",.75),e.add(t,0,r+a*1.75,s*.86,[a*.36,a*.38,s*.2],0,Ln),i!=="donkey")for(let c of[-1,1])e.add(te(.008,.035,i==="ox"?.6:.26,4),c*a*.25,r+a*2.05,s*.8,[1,1,1],0,Rt,"#d9c9a6",i==="ox"?.2:-.7,-c*.55);else{for(let c of[-1,1])e.add(te(.01,.045,.26,4),c*.08,r+a*2,s*.74,[1,1,1],0,Ln,"#ffffff",0,-c*.2);for(let c of[-1,1])e.add(t,c*.36,r+.12,-.05,[.2,.3,.4],5,Rt,"#a5804f")}return e.add(te(.02,.03,r*.7,3,!0),0,r*.5,-s*.54,[1,1,1],0,Ln),e}var Dg=`
  attribute float limb,dye; attribute vec3 shade; attribute vec4 from,to; attribute vec4 how; attribute vec3 skin,cloth;
  uniform float uTime; varying vec3 vTint;
  mat2 turn(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
  void pose(inout vec3 p, inout vec3 n){
    float speed=how.x, phase=how.y, kind=floor(how.z+.5), extra=floor(how.w/10.), size=from.w; float robe=mod(how.w,10.);
    vec3 way=to.xyz-from.xyz; float len=max(length(way.xz),.001); vec2 dir=way.xz/len; float t=0.;
    vec3 at=from.xyz;
    if(to.w>1.5){ t=clamp((uTime-phase)*speed/len,0.,1.); at=mix(from.xyz,to.xyz,t); if(to.w>2.5) size*=smoothstep(0.,.02,t)*(1.-smoothstep(.97,1.,t)); else if(t>=1.) speed=0.; } // goes once, and then stays or is gone
    else if(speed>0.){ float d=uTime*speed+phase*len*2.; if(to.w>.5){ t=fract(d/len); } else { float k=mod(d,2.*len); t=k<len?k/len:2.-k/len; if(k>=len) dir=-dir; } at=mix(from.xyz,to.xyz,t); if(to.w>.5) size*=smoothstep(0.,.02,t)*(1.-smoothstep(.98,1.,t)); }
    float beat=uTime*(speed>0.?speed*3.4:2.6)/max(from.w,.4)+phase*40.;
    bool hide=false;
    if(limb>4.5&&limb<5.5) hide=!(kind==6.); if(limb>5.5&&limb<6.5) hide=!(kind==7.||kind==8.); if(limb>8.5&&limb<9.5) hide=!(kind==7.||kind==8.);
    if(limb>6.5&&limb<7.5) hide=robe<.5;
    // hair: a child has a sidelock, a priest none, and everybody else is different
    bool child=from.w<.75; float look=fract(phase*7.31+from.x*.37), hair=child?12.:robe>2.5?0.:robe>.5?8.:look<.1?14.:look<.46?8.:look<.56?0.:11.;
    if(!(BEAST)){ if(limb<.5&&robe>.5) hide=true; if((limb>7.5&&limb<8.5)||(limb>10.5&&limb<12.5)||(limb>13.5&&limb<14.5)) hide=abs(limb-hair)>.5; if(limb>14.5&&limb<15.5) hide=robe<.5||robe>1.5;
      if(child&&(abs(limb-13.)<.5||abs(limb-12.)<.5)){ p.xz*=1.25; p.y=NECK+(p.y-NECK)*1.25; } }
    float swing=0., hip=HIP, sh=SHOULDER, low=step(20.,limb), part=limb-20.*low, fold=0.;
    if(BEAST){ hip=.8; sh=2.; }
    if(part>.5&&part<2.5){ float s=part<1.5?1.:-1.; swing=speed>0.?sin(beat)*s*(kind==3.?.55:.42):0.; fold=speed>0.?.12+.75*max(0.,cos(beat)*-s):.03; if(kind==5.){ swing=-1.95; fold=2.35; } else if(robe>.5){ swing*=.42; fold*=.35; }
      if(low>.5){ mat2 q=turn(fold); p.yz=(p.yz-vec2(KNEE,0.))*q+vec2(KNEE,0.); n.yz=n.yz*q; } mat2 r=turn(swing); p.yz=(p.yz-vec2(hip,0.))*r+vec2(hip,0.); n.yz=n.yz*r; }
    if(part>2.5&&part<4.5){ float s=part<3.5?-1.:1.; swing=speed>0.?sin(beat)*s*.42:.06*sin(beat*.4); fold=speed>0.?-.4:-.16;
      if(kind==2.) swing=-1.3-.9*sin(beat*1.6+(s>0.?.2:0.)); if(kind==3.) swing=-1.35; if(kind==4.) swing=-2.6+.35*sin(beat*2.2+s); if(kind==6.) swing=s>0.?-2.75:swing; if(kind==7.||kind==8.) swing=s>0.?-.45:-.35; if(kind==9.) swing=-1.1; if(kind==5.) swing=-.7+.25*sin(beat);
      if(kind==2.) fold=-.35-.3*sin(beat*1.6); if(kind==3.) fold=-.25; if(kind==4.) fold=-.5; if(kind==6.) fold=s>0.?-.75:fold; if(kind==7.||kind==8.) fold=s>0.?-1.2:-1.; if(kind==9.) fold=-.5; if(kind==5.) fold=-.8;
      if(low>.5){ mat2 q=turn(fold); p.yz=(p.yz-vec2(ELBOW,0.))*q+vec2(ELBOW,0.); n.yz=n.yz*q; } mat2 r=turn(swing); p.yz=(p.yz-vec2(sh,0.))*r+vec2(sh,0.); n.yz=n.yz*r; }
    if(kind==3.){ mat2 r=turn(.42); p.yz=(p.yz-vec2(.1,0.))*r+vec2(.1,0.); n.yz=n.yz*r; }
    if(kind==2.){ float k=.28+.12*sin(beat*1.6); if(p.y>.8){ mat2 r=turn(k); p.yz=(p.yz-vec2(.8,0.))*r+vec2(.8,0.); n.yz=n.yz*r; } }
    if(kind==5.) p.y-=.78;
    if(speed>0.) p.y+=abs(cos(beat))*.035;
    if(kind==4.) p.y+=.06*abs(sin(beat*2.2));
    if(hide) p=vec3(0.,.5,0.); if(distance(cameraPosition.xz,at.xz)<1.7) p=vec3(0.);
    p*=size;
    p=vec3(p.x*dir.y+p.z*dir.x, p.y, -p.x*dir.x+p.z*dir.y); n=vec3(n.x*dir.y+n.z*dir.x, n.y, -n.x*dir.x+n.z*dir.y);
    p+=at;
    vTint=shade*(dye<.5?vec3(1.):dye<1.5?(limb>9.5&&limb<10.5&&robe>1.5&&robe<2.5&&position.y<CHEST?cloth:skin):cloth);
  }`,Ug=i=>i.toFixed(3),Ng={HIP:qi.hip,KNEE:qi.knee,SHOULDER:qi.shoulder,ELBOW:qi.elbow,NECK:qi.neck,CHEST:qi.shoulder-.06},Oh=i=>Dg.replaceAll("BEAST",i?"true":"false").replace(/\b(HIP|KNEE|SHOULDER|ELBOW|NECK|CHEST)\b/g,e=>Ug(Ng[e]));function Lh(i){let e=ln(new Ts({roughness:.85,side:Zt})),t=e.onBeforeCompile;return e.onBeforeCompile=(n,s)=>{t(n,s),n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
`+Oh(i)).replace("#include <beginnormal_vertex>","vec3 moved=position; vec3 objectNormal=normal; pose(moved,objectNormal);").replace("#include <begin_vertex>","vec3 transformed=moved;"),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vTint;`).replace("#include <color_fragment>","diffuseColor.rgb*=vTint;")},e.customProgramCacheKey=()=>"people"+i,e}var Dh=i=>new Bt({uniforms:ut,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-6,side:Zt,stencilWrite:!0,stencilRef:1,stencilFunc:ph,stencilZPass:dh,vertexShader:`uniform vec3 uSun; varying float vAway; ${Oh(i)}
    void main(){ vec3 p=position,n=normal; pose(p,n); float ground=from.y; vec3 way=to.xyz-from.xyz; if(how.x>0.){ float l=max(length(way.xz),.001); ground=from.y+way.y*clamp(dot(p.xz-from.xz,way.xz)/(l*l),0.,1.); }
      float up=max(p.y-ground,0.); vec3 s=uSun; float lift=max(s.y,.16); p.xz-=s.xz/lift*up; p.y=ground+.035; vec4 v=viewMatrix*vec4(p,1.); vAway=-v.z; gl_Position=projectionMatrix*v; }`,fragmentShader:"uniform float uNight; varying float vAway; void main(){ gl_FragColor=vec4(.10,.06,.04,.5*(1.-uNight)*(1.-smoothstep(150.,240.,vAway))); }"}),Og,Fg=()=>Og??={person:{fine:yo(2),middle:yo(1),rough:yo(0),look:Lh(!1),dark:Dh(!1)},...Object.fromEntries(["ox","donkey","goat"].map(i=>[i,{fine:fc(i),middle:fc(i),rough:fc(i),look:Lh(!0),dark:Dh(!0)}]))},kg=["#f3ead6","#efe4cc","#f6efdf","#e6d9bb","#f1e8d2","#dccfb2"],zg=["#efe6d0","#e6d4ae","#b5523a","#3f6d86","#c98f3a","#dcd0b4","#6f7f4a","#a9572f"],Bg=["#9c5530","#8f4c2a","#a96236","#844626","#94512e","#6a3620"],Hg={ox:["#7a4a2a","#e6d9c2","#3a2a20","#a06a3c"],donkey:["#8c8074","#75695e","#a09184"],goat:["#5b4130","#d8cbb4","#2d241d","#94775a"]},bo=class{constructor(e=1){this.r=wt(e),this.list=[],this.group=new ct,this.cells=[],this.puffs=[],this.lamps=[],this.count=0}person(e,t,n={}){let s=this.r,r=Lg[n.pose||"walk"],a=n.woman??(n.pose===void 0&&s()<.42),o=n.priest,c=[0,3,6,8].includes(r)&&!n.still,h=o?3:a?2:n.robe?1:0;this.list.push({kind:"person",from:e,to:t,speed:c?n.speed??s.between(.9,1.5):0,phase:n.phase??s(),pose:r,loop:+(n.loop||0),robe:h,size:(n.size??s.between(.93,1.05))*(a?.95:1),skin:n.skin||s.pick(Bg),cloth:n.cloth||(a?s.pick(zg):s.pick(kg))})}beast(e,t,n,s={}){let r=this.r;this.list.push({kind:e,from:t,to:n,speed:s.still?0:s.speed??r.between(.5,.9),phase:s.phase??r(),pose:s.load?6:s.still?1:0,loop:+(s.loop||0),robe:0,size:(s.size??1)*r.between(.9,1.08),skin:"#ffffff",cloth:r.pick(Hg[e])})}gather(e,t,n,s,r,a,o={}){for(let c=0;c<a;c++){let h=this.r()*wi,l=Math.sqrt(this.r()),u=e+Math.cos(h)*l*s,f=n+Math.sin(h)*l*r,m=o.face||[u+this.r()-.5,0,f+this.r()-.5];this.person([u,t,f],[m[0],t,m[2]],{pose:"stand",woman:this.r()<.4,...o})}}smoke(e,t,n,s={}){this.puffs.push({x:e,y:t,z:n,size:1,up:1,count:14,dark:.5,fire:0,...s})}lamp(e,t,n,s=1){this.lamps.push([e,t,n,s])}finish(e=64){let t=new Map;for(let r of this.list){let a=r.kind+Math.floor((r.from[0]+r.to[0]*(r.speed?1:0))/(r.speed?2:1)/e)+","+Math.floor((r.from[2]+r.to[2]*(r.speed?1:0))/(r.speed?2:1)/e);t.has(a)?t.get(a).push(r):t.set(a,[r])}let n=new Re,s=Fg();for(let r of t.values()){let a=r.length,o={from:new Float32Array(a*4),to:new Float32Array(a*4),how:new Float32Array(a*4),skin:new Float32Array(a*3),cloth:new Float32Array(a*3)},c=new zn,h=new U;r.forEach((_,v)=>{o.from.set([..._.from,_.size],v*4),o.to.set([..._.to,_.loop],v*4),o.how.set([_.speed,_.phase,_.pose,_.robe],v*4),n.set(_.skin).toArray(o.skin,v*3),n.set(_.cloth).toArray(o.cloth,v*3),c.expandByPoint(h.fromArray(_.from)),_.speed&&c.expandByPoint(h.fromArray(_.to))});let l=Object.entries(o).map(([_,v])=>[_,new _n(v,v.length/a)]),u=c.getBoundingSphere(new ii);u.radius+=4;let f=(_,v)=>{let w=new Mi;for(let[b,T]of Object.entries(_.d))w.setAttribute(b,new Ze(T,b==="limb"||b==="dye"?1:3));w.setIndex(_.index),l.forEach(([b,T])=>w.setAttribute(b,T)),w.instanceCount=a,w.boundingSphere=u;let C=new vt(w,v);return C.receiveShadow=!0,this.group.add(C),C},m=s[r[0].kind],g=f(m.fine,m.look),x=f(m.middle,m.look),p=f(m.rough,m.look),d=f(m.rough,m.dark);d.renderOrder=2,this.cells.push({fine:g,middle:x,rough:p,dark:d,sphere:u,n:a})}return this.count=this.list.length,this.list=[],this.puffs.length&&this.group.add(Vg(this.puffs,this.r)),this.lamps.length&&this.group.add(Gg(this.lamps)),this.group}see(e,t=1){for(let n of this.cells){let s=Math.max(0,e.distanceTo(n.sphere.center)-n.sphere.radius);n.fine.visible=s<6*t,n.middle.visible=!n.fine.visible&&s<46*t,n.rough.visible=s>=46*t&&s<620*t,n.dark.visible=s<150*t&&ut.uNight.value<.9}}};function Fh(i,e){let t=new Mi;return t.setAttribute("position",new Ze([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),t.setIndex([0,1,2,0,2,3]),t.instanceCount=i,t}var Uh="varying vec2 vAt; varying vec4 vCol; varying float vSeed;",dc,Nh;function Vg(i,e){let t=i.reduce((c,h)=>c+h.count,0),n=Fh(t),s=new Float32Array(t*4),r=new Float32Array(t*4),a=0;for(let c of i)for(let h=0;h<c.count;h++,a++)s.set([c.x,c.y,c.z,c.size],a*4),r.set([(h+e()*.6)/c.count,c.up,c.dark,c.fire],a*4);n.setAttribute("a",new _n(s,4)),n.setAttribute("b",new _n(r,4)),dc??=new Bt({uniforms:{...ut,uLight:{value:new Re("#fff")}},transparent:!0,depthWrite:!1,vertexShader:`attribute vec4 a,b; uniform float uTime; ${Uh} void main(){ float life=fract(b.x+uTime*mix(.05,.55,b.w)/max(b.y,.3)); vSeed=b.x*17.; float s=a.w*(b.w>.5?mix(1.,.25,life):mix(.7,5.,life));
      vec3 p=a.xyz; p.y+=life*b.y*(b.w>.5?a.w*3.2:a.w*22.); p.x+=(b.w>.5?.15:1.)*(life*life*a.w*9.+sin(uTime*.7+b.x*30.)*life*a.w); p.z-=(b.w>.5?0.:life*life*a.w*4.);
      vec4 v=viewMatrix*vec4(p,1.); v.xy+=position.xy*s; vAt=position.xy; float al=smoothstep(0.,.12,life)*(1.-life); vCol=vec4(b.z,life,b.w,al); gl_Position=projectionMatrix*v; }`,fragmentShader:`uniform sampler2D tN; uniform float uNight; uniform vec3 uGlow; uniform vec3 uLight; ${Uh} void main(){ float d=length(vAt); float w=sin(vAt.x*3.+vSeed)*.12+sin(vAt.y*4.3+vSeed*2.)*.12+sin((vAt.x+vAt.y)*7.+vSeed*5.)*.06; float s=1.-smoothstep(.25,1.,d+w); if(s<.01) discard;
      if(vCol.z>.5) gl_FragColor=vec4(mix(vec3(1.7,.62,.10),vec3(.85,.10,.02),vCol.y),s*vCol.w*1.3); else gl_FragColor=vec4(mix(vec3(.75,.68,.58),vec3(.10,.085,.075),vCol.x)*mix(uLight,vec3(.10,.10,.14),uNight),s*vCol.w*mix(.16,.62,vCol.x)); 
      #include <colorspace_fragment>
    }`});let o=new vt(n,dc);return o.frustumCulled=!1,o.renderOrder=6,o}var kh=()=>dc?.uniforms.uLight.value;function Gg(i){let e=Fh(i.length);e.setAttribute("a",new _n(Float32Array.from(i.flat()),4)),Nh??=new Bt({uniforms:ut,transparent:!0,depthWrite:!1,blending:Br,vertexShader:"attribute vec4 a; uniform float uTime,uNight; varying vec2 vAt; varying float vB; void main(){ vAt=position.xy; vB=uNight*(.3+.7*smoothstep(6.,60.,-(viewMatrix*vec4(a.xyz,1.)).z))*(1.-.8*smoothstep(150.,1100.,-(viewMatrix*vec4(a.xyz,1.)).z))*(.8+.2*sin(uTime*9.+a.x*3.)*sin(uTime*5.3+a.z)); vec4 v=viewMatrix*vec4(a.xyz,1.); float s=a.w*1.0*max(1.,-v.z*.0022); v.xy+=position.xy*s; v.z+=.6; gl_Position=uNight<.02?vec4(2.,2.,2.,1.):projectionMatrix*v; }",fragmentShader:`varying vec2 vAt; varying float vB; void main(){ float d=length(vAt); float s=pow(max(0.,1.-d),2.2)+.9*smoothstep(.16,.05,d); gl_FragColor=vec4(vec3(1.,.50,.16)*s*vB*1.1,1.); 
      #include <colorspace_fragment>
    }`});let t=new vt(e,Nh);return t.frustumCulled=!1,t.renderOrder=5,t}function zh(i){let e=i.reduce((o,c)=>o+c.count,0),t=new Mi,n=wt(5);t.setAttribute("position",new Ze([0,0,-.35,0,0,.45,-1,0,-.1,0,0,.45,0,0,-.35,1,0,-.1],3)),t.instanceCount=e;let s=[],r=[];for(let o of i)for(let c=0;c<o.count;c++)s.push(o.x+n.between(-1,1)*o.spread*.3,o.y+n.between(-1,1)*o.spread*.12,o.z+n.between(-1,1)*o.spread*.3,o.spread*n.between(.6,1.2)),r.push(n()*.12+o.x,n.between(.8,1.15)*(o.speed||.12),o.size||.6,o.dark?1:0);t.setAttribute("a",new _n(Float32Array.from(s),4)),t.setAttribute("b",new _n(Float32Array.from(r),4));let a=new vt(t,new Bt({uniforms:ut,side:Zt,vertexShader:"attribute vec4 a,b; uniform float uTime; varying float vD; void main(){ float t=b.x*6.28+uTime*b.y; vec3 c=a.xyz+vec3(cos(t)*a.w,sin(t*2.3)*a.w*.08,sin(t)*a.w); vec2 d=vec2(-sin(t),cos(t)); vec3 p=position*b.z; p.y+=abs(position.x)*b.z*(sin(uTime*(b.w>.5?3.:9.)+a.x*7.)*.55+.12); vD=b.w; gl_Position=projectionMatrix*viewMatrix*vec4(c+vec3(p.x*d.y+p.z*d.x,p.y,-p.x*d.x+p.z*d.y),1.); }",fragmentShader:`uniform float uNight; varying float vD; void main(){ gl_FragColor=vec4(mix(vec3(.85),vec3(.10,.08,.07),vD)*(1.-uNight*.9),1.); 
      #include <colorspace_fragment>
    }`}));return a.frustumCulled=!1,a}var Ls=-2.6,It=i=>-620+55*Math.sin(i/620)+22*Math.sin(i/230+1),wo=130,hn=(i,e,t,n,s,r,a)=>{let o=Math.max(Math.abs(i-t)-s,Math.abs(e-n)-r);return 1-Qe(0,a,o)},Wg=i=>-1960+830*Qe(1e3,1330,i)-560*Qe(-520,-800,i)+(Jt(i*.006,3)-.5)*260*(1-hn(0,i,0,-100,1e9,110,120))*(1-hn(0,i,0,1560,1e9,60,90))+15*hn(0,i,0,1560,1e9,70,60),Xg=[[-1570,-1845,566,11],[1440,1150,-454,13],[120,-345,1664,6],[1180,1400,670,6]];function Yi(i,e){for(let[t,n,s,r]of Xg){let a=(i-t)/(n-t),o=Math.abs(e-s);if(a>-.12&&a<1.12&&o<r+22){let c=ht(Mo(t,s),Mo(n,s),Ot(a));return ht(Mo(i,e),c,(1-Qe(r,r+20,o))*Qe(-.12,0,a)*(1-Qe(1,1.12,a)))}}return Mo(i,e)}function Mo(i,e){let t=It(e),n=Math.abs(i-t),s=0,r=-1490+640*Qe(950,1300,e)+60*(Jt(e*.004,1)-.5),a=1030+120*(Jt(e*.004,7)-.5)-1e3*Qe(1150,1450,e);if(i<r){let f=r-i;s=Math.min(16,f*.05)+Qe(0,160,f)*(Jt(i*.011,e*.011)-.4)*11}if(i>a){let f=i-a;s=Math.min(12,f*.035)+Qe(0,160,f)*(Jt(i*.006+e*.002,e*.012)-.35)*24}s=ht(s,14,hn(i,e,-1830,-100,130,100,40)),s=ht(s,17,hn(i,e,-1770,520,80,55,50)),s=ht(s,20,hn(i,e,-1880,-1180,330,240,120)),s=ht(s,3,hn(i,e,-985,1560,140,100,50)),s=ht(s,2,hn(i,e,-230,1560,170,170,60)),s=ht(s,9,hn(i,e,1500,-420,190,130,80));{let f=i-1500,m=(e+420)/.8,g=Math.hypot(f,m),x=Math.abs(Math.atan2(m,f));s+=(Qe(146,236,g)*46-Qe(300,560,g)*40)*(1-Qe(1.55,2.15,x))}{let f=Math.hypot((i-1530)/1.25,e-620);s=ht(1.5,s,Qe(70,230,f)),s-=4.5*(1-Qe(12,38,Math.hypot((i-1530)/1.7,e-620)))}let o=1-.93*Qe(-420,-760,e)*(1-Qe(-1900,-2250,e)),c=Wg(e)-i,h=ht(46,9,hn(i,e,0,1560,1e9,70,60));c>-10&&(s+=o*(Qe(0,h,c)*(62+24*Jt(i*.01,e*.01))+Qe(70,150,c)*(52+60*Jt(i*.006,e*.006))+Qe(0,60,c)*(Math.abs(pt(i*.012,e*.024)-.5)*-46+12)));let l=i-1720-90*(Jt(e*.007,5)-.5);l>0&&(s+=Qe(0,120,l)*(30+110*Jt(i*.004,e*.005))+Qe(40,500,l)*40);{let f=Math.exp(-(((i+1905)/60)**2)-((e-520)/120)**2);s+=34*f*(1-hn(i,e,-1770,520,80,55,20))}let u=Qe(wo+26,wo-14,n);return s=ht(s,-9,u),i>t&&(s=ht(s,-8,hn(i,e,-268,0,30,36,5)),s=ht(s,-8,hn(i,e,-400,0,130,15,7))),s}var Yt={x:-300,z:92},Ds=(i,e)=>Math.abs(i-Yt.x)<32&&Math.abs(e-Yt.z)<27||i>-240&&i<-60&&(e>120&&e<308||e>-212&&e<-24);function Us(i,e){if(Ds(i,e)||i>-122&&i<-50&&e>22&&e<190||i>-58&&i<384&&e>-236&&e<306||Math.abs(e)<24&&i<0||Math.abs(i-86)<17&&e>260||Math.abs(i+268)<36&&Math.abs(e)<42||i>-238&&i<-118&&e>22&&e<118||Math.abs(i-350)>700)return 0;let t=It(e);if(i<t+wo+34||Math.abs(e)<20&&i<-230)return 0;let n=Math.hypot((i-250)/700,(e-40)/930)+(Jt(i*.006,e*.006)-.5)*.42;return Ot(1-n)>.04?1-n:0}function Bh(){let i=[],e=[];for(let f=-3500;f<=2700;f+=Math.abs(f-It(0))<190||f<-1900&&f>-2150||f<-1100&&f>-1220||f>-310&&f<-230?8:17)i.push(f);for(let f=-2700;f<=2800;f+=Math.abs(f)<50?6:17)e.push(f);let t=i.length,n=e.length,s=new Float32Array(t*n*3),r=new Float32Array(t*n*3),a=new Float32Array(t*n*2),o=new Uint32Array((t-1)*(n-1)*6),c=0,h=0;for(let f=0;f<n;f++)for(let m=0;m<t;m++,c++){let g=i[m],x=e[f],p=Yi(g,x),d=It(x),_=Us(g,x)>0||Ds(g,x)||g>-62&&g<390&&x>-242&&x<312||g>-124&&g<-50&&x>20&&x<194||Math.abs(x)<120&&g>-460&&g<0||Math.abs(g-86)<22&&x>200&&x<960,v=-1490+640*Qe(950,1300,x),w=1030-1e3*Qe(1150,1450,x),C=1-Qe(60,105,Math.hypot((g-1530)/1.25,x-620)),b=Qe(v-25,v+25,g)*(1-Qe(w-25,w+25,g))*(1-hn(g,x,-985,1560,130,90,30))*(1-hn(g,x,-230,1560,150,190,60));s.set([g,p,x],c*3),a.set([g/9,x/9],c*2),r.set([_?1:0,Math.max(_?0:b*(p>-1?1:0),C*.8),1-Qe(Ls,Ls+1.7,p)],c*3),Math.abs(g-d)>400&&r[c*3+2]>0&&p>-2&&(r[c*3+2]=0),m<t-1&&f<n-1&&(o.set([c,c+t,c+1,c+1,c+t,c+t+1],h),h+=6)}let l=new Nt;l.setAttribute("position",new Mt(s,3)),l.setAttribute("land",new Mt(r,3)),l.setAttribute("uv",new Mt(a,2)),l.setIndex(new Mt(o,1)),l.computeVertexNormals();let u=new vt(l,dn("ground"));return u.receiveShadow=!0,u.castShadow=!0,u}var ci={zenith:ut.uZenith.value,horizon:ut.uHorizon.value,light:ut.uLight.value},qg=new Bt({uniforms:ut,vertexShader:"varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:`varying vec3 vW; uniform float uTime,uHaze,uNight; uniform vec3 uSun,uGlow,uZenith,uHorizon,uLight;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float waves(vec2 p){ return n(p*.35+vec2(0,-uTime*.5))*1.0+n(p*1.1+vec2(uTime*.3,-uTime*.7))*.42+n(p*3.1+vec2(-uTime*.6,-uTime))*.16; }
    void main(){ vec3 way=vW-cameraPosition; float far=length(way); way/=far; vec2 p=vW.xz; float e=.25; float a=waves(p),soft=1./(1.+far*.006);
      vec3 nn=normalize(vec3((a-waves(p+vec2(e,0)))*.42*soft,1.,(a-waves(p+vec2(0,e)))*.42*soft)); vec3 r=reflect(way,nn); r.y=abs(r.y);
      float f=.03+.97*pow(1.-max(dot(-way,nn),0.),5.); vec3 sky=mix(uHorizon,uZenith,pow(r.y,.55)); vec3 deep=mix(vec3(.055,.105,.075),vec3(.12,.16,.10),n(p*.02))*(uLight*.75+.03);
      vec3 c=mix(deep,sky,f*.92)+uLight*(pow(max(dot(r,uSun),0.),260.)*5.+pow(max(dot(r,uSun),0.),28.)*.16);
      float haze=1.-exp(-pow(far*uHaze,1.25)); c=mix(c,mix(uHorizon,uGlow,pow(max(dot(way,uSun),0.),5.)*.75),haze); gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});function pc({x:i,z:e,w:t,d:n,y:s}){let r=new vt(new Vi(t,n).rotateX(-Math.PI/2),qg);return r.position.set(i,s,e),r}function Hh(){let i=new vt(new Xn(8e3,32,20),new Bt({side:tn,depthWrite:!1,uniforms:ut,vertexShader:"varying vec3 vD; void main(){ vD=normalize(position); vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); gl_Position=p.xyww; }",fragmentShader:`varying vec3 vD; uniform vec3 uSun,uGlow,uZenith,uHorizon,uLight; uniform float uNight,uTime; float h(vec3 p){ return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.54); }
      float h2(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec3 d=normalize(vD); float up=max(d.y,0.); vec3 c=mix(uHorizon,uZenith,pow(up,.52)); float s=max(dot(d,uSun),0.); c=mix(c,uGlow,pow(s,5.)*.62*(1.-up*.6)); c+=uLight*(pow(s,900.)*6.+pow(s,60.)*.14)*(1.-uNight);
        vec2 q=d.xz/(d.y+.16); float w=n(q*vec2(1.1,3.2)+uTime*.004)*.5+n(q*vec2(2.7,8.)+3.)*.3+n(q*vec2(7.,19.))*.2; c=mix(c,mix(uHorizon*1.15,uGlow,.25)+.04,smoothstep(.52,.86,w)*.42*smoothstep(.02,.25,d.y)*(1.-uNight*.8));
        vec3 g=floor(d*260.); float st=step(.9972,h(g))*smoothstep(.42,.12,length(fract(d*260.)-.5))*1.6*smoothstep(.02,.3,d.y); c+=st*uNight*(.35+.65*h(g+3.))*(.75+.25*sin(uTime*3.+h(g)*50.)); gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return i.frustumCulled=!1,i.renderOrder=-1,i}function Yg(){let i=new Ke;i.use("plain","#7d6145");let e=n=>n*n*.9;for(let n=0;n<5;n++)i.add(te(.2-n*.012,.26-n*.012,1.75,6,!0),e(n/5),n*1.7,0,{rz:-.05-n*.055});i.use("cloth");let t=[.95,8.5,0];for(let n=0;n<17;n++){let s=n*2.4,r=.95-n/17*1.35,a=3.7,o=0,c=0,h=r;i.dye(["#5d7a35","#4c6b2c","#6d8740","#8a8a48"][n%4]);for(let l=0;l<4;l++){let u=a/4,f=o+Math.cos(h)*u,m=c+Math.sin(h)*u,g=.52*Math.sin((l+.35)/4.4*Math.PI),x=.52*Math.sin((l+1.35)/4.4*Math.PI),p=Math.cos(s),d=Math.sin(s),_=(v,w,C,b)=>[t[0]+v*p-C*d,t[1]+w-b,t[2]+v*d+C*p];for(let v of[-1,1])i.quad(_(o,c,0,0),_(f,m,0,0),_(f,m,v*x,x*.55),_(o,c,v*g,g*.55),[[0,0],[1,0],[1,1],[0,1]],[.85,.85,1.1,1.1]);o=f,c=m,h-=.42}}i.use("plain","#8b4a1e");for(let n=0;n<4;n++)i.add(be(5,4),t[0]+Math.cos(n*1.6)*.42,t[1]-.55,Math.sin(n*1.6)*.42,{s:[.24,.5,.24]});return i}function Zg(){let i=new Ke,e=wt(3);i.use("plain","#6b5038").add(te(.22,.42,2.8,7));for(let s of[0,2,4])i.add(te(.09,.18,2,5),0,2.4,0,{rz:.7,ry:s});let t=new ir(1,2),n=t.attributes.position;for(let s=0;s<n.count;s++){let r=.72+.5*pt(n.getX(s)*4+9,n.getY(s)*4+n.getZ(s)*5);n.setXYZ(s,n.getX(s)*r,n.getY(s)*r,n.getZ(s)*r)}t.setAttribute("color",new Ze(Array.from({length:n.count},(s,r)=>{let a=.5+.5*Ot(n.getY(r)+.45);return[a,a,a]}).flat(),3));for(let s=0;s<7;s++){let r=s*2.4;i.use("plain",["#4d6330","#5a7038","#425729"][s%3]).add(t,Math.cos(r)*1.5*(s?1:0),4.1+e()*1.3,Math.sin(r)*1.5*(s?1:0),{s:[1.7,1.25,1.7],ry:s})}return i}function So(i,e,t=340){let n=new Map,s=new dt,r=new Re;for(let o of i){let c=o.kind+Math.floor(o.x/t)+","+Math.floor(o.z/t);n.has(c)?n.get(c).push(o):n.set(c,[o])}let a=So.shapes??={palm:Yg(),tree:Zg()};for(let o of Object.values(a))o.ready??=Object.keys(o.sets).map(c=>[o.geometry(c),c]);for(let o of n.values())for(let[c,h]of a[o[0].kind].ready){let l=new vn(c,dn(h),o.length);o.forEach((u,f)=>{s.position.set(u.x,u.y-.15,u.z),s.rotation.y=u.x*7,s.scale.setScalar(u.s),s.updateMatrix(),l.setMatrixAt(f,s.matrix);let m=.8+.35*pt(u.x,u.z);l.setColorAt(f,r.setRGB(m,m,m*.95))}),l.castShadow=l.receiveShadow=!0,e.add(l)}}function Vh(){let i=wt(77),e=[],t=(n,s,r="palm",a=i.between(.75,1.3))=>{let o=Yi(n,s);o>-1.6&&e.push({x:n,z:s,y:o,kind:r,s:a})};for(let n=0;n<1500;n++){let s=i.between(-2200,2300),r=i()<.5?-1:1,a=It(s)+r*(wo+24+i()*i()*170);r>0&&s>-170&&s<170&&a>-480||Jt(a*.012,s*.012)>.44&&!(s>1380&&s<1740)&&t(a,s)}for(let n=0;n<1300;n++){let s=i.between(-1470,-760),r=i.between(-2200,1100);Jt(s*.009,r*.009)>.58&&t(s,r,i()<.2?"tree":"palm")}for(let n=0;n<1500;n++){let s=i.between(-450,1010),r=i.between(-2200,1200);!Us(s,r)&&!Ds(s,r)&&!(s>-30&&s<356&&r>-210&&r<280)&&!(Math.abs(r)<125&&s<0)&&Math.abs(s-86)>20&&Jt(s*.009,r*.009)>.52&&t(s,r,i()<.25?"tree":"palm")}for(let n=0;n<26;n++)for(let s of[-1,1])t(-30-n*7.6,s*19.5,n%2?"tree":"palm",.85);for(let n=0;n<90;n++)t(i.between(280,332),i.between(60,250),i()<.5?"tree":"palm");for(let n=0;n<60;n++)t(i.between(130,145),i.between(70,240),"tree",i.between(.6,1));for(let n=0;n<90;n++)t(i.between(190,330),i.between(-130,-60),i()<.6?"tree":"palm");for(let n=0;n<330;n++){let s=i()*wi,r=34+i()*i()*62;t(1530+Math.cos(s)*r*1.4,620+Math.sin(s)*r,i()<.12?"tree":"palm")}return e}function Gh(i){let e=wt(13),t=new ir(1,1),n=t.attributes.position;for(let o=0;o<n.count;o++){let c=.7+.6*pt(n.getX(o)*3+5,n.getY(o)*3+n.getZ(o)*2);n.setXYZ(o,n.getX(o)*c,n.getY(o)*c*.7,n.getZ(o)*c)}t.computeVertexNormals(),t.setAttribute("color",new Ze(new Array(n.count*3).fill(1),3));let s=new Map;for(let o=0;o<5200;o++){let c=e()<.6,h=c?e.between(-2e3,-1500):e.between(1040,2100),l=e.between(-1500,1300);if(Jt(h*.02,l*.02)<.47||Math.abs(l+1180)<260&&h<-1560||Math.abs(l+100)<62&&h<-1500||Math.abs(l-520)<62&&h<-1540||Math.abs(l+420)<130&&h>1140&&h<1700)continue;let u=(c?"w":"e")+Math.floor(l/400);(s.get(u)||s.set(u,[]).get(u)).push([h,Yi(h,l),l,.25+e()**5*3.2,e()*6,e()<.12])}let r=new dt,a=new Re;for(let o of s.values()){let c=new vn(t,dn("plain"),o.length);o.forEach(([h,l,u,f,m,g],x)=>{r.position.set(h,l,u),r.rotation.set(m,m*2,0),r.scale.setScalar(g?.7:f),r.updateMatrix(),c.setMatrixAt(x,r.matrix),c.setColorAt(x,a.set(g?"#6f7044":pt(h,u)>.5?"#b48c62":"#9a7450"))}),c.castShadow=c.receiveShadow=!0,i.add(c)}}var $t="#dcc095",pn="#efe0c2",gc="#9c3c26",mc="#2f5d7c";var Yh="#c7a479",Lt={x0:15,x1:69,z:51.5,side:16.3,top:23.6};function Jg(i,e,{w:t,h:n,d:s,door:r=7,doorH:a=n*.6,ruin:o=0,wear:c="",masts:h=2,plain:l=!1,unbuilt:u=0}){let f=(t-r)/2-1.2;for(let m of[-1,1]){let g=m*(r/2+1.2+f/2),x=l?"stone":(m<0?"walls":"walls2")+c;if(!o&&!u){i.use(x,"#ffffff").box(g,0,0,f,n,s,{top:[f-n*.09,s-n*.09],fit:(n>20,1),noTop:!0,shift:m*.23});let p=f-n*.09,d=s-n*.09;i.use("stone",gc).box(g,n,0,p+.5,.45,d+.5);for(let _=0;_<5;_++)i.use("stone",["#e9d3a4",mc,pn,gc,pn][_]).box(g,n+.45+_*n*.012,0,p+.2+_*_*.075,n*.0125,d+.2+_*_*.075,{low:1,under:!0});i.use("stone",$t).box(g,n+.45+n*.06,0,p+1.7,.7,d+1.7,{under:!0})}else{let d=f/9;for(let _=0;_<9;_++){let v=(_+.5)/9-.5,w=1-Math.abs(v)*.35*o,C=pt(_*.9+m*7,n),b=u?n*u*(.86+.14*Math.round(C*4)/4):n*Math.max(.12,w-o*(.12+C*.62)),T=b*.045,P=g+v*(f-b*.09);i.use(u?"stone":x,u?$t:"#ffffff").box(P,0,0,d*1.002,b,s,{top:[d*1.002*(1-b*.09/f),s-b*.09],ox:0,shift:_*d/n,fit:u?0:b/n,noTop:!0}),i.use("stone",$t).box(P,b-.05,0,d*.97,.3+C*.7,(s-b*.09)*.98),!u&&o>.3&&i.box(P+C,b,(C-.5)*s*.4,d*.6,1+C*2.4,s*.4,{})}o>.2&&Ps(i,e,g,s*.9,f*.6,s*.8,Math.round(30*o),2.6)}if(h&&!u&&o<.3)for(let p=0;p<h;p++){let d=g+(p-(h-1)/2)*f*.42,_=n*1.22,v=n*.045;i.use("plain","#8a5a34").add(te(.28,.5,_,8),d,0,s/2+.75,{rx:-.022}),i.use("gold","#ffffff").add(te(.02,.3,1.6,8),d,_-.02,s/2+.75-_*.022),i.masts?.push([d,_*.99,s/2+.7-_*.022,p+m])}}if(o<.75){let m=u?a*u:a;i.use(l?"stone":"walls"+c,"#ffffff");for(let g of[-1,1])i.box(g*(r/2+.6),0,0,1.3,m,s+.8,{fit:.5});if(!u){i.use("stone",$t).box(0,a,0,r+2.6,2.6,s+.8,{under:!0}),i.use("stone",mc).box(0,a+2.6,0,r+3.1,.4,s+1.2),i.use("stone",pn).box(0,a+3,0,r+3.8,.9,s+1.9,{under:!0}),i.use("gold","#ffffff").add(be(14,10),0,a+1.35,s/2+.5,{s:[.8,.8,.25]});for(let g of[-1,1])i.use("plain",g?"#33698c":mc).add(be(10,6),g*2,a+1.5,s/2+.42,{s:[1.7,.42,.12],rz:g*.08});if(o<.2)for(let g of[-1,1])i.at(g*(r/2-.1),0,-s/2+1,g*-1.25,()=>i.use("plain","#6d4526").box(-g*r/4,0,0,r/2,a-.3,.3).use("gold").box(-g*r/4,a*.3,0,r/2+.02,.5,.36).box(-g*r/4,a*.7,0,r/2+.02,.5,.36))}}}function Wh(i,e){let t=e*.092;i.use("stone",pn).box(0,0,0,t*2,.9,t*2).use("granite","#b0705a").box(0,.9,0,t*1.45,t*.9,t*1.45);let n=.9+t*.9,s=e-n-t*1.3,r=t*.66;i.use("obelisk","#e9b7a2");let a=[[-t/2,t/2],[t/2,t/2],[t/2,-t/2],[-t/2,-t/2]],o=Math.round(s/(t*3.6));for(let c=0;c<4;c++){let h=a[c],l=a[(c+1)%4],u=r/t;i.quad([h[0],n,h[1]],[l[0],n,l[1]],[l[0]*u,n+s,l[1]*u],[h[0]*u,n+s,h[1]*u],[[0,0],[1,0],[1,o],[0,o]],[.75,.75,1,1])}i.use("gold","#ffffff").box(0,n+s,0,r,t*1.25,r,{top:[.05,.05],low:1})}function $g(i,e=""){let t=new Ke,n=i/21;return t.use("stone",$t).add(te(2.35*n,2.5*n,.45*n,24)),t.use("column"+e,"#ffffff").add(new Wn(1.5*n,1.75*n,16*n,26,1,!0).translate(0,8.45*n,0)),t.use("capital"+e).add(nt([[1.5*n,16.4*n],[1.6*n,17.2*n],[1.95*n,18.3*n],[2.7*n,19.3*n],[3.35*n,19.75*n],[3.3*n,19.95*n]],26),0,0,0,{uv:[3,1]}),t.use("stone",pn).add(te(3.3*n,3.3*n,.05,26),0,19.92*n),t.box(0,19.9*n,0,2.5*n,1.1*n,2.5*n),t}function hr(i,e="",t=1){let n=new Ke,s=i/14;n.use("stone",$t).add(te(1.85*s,1.95*s,.4*s,20));let r=10.3*s*t,a=new Wn(ht(1.38,1.22,t)*s,1.4*s,r,20,1,!0).translate(0,r/2+.4*s,0);return n.use("column"+e,"#ffffff").add(a,0,0,0,{uv:[1,t]}),t===1?(n.use("capital"+e).add(nt([[1.22*s,10.7*s],[1.62*s,11.3*s],[1.6*s,11.8*s],[1.4*s,12.6*s],[1.18*s,13.1*s]],20),0,0,0,{uv:[2,1]}),n.use("stone",pn).box(0,13.1*s,0,2.3*s,.95*s,2.3*s,{low:1})):n.use("stone",$t).add(te(1.1*s,1.36*s,.4,9),0,r+.3*s,0,{rz:.08}),n}function Xh(i,e=""){let t=new Ke;return t.use("walls"+e,"#ffffff").box(0,0,0,1.5,i,1.5,{fit:.47}),t}function qh(){let i=new Ke,e=be(8,6);i.use("stone",$t).box(0,0,0,2.1,1.3,5.6).use("stone","#c9ab7c").box(0,1.3,0,1.8,.2,5.2),i.use("granite","#d9bd90"),i.add(e,0,2.45,-.5,{s:[.72,.85,1.9]});for(let t of[-1,1])i.add(e,t*.6,2.15,-1.6,{s:[.42,.72,.85]}),i.box(t*.5,1.5,1.5,.4,.42,2.1),i.add(e,t*.5,1.75,2.5,{s:[.24,.25,.35]}),i.box(t*.72,1.5,-1.2,.35,.32,1.7);i.add(e,0,2.75,1,{s:[.72,1.05,.72]}).add(e,0,3.75,1.25,{s:[.55,.62,.6]}).add(e,0,3.55,1.95,{s:[.32,.36,.6],rx:.35});for(let t of[-1,1])i.add(new In(.42,.15,5,9,4.9),t*.6,3.65,1.15,{ry:Math.PI/2,rx:0,rz:.6});return i.dye("#c7a87a").add(te(.2,.24,1.1,8),0,1.5,1.95).add(e,0,2.7,1.95,{s:[.2,.22,.2]}),i}function Si(i,e,t,n,s,r,a,o,c=0,h=0){let l=Math.hypot(n-e,s-t),u=c?Math.max(2,Math.round(l/5)):1,f=Math.atan2(-(s-t),n-e);i.at(e,0,t,f,()=>{for(let m=0;m<u;m++){let g=pt(m*.7+e,t+m*.3),x=c?r*Math.max(.06,1-c*(.15+1.2*g)):r,p=l/u;i.use(o,o.startsWith("mud")?Yh:o.startsWith("walls")?"#ffffff":$t).box((m+.5)*p,0,0,p,x,a,{fit:h&&h*(x/r),shift:h?m*p/(r/h):0})}!c&&!o.startsWith("mud")&&i.use("stone",pn).box(l/2,r,0,l+.4,.7,a+.9,{under:!0})})}function Zh(i,e,t,n){let s=new ct,r=wt(41),a=new Ke;a.masts=[];let o=i==="sand",c=i==="sacked",h=i==="building",l=i==="new",u=o?"-old":c?"-used":"",f=o?.72:c?.16:0,m=-Math.PI/2,g=[],x=(A,L,W,ee)=>{a.masts=[],a.at(A,0,L,W,()=>Jg(a,r,{wear:u,ruin:f,...ee}));for(let[ue,le,Ce,H]of a.masts){let mt=Math.cos(W),Ae=Math.sin(W);g.push([A+ue*mt+Ce*Ae,le,L-ue*Ae+Ce*mt,H])}};a.use("paving","#dcc7a0").box(-122,-.35,0,220,.42,21,{low:1});let p=[];for(let A=0;A<34;A++)for(let L of[-1,1]){let W=-24-A*6;o&&pt(A,L*3)>.55||p.push([W,o?-1.1-pt(A*.6,2)*2:0,L*13.5,L>0?Math.PI:0])}if(h||gt(qh(),p,s),x(7,0,m,{w:98,h:32,d:13,door:8,doorH:20,masts:2,unbuilt:h?.72:0}),!h){let A=new Ke;A.use("granite","#d8b48e").add(Vn("seated",13,{headless:o})).use("granite","#a9886a").box(0,-2.2,0,7,2.2,9),gt(A,[[-8,2.2,-11.5,m],[-8,o?0:2.2,11.5,m,1,null,0,o?.12:0]],s),o&&a.use("granite","#d8b48e").at(-15,-.6,-7,.7,()=>a.add(Vn("seated",13,{onlyHead:!0}).translate(0,-10,0)),1.2)}let d=[],_=[],v=[],w=[],C=A=>Lt.x0+6+A*8.5,b=A=>Lt.x0+4.2+A*5.72;for(let A of[-1,1]){for(let L=0;L<6;L++)d.push([C(L),0,A*5.7]);for(let L=0;L<7;L++)for(let W=L?0:2;W<9;W++)_.push([b(W),0,A*(13.2+L*5.6),L])}a.use("paving","#cdb48a").box((Lt.x0+Lt.x1)/2,-.3,0,Lt.x1-Lt.x0+4,.36,Lt.z*2,{low:1});let T=A=>!o||pt(A[0]*.21,A[2]*.17)>.36,P=_.filter((A,L)=>h?A[2]<6&&pt(A[0]*.05,A[2]*.06)>.25:T(A));gt($g(21,u),d.filter(A=>h?A[2]<0:!o||A[0]!==C(2)||A[2]<0).map(A=>[...A.slice(0,3),pt(A[0],A[2])*6]),s),gt(hr(14,u),P.map(A=>[A[0],0,A[2],Math.floor(pt(A[0]*3,A[2])*4)*1.57]),s);let y=_.filter(A=>!P.includes(A)).concat(h?d.filter(A=>A[2]>0):[]);if(y.length)for(let A of[.55,.3])gt(hr(14,h?"":u,A),y.filter(L=>pt(L[0]*5,L[2]*5)>.5==(A===.55)).map(L=>[L[0],0,L[2],1]),s);if(o)for(let A=0;A<46;A++){let L=r.between(Lt.x0+3,Lt.x1-3),W=r.between(-48,48);a.use("column-old","#ffffff").at(L,r.between(.6,1.4),W,r()*wi,()=>a.add(new Wn(1.25,1.25,2.1,16).rotateX(Math.PI/2),0,0,0,{uv:[1,.14]}),r.between(-.3,.3))}let M=A=>Si(a,Lt.x0-1,A,Lt.x1+1,A,h?7:Lt.side,2.4,h?"stone":(A>0?"walls":"walls2")+u,o?.45:c&&A>0?.2:h?.3:0,h?0:1);M(-Lt.z),M(Lt.z);let N=(A,L)=>l||c&&pt(A*.09+3,L*.09)<.62||o&&pt(A*.11,L*.13)>.74;if(!h){for(let A of[-1,1]){for(let W=0;W<9;W++)for(let ee=-1;ee<8;ee++){let ue=b(W),le=A*(13.2+(ee+.5)*5.6);ee<0||!N(ue,le)||(a.use("stone",pn).box(ue,14,le,1.7,1.5,5.62,{under:!0,low:.9}),a.use("ceiling","#ffffff").box(ue+2.86,15.45,le,5.86,.9,5.7,{under:!0,low:1}),W||a.box(ue-2.6,15.45,le,3.6,.9,5.64,{under:!0,low:1}))}let L=A*13.2;for(let W=0;W<9;W++){let ee=b(W);if(N(ee,L*1.4)){a.use("stone",pn).box(ee+2.6,14,L,5.9,2.4,2,{under:!0,low:.9}),a.use("walls"+u,"#ffffff").box(ee,16.3,L,1.5,5,1.5,{fit:.3,under:!0}),a.use("stone",pn).box(ee+2.86,21.2,L,5.9,1.45,2,{under:!0,low:.9});for(let ue=0;ue<6;ue++)a.use("stone",$t).box(ee+1.05+ue*.72,16.3,L,.24,5,.6,{low:1});a.box(ee+2.86,18.65,L,4.4,.3,.62,{low:1})}}}for(let A=0;A<6;A++){let L=C(A);if(N(L,0)){for(let W of[-1,1])a.use("stone",pn).box(L,21,W*5.7,8.52,1.6,2,{under:!0,low:.9});a.use("ceiling","#7f9cc4").box(L,22.6,0,8.7,1,28.8,{under:!0,low:1}),A===0&&a.box(L-5.3,22.6,0,2.2,1,28.4,{under:!0,low:1}),A===5&&a.box(L+5.2,22.6,0,2,1,28.4,{under:!0,low:1})}}}if(x(77,0,m,{w:96,h:29,d:13,door:7,doorH:18,ruin:o?.8:f,masts:l?2:0}),!o)for(let A of[-8.6,8.6]){let ee=A<0?0:.5;a.use("stone",gc).box(70.2+.45,2.6,A,.8,6.4+.5,6.4+.5),a.use("maat"+u,"#ffffff").quad([70.2,2.85,A-6.4/2],[70.2,2.85,A+6.4/2],[70.2,2.85+6.4,A+6.4/2],[70.2,2.85+6.4,A-6.4/2],[[ee,0],[ee+.5,0],[ee+.5,1],[ee,1]])}let F=(A,L,W)=>a.at(A,0,L,0,()=>Wh(a,W));F(91,-9,20),F(91,9,20),h||(F(97,-8,22),o?a.at(100,1.2,14,.4,()=>a.at(0,0,0,0,()=>Wh(a,22),0,1.55)):F(97,8,22)),x(107,0,m,{w:66,h:22,d:7,door:6,doorH:14,masts:0}),F(117,-9,29.6),F(117,9,29.6),x(128,0,m,{w:58,h:19,d:6,door:6,doorH:12,masts:0}),x(148,0,m,{w:42,h:13,d:4,door:5,doorH:9,masts:0});for(let A of[-1,1])Si(a,84,A*46,284,A*46,11,2,(A>0?"walls2":"walls")+u,o?.55:f,.7),gt(Xh(7,u),Array.from({length:24},(L,W)=>[112+W%12*3.2+(W%12>4?6:0),0,A*(W<12?19:25)]).filter(L=>T(L)),s);Si(a,284,-46,284,46,11,2,"walls"+u,o?.5:0,.7);let q=(A,L,W,ee,ue,le=$t)=>{if(o){Si(a,A-W/2,L-ee/2,A+W/2,L-ee/2,ue,1,"walls-old",.6,.6),Si(a,A-W/2,L+ee/2,A+W/2,L+ee/2,ue,1,"walls-old",.7,.6);return}a.use((pt(A,L)>.5?"walls2":"walls")+u,"#ffffff").box(A,0,L,W,ue,ee,{fit:.6,noTop:!0}),a.use("stone",pn).box(A,ue,L,W+1,.7,ee+1,{under:!0}).use("stone",le).box(A,ue+.7,L,W-1,.25,ee-1)};q(176,0,34,13,11);for(let A of[-1,1])for(let L=0;L<5;L++)q(158+L*9.6,A*24,8,30-L%2*6,7+L%3);for(let A of[-1,1])for(let L=0;L<6;L++)q(162+L*7,A*42,6.4,6,5);gt(hr(8,u),Array.from({length:20},(A,L)=>[208+L%10*2.9,0,(L<10?-1:1)*17]).filter(T),s),o||(a.use("ceiling","#ffffff").box(258,8.4,0,18,.8,42,{under:!0,low:1}),a.use("stone",pn).box(249,7,0,1.5,1.4,42,{under:!0}).box(267,7,0,1.5,1.4,42,{under:!0}),a.use("stone",$t).box(246,6,0,7,.9,44,{under:!0}).box(270,6,0,7,.9,44,{under:!0}),a.box(258,9.2,0,19,.5,43)),gt(hr(8.4,u),Array.from({length:20},(A,L)=>[254+L%2*8,0,-19+Math.floor(L/2)*4.2]).filter(T),s),gt(Xh(6,u),Array.from({length:28},(A,L)=>[243.5+L%2*29,0,-19.5+Math.floor(L/2)*3]).filter(T),s);let I=[[104,72,58,19],[100,126,48,18],[92,184,60,25],[86,246,54,24]];I.forEach(([A,L,W,ee],ue)=>{x(A,L,0,{w:W,h:ee,d:8,door:6,doorH:ee*.62,masts:ue>1?2:0,ruin:o?.6+ue*.08:c&&ue===3?.35:0,unbuilt:h&&ue>1?.4:0});let le=I[ue+1];if(le)for(let Ce of[-1,1])Si(a,A+Ce*W*.42,L,le[0]+Ce*le[2]*.42,le[1],9,2,((ue+(Ce>0))%2?"walls2":"walls")+u,o?.6:0,.55)}),h||gt(new Ke().use("granite","#cfae86").add(Vn("seated",11,{})).use("stone",$t).box(0,-1.4,0,6,1.4,7.6),I.flatMap(([A,L],W)=>[-1,1].map(ee=>[A+ee*8.5,o?-1:1.4,L+9,0,W>1?1:.8])).filter((A,L)=>!o||L%3),s),gt(qh(),Array.from({length:196},(A,L)=>[86+(L%2?11:-11),o?-1.6:0,268+Math.floor(L/2)*6.5,(L%2?-1:1)*Math.PI/2]),s),a.use("paving","#d6c098").box(86,-.35,590,17,.42,680,{low:1}),x(8,262,0,{w:33,h:18,d:7,door:4,doorH:10,masts:2,ruin:o?.3:0});for(let A of[-1,1])Si(a,8+A*14,258,8+A*14,190,9,1.6,(A>0?"walls2":"walls")+u,o?.4:0,.55);if(Si(a,-6,190,22,190,9,1.6,"walls"+u,o?.4:0,.55),gt(hr(7.5,u),Array.from({length:28},(A,L)=>[8+(L%2?9:-9)+(L%4>1?0:L%2?-3.6:3.6),0,251-Math.floor(L/4)*4.4]).filter(T),s),!o){a.use("ceiling","#ffffff");for(let A of[-1,1])a.box(8+A*10,7.5,238,8,.8,33,{under:!0});a.use("stone",$t).box(8,8.4,205,27,.8,32,{under:!0})}a.use("stone",$t);for(let A=0;A<6;A++){let L=A*1.1,W=-.1-A*.62;a.box(210,W-.6,79+L,122-2*L,.6,1.2).box(210,W-.6,157-L,122-2*L,.6,1.2).box(149.5+L,W-.6,118,1.2,.6,79-2*L).box(270.5-L,W-.6,118,1.2,.6,79-2*L)}let k=[{x:210,z:118,w:111,d:67,y:o?-3.4:-2.4}];if(l||c){let A=new Ke;A.use("granite","#8c6a5c").add(te(1,1.1,1.6,16)).add(be(14,10),0,1.9,0,{s:[.8,.55,1.15]}).add(be(),0,1.85,1.05,{s:[.5,.35,.4]}),gt(A,[[143,0,74,2.2]],s)}let[Y,j,K,$]=[-6,340,-190,262],se=h?7:11,ce=o?.55:c?.12:.05,pe=(A,L,W,ee)=>{let ue=Math.hypot(W-A,ee-L),le=Math.round(ue/22);for(let Ce=0;Ce<le;Ce++){let H=ht(A,W,Ce/le),mt=ht(L,ee,Ce/le),Ae=ht(A,W,(Ce+1)/le),Fe=ht(L,ee,(Ce+1)/le),ye=pt(H*.03,mt*.05),at=se*(1-ce*1.4*ye)+(Ce%2?.35:0);a.at(H,0,mt,Math.atan2(-(Fe-mt),Ae-H),()=>{if(a.use("mud",Yh).box(ue/le/2,0,0,ue/le+.02,at,10+(Ce%2?.8:0),{top:[ue/le+.02,8.4],low:.65}),!o)for(let Ve of[-1,1])for(let R=0;R<8;R++)a.box((R+.5)*ue/le/8,at,Ve*3.9,ue/le/8-.7,1.1,.6,{top:[1,.5]})})}};if(pe(Y,K,Y,-50),pe(Y,50,Y,$),pe(Y,$,-10,$),pe(26,$,58,$),pe(114,$,j,$),pe(j,$,j,12),pe(j,-12,j,K),pe(j,K,122,K),pe(98,K,Y,K),x(j,0,Math.PI/2,{w:24,h:17,d:10,door:6,doorH:11,masts:0,plain:o}),x(110,K,Math.PI,{w:24,h:17,d:10,door:6,doorH:11,masts:0,plain:o}),!h){let A=new Ke;A.use("mud","#c8a678").box(0,0,0,6.6,3,34,{noTop:!0}).add(new Wn(3.3,3.3,34,14,1,!1,-Math.PI/2,Math.PI).rotateX(Math.PI/2).scale(1,.75,1),0,3,0,{uv:[2,5],rx:0}).use("plain","#4a3220").box(0,0,17.05,1.6,2.3,.1),gt(A,Array.from({length:24},(W,ee)=>[26+ee%12*6.8+(ee%12>5?6:0),0,-162+Math.floor(ee/12)*44,ee>11?Math.PI:0]).filter(W=>!o||pt(W[0],W[2])>.55),s);let L=new Ke;L.use("mud","#d8c19a").add(nt([[2.6,0],[2.7,1.6],[2.3,3.4],[1.4,4.8],[.5,5.4],[0,5.5]],14),0,0,0,{uv:[3,1]}).use("plain","#5a3a22").box(0,3.1,2.25,.7,.7,.3),gt(L,Array.from({length:36},(W,ee)=>[128+ee%9*6.4,0,-168+Math.floor(ee/9)*6.6,ee]).filter(W=>!o),s)}a.meshes(s),g.length&&!o&&!h&&s.add(jg(g,c));let J=(A,L,W)=>e.lamp(A,L,W,1.6);if(l&&s.add(t1(ut)),h&&e1(s,r,e),o&&Qg(s,r),c){for(let[L,W,ee]of[[30,20,2.6],[52,-30,3],[180,10,2.4],[45,-140,3.6],[150,-160,3],[8,226,2.2],[120,60,1.8]]){e.smoke(L,8,W,{size:ee,up:1.5,count:26,dark:1});for(let ue=0;ue<3;ue++)e.smoke(L+r.between(-4,4),1+r()*6,W+r.between(-4,4),{size:1.4*ee*.6,fire:1,count:9,up:1});e.lamp(L,6,W,14)}let A=new Ke;Ps(A,r,-14,0,14,34,60,1.4),Ps(A,r,40,22,12,12,40,1.8),A.use("plain","#2a1c13");for(let L=0;L<40;L++)A.at(r.between(-30,60),.2,r.between(-45,45),r()*6,()=>A.box(0,0,0,r.between(2,6),.3,.35),r()*.2);A.meshes(s)}let Q=(A,L,W)=>e.person(A,L,W);if(l||c){for(let A=0;A<(l?60:22);A++){let L=r.between(18,66),W=r.pick([0,-9.5,9.5,2,-2])+r.between(-1,1),ee=r.between(18,66);Q([L,.06,W],[ee,.06,W],{priest:r()<.6,robe:!0,cloth:"#f4eee0"})}for(let A=0;A<(l?90:30);A++){let L=r.pick([0,1,2,3,4,5]),W=r.pick([-1,1])*(16+L*5.6),ee=r.between(18,66);r()<.5?Q([ee,.06,W],[r.between(18,66),.06,W],{priest:r()<.5}):Q([ee,.06,W],[ee+1,0,W+r()-.5],{pose:"stand",priest:r()<.6})}for(let A=0;A<110;A++){let L=r.pick([-1,1]);Q([r.between(88,150),.02,L*r.between(3,6)],[r.between(88,150),.02,L*r.between(3,6)],{priest:r()<.7,robe:!0,cloth:"#f4eee0"})}for(let A=0;A<140;A++){let L=r.between(16,330),W=r.pick([-60,-72,-100,-184,66,168,176,214])+r.between(-3,3);Q([L,0,W],[r.between(16,330),0,W],{pose:r()<.3?"carry":"walk",woman:r()<.2})}for(let A=0;A<60;A++)Q([r.between(145,275),0,r.pick([72,74,164,162])],[210,0,118],{pose:r()<.3?"sit":"stand",priest:!0});for(let A=0;A<40;A++)Q([-1.5+A%2*-1,.07,(A<20?-1:1)*(6+A%20*2)],[-100,0,(A<20?-1:1)*(6+A%20*2)],{pose:"guard",woman:!1,cloth:"#efe6d0"});for(let A=0;A<120;A++){let L=r.between(-9,9),W=r.between(-230,-10);Q([W,.08,L],[r.between(-230,-10),.08,L],{})}for(let A=0;A<16;A++)for(let L of[-1,1])J(-20-A*13,2.8,L*8.6);for(let A of[-1,1])for(let L of[7,20,33,46])e.lamp(-4,4,A*L,11);for(let A=0;A<7;A++)for(let L of[-1,1])J(Lt.x0+5+A*8,2.4,L*9.4);for(let A=0;A<40;A++)J(r.between(90,280),3,r.between(-44,44));for(let A=0;A<24;A++)J(150+A%12*11,2.4,A<12?76:161)}if(c){e.gather(-60,.08,0,40,9,90,{pose:"stand"});for(let A=0;A<60;A++)Q([r.between(-20,10),.08,r.between(-3,3)],[r.between(-220,-120),.08,r.between(-8,8)],{pose:"carry"})}if(o){for(let A=0;A<26;A++)e.beast("goat",[r.between(-40,0),.4,r.between(-40,40)],[r.between(-40,0),.4,r.between(-40,40)],{speed:.3});e.gather(-30,.4,24,6,6,8,{pose:"sit"}),e.smoke(-30,.6,24,{size:.5,count:10,dark:.4}),e.lamp(-30,1,24,4)}return{group:s,water:k,hall:l||c?Lt:null}}var Kg;function jg(i,e){let t=new Vi(1.5,9,2,14).translate(.75,-4.5,0),n=new vn(t,Kg??=(()=>{let a=dn("cloth").clone(),o=dn("cloth").onBeforeCompile;return a.vertexColors=!1,a.onBeforeCompile=(c,h)=>{o(c,h),c.vertexShader=c.vertexShader.replace("#include <common>",`#include <common>
uniform float uTime;`).replace("#include <begin_vertex>","vec3 transformed=position; { float d=-position.y/9.; float ph=instanceMatrix[3].x*.3+instanceMatrix[3].z*.2; transformed.x+=d*3.2+sin(uTime*2.3+d*6.+ph)*d*.9; transformed.z+=cos(uTime*1.9+d*7.+ph)*d*1.1; transformed.y+=d*d*2.4; }")},a.customProgramCacheKey=()=>"streamer",a})(),i.length),s=new dt,r=new Re;return i.forEach(([a,o,c,h],l)=>{s.position.set(a,o,c),s.scale.setScalar(e?.6:1),s.updateMatrix(),n.setMatrixAt(l,s.matrix),n.setColorAt(l,r.set(["#b23a26","#2c6a94","#e9dcc0","#c98a2e"][Math.abs(Math.round(h*2+l))%4]))}),n.frustumCulled=!1,n}function xc(i,e,t,n,s,r=1,a=()=>0){let c=[],h=[],l=[];for(let m=0;m<=26;m++)for(let g=0;g<=26;g++){let x=g/26*2-1,p=m/26*2-1,d=Math.min(1,Math.hypot(x,p)),_=i+x*t,v=e+p*n,w=(1-d*d)**1.5;if(c.push(_,a(_,v)-.6+(s+.6)*w*(.6+.8*Jt(_*.05+r,v*.05)),v),l.push(-1,0,0),g<26&&m<26){let C=m*27+g;h.push(C,C+26+1,C+1,C+1,C+26+1,C+26+2)}}let u=new Nt;u.setAttribute("position",new Ze(c,3)),u.setAttribute("land",new Ze(l,3)),u.setAttribute("uv",new Ze(c.flatMap((m,g)=>g%3?[]:[c[g]/9,c[g+2]/9]),2)),u.setIndex(h),u.computeVertexNormals();let f=new vt(u,dn("ground"));return f.receiveShadow=f.castShadow=!0,f}function Qg(i,e){for(let[t,n,s,r,a]of[[40,-22,34,34,7],[52,30,26,30,5],[-6,-36,26,30,8],[-10,34,22,26,5],[98,26,30,30,5],[170,0,60,50,6],[255,10,44,44,5],[104,90,36,30,7],[90,160,40,40,6],[60,-120,70,50,4],[250,-110,80,60,5],[8,225,24,40,5],[-110,-16,60,9,2.4],[-170,15,50,9,2.2],[300,180,50,70,5]])i.add(xc(t,n,s,r,a,t))}function e1(i,e,t){let n=new Ke,s=(c,h,l,u,f,m)=>n.at(c,0,h,m,()=>{n.use("mud","#b5905f");let g=14;for(let x=0;x<g;x++){let p=f*(1-(x+.5)/g);n.box(0,0,(x+.5)*u/g,l+p*.5,p,u/g+.05,{top:[l,u/g+.05]})}});s(-.5,-28,15,92,22,-Math.PI/2),s(14,30,16,60,20,Math.PI/2),s(92,189,12,60,9,0);let r=(c,h,l,u)=>n.use("plain","#8a6238").add(te(.09,.11,u,5),c,h,l),a=(c,h,l,u,f)=>n.at(c,0,h,f,()=>{for(let m=0;m<=l/2.6;m++)for(let g of[0,1.6])r(m*2.6-l/2,0,g,u+1.4);for(let m=2;m<u;m+=2.2){for(let g of[0,1.6])n.use("plain","#9b7142").box(0,m,g,l+.8,.12,.12,{low:1});n.use("plain","#a57f50").box(0,m+.12,.8,l,.07,1.5,{low:1,under:!0})}});a(-3.6,24,40,22,-Math.PI/2);for(let c=0;c<6;c++)a(Lt.x0+6+c*8.5,-2.2,5,20,0);a(40,-Lt.z-3.4,50,6,Math.PI);for(let c=2.2;c<21;c+=2.2)for(let h=0;h<9;h++)e()<.6&&t.person([-4.6,c+.2,6+h*4.4+e()],[7,0,6+h*4.4],{pose:e()<.7?"work":"stand",woman:!1});for(let c=0;c<6;c++)for(let h=4.4;h<20;h+=4.4)t.person([Lt.x0+6+c*8.5+e()*2-1,h+.2,-3],[Lt.x0+6+c*8.5,0,-6],{pose:"work",woman:!1});n.use("stone",$t);for(let c=0;c<230;c++){let h=c%23,l=-60-h*5.4,u=26+Math.floor(c/23)*5.2;e()<.8&&n.at(l,0,u,e.between(-.1,.1),()=>{n.dye(e.pick([$t,pn,"#d6b98a"])).box(0,0,0,e.between(2,4),e.between(1,1.7),e.between(1.4,2.2)),e()<.25&&n.box(.2,1.5,0,2,1.1,1.5)})}for(let c=0;c<14;c++)n.use("column","#ffffff").at(-70-c*7,1.4,84,e(),()=>n.add(new Wn(1.4,1.4,1.9,16).rotateX(Math.PI/2),0,0,0,{uv:[1,.12]}));n.meshes(i);for(let c=0;c<170;c++)t.person([-58-e()*120,0,23.5+Math.floor(e()*10)*5.2],[-60-e()*120,0,26+e()*40],{pose:"work",woman:!1});let o=(c,h,l,u,f=.45)=>{let m=h[0]-c[0],g=h[1]-c[1],x=h[2]-c[2],p=Math.hypot(m,x),d=m/p,_=x/p;for(let v=0;v<l;v++){let w=-(4+Math.floor(v/2)*1.15),C=v%2?.75:-.75,b=-d*w-_*C,T=-_*w+d*C,P=-w*g/p;t.person([c[0]+b,c[1]+P,c[2]+T],[h[0]+b,h[1]+P,h[2]+T],{pose:"pull",speed:f,phase:u,loop:!0,woman:!1})}t.sledges.push({from:c,to:h,speed:f,phase:u,kind:"block"})};for(let c=0;c<3;c++)o([-91,.4,-28+c%2*5-2],[-18,18,-28+c%2*5-2],20,c/6);for(let c=0;c<4;c++)o([-225,.1,-5+c%2*9],[-32,.1,-5+c%2*9],24,c/8);o([92,.4,247],[92,7.5,200],16,.1);for(let c=0;c<130;c++){let h=e.between(-34,-23),l=e();t.person([-90,.6,h],[-8,20.6,h],{pose:e()<.7?"carry":"walk",woman:!1})}for(let c=0;c<160;c++)t.person([e.between(16,330),0,e.pick([-100,-80,-60,60,66])],[e.between(16,330),0,e.pick([-100,-80,-60,60,66])],{pose:e()<.5?"carry":"walk",woman:!1});for(let c=0;c<6;c++)t.smoke(e.between(-150,-40),.4,e.between(30,80),{size:.7,count:8,dark:.05,up:.4})}function t1(i){let e=new Mi,t=[],n=[],s=[],r=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let c=0;c<4;c++){let h=r[c],l=r[(c+1)%4],u=t.length/3;t.push(h[0],h[1],0,l[0],l[1],0,l[0],l[1],1,h[0],h[1],1),s.push(u,u+1,u+2,u,u+2,u+3)}e.setAttribute("position",new Ze(t,3)),e.setIndex(s);let a=[];for(let c=0;c<9;c++)for(let h=0;h<5;h++)for(let l of[-1,1])a.push(Lt.x0+4.2+c*5.72+1.41+h*.72,18.8,l*13.2,l);e.setAttribute("at",new _n(Float32Array.from(a),4)),e.instanceCount=a.length/4;let o=new vt(e,new Bt({uniforms:i,transparent:!0,depthWrite:!1,side:Zt,blending:nc,blendSrc:sc,blendDst:ic,vertexShader:"attribute vec4 at; uniform vec3 uSun; varying float vT; varying vec3 vW; varying float vOn; void main(){ vec3 d=-uSun; float len=17.6/max(uSun.y,.12); vOn=step(0.,uSun.z*at.w)*smoothstep(.12,.4,uSun.y); vec3 p=at.xyz+vec3(position.x*.22,position.y*2.2,0.)+d*len*position.z; vT=position.z; vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",fragmentShader:"uniform float uNight,uTime; varying float vT,vOn; varying vec3 vW; void main(){ float dust=.7+.3*sin(vW.y*1.7+uTime*.3+vW.x)*sin(vW.z*1.3-uTime*.2); float near=smoothstep(1.,7.,distance(vW,cameraPosition)); gl_FragColor=vec4(vec3(1.,.80,.52)*.06*vOn*dust*near*(1.-uNight)*(1.-vT*.75),1.); }"}));return o.frustumCulled=!1,o.renderOrder=7,o}var Jh="#d6b78c",$h="#f2e7d0";var Eo="#6d4a2c";function Ns(i,{burnt:e=!1,simple:t=!1}={}){let n=new Ke,s=wt(i),r="mud",a=s.between(3,3.8),o=s()<.32,c=.62,h=s.pick([Jh,Jh,$h,"#dcc199","#e6d2ad"]),l=(P,y,M,N,F,q=.75)=>{if(n.use(r,"#b08d63").box(P,y-.06,M,N-.2,.1,F-.2,{low:1}),t)return;n.use(r,h);let I=.28;n.box(P,y,M+F/2-I/2,N,q,I,{low:1}).box(P,y,M-F/2+I/2,N,q,I,{low:1}).box(P+N/2-I/2,y,M,I,q,F,{low:1}).box(P-N/2+I/2,y,M,I,q,F,{low:1})},u=(P,y,M,N,F,q=0)=>{t||(n.use("plain","#2a1c12"),q?n.box(P,y,M,.06,F,N,{low:1}):n.box(P,y,M,N,F,.06,{low:1}))};if(e){n.use(r,"#7d6148");for(let[P,y,M,N]of[[0,4.8,9.8,.4],[0,-4.8,9.8,.4],[4.8,0,.4,9.8],[-4.8,0,.4,9.8],[s.between(-1,2),0,.4,9.4],[2,-.5,5,.4]]){let F=t?2:4;for(let q=0;q<F;q++){let I=a*s.between(.35,1.5),k=(q+.5)/F-.5;n.dye(s()<.5?"#5a4433":"#9a7a58").box(P+(M>N?k*M:0),0,y+(M>N?0:k*N),M>N?M/F:M,I,M>N?N:N/F,{low:.5})}}if(!t){n.use("plain","#1d130d");for(let P=0;P<8;P++)n.at(s.between(-4,4),s.between(.1,1.6),s.between(-4,4),s()*6,()=>n.box(0,0,0,s.between(2,5),.16,.16),s.between(-.5,.5));n.use(r,"#6b5340"),Ps(n,s,0,0,4.4,4.4,14,.9)}return n}let f=s()<.4,m=f?6.4:9.8,g=f?-1.7:0;n.use(r,h).box(0,0,g,9.8,a,m,{noTop:!0,low:c}),l(0,a,g,9.8,m),f&&(n.use(r,"#c2a075"),n.box(0,0,4.75,9.8,2,.35,{low:c}).box(4.72,0,3.2,.35,2,3.2,{low:c}).box(-4.72,0,3.2,.35,2,3.2,{low:c}),u(1,0,4.95,1.1,1.8),t||n.use(r,"#8b6748").add(nt([[.6,0],[.55,.7],[.25,1]],8),-3,0,3));let x=s.between(4.8,8),p=s.between(4,m-1),d=(9.8-x)/2*s.pick([-1,1]),_=g-(m-p)/2,v=s.between(2.7,3.2);if(s()<.86){n.use(r,h).box(d,a,_,x,v,p,{noTop:!0,low:.85}),l(d,a+v,_,x,p);for(let P=0;P<2;P++)u(d-x/4+P*x/2,a+1.4,_+p/2+.02,.6,.75);o&&(n.use(r,s.pick([h,$h])).box(d,a+v,_-p*.12,x*.6,2.7,p*.7,{noTop:!0,low:.85}),l(d,a+v+2.7,_-p*.12,x*.6,p*.7))}if(t)return n;let w=g+m/2+.02;f||(u(s.between(-3,3),0,w,1.1,2),n.use("plain",s.pick(["#8d3a24",Eo,"#345e78"])).box(0,0,0,.01,.01,.01));for(let P of[-3.4,.2,3.2])u(P,2.1,w,.55,.55);for(let P of[-1,1])for(let y of[-2.6,1])u(P*4.92,2,g+y*.6,.5,.5,1);let C=a;n.use(r,"#b18d63");for(let P=0;P<6;P++)n.box(-d*.6+(P-3)*.42*Math.sign(d||1),a*0+P/6*0+a,g+m/2-.9,.42,.42*(P+1),.8,{low:1});let b=-Math.sign(d||1)*2.9;if(s()<.55){n.use("plain",Eo);for(let[P,y]of[[-1.3,-1.2],[1.3,-1.2],[-1.3,1.2],[1.3,1.2]])n.add(te(.05,.06,2,4,!0),b+P*.8,C,g+y);n.use("cloth",s.pick(["#c8a76c","#b9975e","#d8c7a0","#a9573a","#e6dabd"])).box(b,C+1.98,g,2.7,.08,3,{low:1,under:!0})}for(let P=0;P<5;P++)n.use("plain",s.pick(["#a8623c","#b87a4c","#c69a66"])).add(nt([[.1,0],[.24,.25],[.22,.5],[.1,.68],[.14,.76]],7),b+s.between(-1.6,1.6),C,g+s.between(-2.4,2.4),{s:s.between(.8,1.4)});if(s()<.5&&n.use("plain",s.pick(["#d9b45c","#c7a54e","#a83c22"])).box(b+s.between(-.6,.6),C,g+1.7,1.7,.09,1.3,{low:1}),s()<.45&&n.use(r,h).at(d*.8,a+v,_,0,()=>{n.box(0,0,0,1.2,1.4,1.2,{top:[1.2,.2],oz:-.5})}),s()<.5){let P=a+1.75;n.use("plain",Eo).add(te(.03,.03,1.9,4),-4.4,a,g+2.4).add(te(.03,.03,1.9,4),0,a,g+2.4),n.use("cloth");for(let y=0;y<4;y++)n.dye(s.pick(["#f3ecdc","#efe4cb","#a5492f","#477493","#e9dcc0"])).box(-3.8+y*1,P-1.1,g+2.4,.8,1.1,.03,{low:1})}return n}function n1(){let i=new Ke;i.use("mud","#d9c09a");for(let[t,n,s,r]of[[0,4.8,9.8,.35],[0,-4.8,9.8,.35],[4.8,0,.35,9.8],[-4.8,0,.35,9.8]])i.box(t,0,n,s,2.3,r);i.use("plain","#40592b").box(0,0,0,8.8,.06,8.8).use("plain","#3d5f63").box(0,.02,0,3.4,.1,2.2).use("stone","#e6d5b0");for(let t of[-1,1])i.box(0,0,t*1.3,4,.25,.4).box(t*1.9,0,0,.4,.25,2.6);let e=wt(9);for(let[t,n]of[[-3,-3],[3,-3],[-3,3],[3,3],[0,-3.4]]){i.use("plain","#6b5038").add(te(.08,.13,1.8,5),t,0,n).use("plain",e.pick(["#56702f","#47622a"]));for(let s=0;s<3;s++)i.add(be(7,5),t+e.between(-.5,.5),2.3+e()*.8,n+e.between(-.5,.5),{s:e.between(.8,1.2)})}return i}var li;function vc(){if(li)return li;let i=e=>Object.keys(e.sets).map(t=>[e.geometry(t),dn(t)]);li={fine:[],rough:[],burnt:i(Ns(5,{burnt:!0})),burnt2:i(Ns(8,{burnt:!0})),far:{burnt:i(Ns(5,{burnt:!0,simple:!0})),burnt2:i(Ns(8,{burnt:!0,simple:!0}))}};for(let e=0;e<9;e++)li.fine.push(i(Ns(100+e*13))),li.rough.push(i(Ns(100+e*13,{simple:!0})));return li.fine.push(i(n1())),li.rough.push(li.fine[9]),li}var _c;function i1(){if(_c)return _c;let i=wt(2024),e=[],t=[],n=(s,r,a,o,c)=>{let h=a-s,l=o-r;if(h<12||l<12)return;if(Math.max(h,l)<58&&Math.min(h,l)<30){let g=(s+a)/2,x=(r+o)/2;if(!Us(g,x)&&!Ds(g,x))return;let p=h>l,d=p?h:l,_=p?l:h,v=_>15?2:1,w=Math.max(1,Math.round(d/i.between(8.6,11.5)));for(let C=0;C<v;C++)for(let b=0;b<w;b++){let T=(b+.5)/w,P=(C+.5)/v,y=p?s+T*h:s+P*h,M=p?r+P*l:r+T*l,N=Ds(y,M);if(!N&&!Us(y,M))continue;let F=p?C?0:Math.PI:C?Math.PI/2:-Math.PI/2;e.push({guild:N,x:y,z:M,y:Math.max(0,Yi(y,M)),turn:F,sx:(p?h/w:l/w)/10,sz:_/v/10,sy:i.between(.85,1.2),kind:i()<.045?9:Math.floor(i()*9),hue:i(),rank:Ot(Math.hypot(y-100,(M-40)*.8)/900*.8+i()*.2)})}return}let u=c<3?9:c<5?5.5:c<7?3.6:2.6,f=i.between(.36,.64),m=()=>i.between(-1.5,1.5);if(h>l){let g=s+h*f;t.push({x0:g,z0:r,x1:g,z1:o,wide:u}),n(s,r,g-u/2,o,c+1),n(g+u/2,r,a,o,c+1)}else{let g=r+l*f;t.push({x0:s,z0:g,x1:a,z1:g,wide:u}),n(s,r,a,g-u/2,c+1),n(s,g+u/2,a,o,c+1)}};for(let[s,r,a,o]of[[-470,-900,-30,-24],[-470,24,-30,980],[-26,-900,352,-208],[-26,278,67,980],[105,278,352,980],[357,-900,1010,980]])n(s,r,a,o,1);return _c={plots:e,streets:t}}var Kh=["#ffffff","#f3e4cc","#e2cba8","#fff6e6","#cfae84","#eadac0","#dcbf98","#f7e9d4"];function jh(i,e,t){let{plots:n,streets:s}=i1(),r=vc(),a=new ct,o=new Map,c=new dt,h=new Re,l=wt(88),u=i==="raided",f=i==="sand",m=170,g=n.filter(_=>(!_.guild||u||f)&&_.rank<=t&&(!f||_.hue>.3));for(let _ of g){let v=Math.floor(_.x/m)+","+Math.floor(_.z/m);o.has(v)||o.set(v,{x:(Math.floor(_.x/m)+.5)*m,z:(Math.floor(_.z/m)+.5)*m,kinds:new Map,near:new ct,far:new ct});let w=o.get(v).kinds,C=f||u&&pt(_.x*.012,_.z*.012)>.36&&_.kind!==9,b=C?_.hue<.6?"burnt":"burnt2":_.kind;w.has(b)?w.get(b).push(_):w.set(b,[_])}for(let _ of o.values()){for(let[v,w]of _.kinds)for(let[C,b]of[["near",r.fine[v]||r[v]],["far",r.rough[v]||r.far[v]]])for(let[T,P]of b){let y=new vn(T,P,w.length);w.forEach((M,N)=>{c.position.set(M.x,M.y-(f?.4+2.2*pt(M.x*.03,M.z*.03):0),M.z),c.rotation.y=M.turn,c.scale.set(M.sx*1.005,M.sy,M.sz*1.005),c.updateMatrix(),y.setMatrixAt(N,c.matrix),y.setColorAt(N,f?h.setRGB(2.9,2.6,2.2):h.set(Kh[Math.floor(M.hue*Kh.length)]))}),y.castShadow=y.receiveShadow=!0,_[C].add(y)}a.add(_.near,_.far),_.near.visible=!1}let x=(_,v)=>Us(_,v)>0&&Ot(Math.hypot(_-100,(v-40)*.8)/900*.8+.1)<=t,p=i==="festival";if(!f)for(let _ of s){let v=Math.hypot(_.x1-_.x0,_.z1-_.z0),w=Math.round(v*(_.wide>5?.16:.055)*(u?.3:1)),C=(_.x1-_.x0)/v,b=(_.z1-_.z0)/v;for(let T=0;T<w;T++){let P=l()*v,y=Ot(P+l.between(20,90)*l.pick([-1,1]),0,v),M=l.between(-.38,.38)*_.wide,N=[_.x0+C*P-b*M,.02,_.z0+b*P+C*M],F=[_.x0+C*y-b*M,.02,_.z0+b*y+C*M];if(!x(N[0],N[2])||!x(F[0],F[2]))continue;let q=l();if(q<.05&&_.wide>3)e.beast("donkey",N,F,{load:l()<.7,speed:.8});else if(q<.08)for(let I=0;I<4;I++)e.beast("goat",[N[0]+l(),0,N[2]+I],[F[0]+l(),0,F[2]+I],{speed:.6,phase:.2});else q<.3?e.person(N,[N[0]+l()-.5,0,N[2]+l()-.5],{pose:l()<.35?"sit":"stand",woman:l()<.5}):q<.45?e.person(N,F,{pose:"carry",woman:l()<.6}):e.person(N,F,{size:l()<.16?.62:void 0})}}if(!f)for(let _ of g){if(l()<(u?.02:.13)){let v=_.y+3.4*_.sy;e.person([_.x+l.between(-1,1),v,_.z+l.between(-1,1)],[_.x+3*Math.cos(_.hue*40),v,_.z+3*Math.sin(_.hue*40)],{pose:l.pick(["sit","stand","work",p?"cheer":"sit"]),woman:l()<.6})}l()<.3&&e.lamp(_.x+Math.sin(_.turn)*5.4*_.sz,2,_.z+Math.cos(_.turn)*5.4*_.sz,l.between(1.3,2.6)),l()<(u?.01:.022)&&e.smoke(_.x,_.y+3.5,_.z,{size:.5,count:9,dark:.25,up:.9})}if(f){for(let _=0;_<46;_++){let v=l.pick(g);a.add(xc(v.x,v.z,l.between(24,60),l.between(24,60),l.between(3,7),_))}for(let _=0;_<40;_++){let v=l.pick(g);e.beast("goat",[v.x,1,v.z],[v.x+12,1,v.z+9],{speed:.3})}return d()}if(u){let _=g.filter(v=>pt(v.x*.012,v.z*.012)>.5);for(let v=0;v<46&&_.length;v++){let w=l.pick(_);e.smoke(w.x,4,w.z,{size:l.between(1.6,3.6),up:1.7,count:20,dark:1});for(let C=0;C<3;C++)e.smoke(w.x+l.between(-4,4),1.5,w.z+l.between(-4,4),{size:l.between(.6,1.2),fire:1,count:8});e.lamp(w.x,4,w.z,13)}}return s1(a,e,l,i),o1(a,e,l,i),p&&a1(a,e,l),d();function d(){return{group:a,houses:g.length,see(_,v){for(let w of o.values()){let C=Math.max(0,Math.hypot(_.x-w.x,_.z-w.z,_.y*.9)-m*.7);w.near.visible=C<215*v,w.far.visible=!w.near.visible}}}}}function s1(i,e,t,n){let s=n==="raided",r=o=>{let c=new Ke,h=wt(o);c.use("plain",Eo);for(let[l,u]of[[-1.7,-1.3],[1.7,-1.3],[-1.7,1.3],[1.7,1.3]])c.add(te(.05,.06,u>0?2.1:2.5,4,!0),l,0,u);c.use("cloth","#ffffff").at(0,2.3,0,0,()=>c.box(0,0,0,4,.05,3.2,{low:1,under:!0}),.14),c.use("plain","#94704a").box(0,0,.6,3.3,.75,1.1);for(let l=0;l<12;l++)c.use("plain",h.pick(["#b0472a","#d5a83f","#6d8a3a","#e4d2a4","#7b3f5c","#c77f3a","#9c5a34"])).add(be(7,5),-1.4+l%6*.56,.82,.35+Math.floor(l/6)*.5,{s:[.24,.15,.22]});for(let l=0;l<4;l++)c.use("plain","#a8623c").add(nt([[.12,0],[.32,.35],[.28,.75],[.12,1],[.17,1.1]],8),-1.5+l*1,0,-.9);return c},a=[];for(let o=0;o<9;o++)for(let c=0;c<7;c++)t()<.86&&a.push([-228+o*12.4+t.between(-1,1),0,36+c*12+t.between(-1,1),t.pick([0,Math.PI])+t.between(-.1,.1),1,t.pick(["#d9c7a0","#b5553a","#3f7391","#e9dec6","#c98f3e","#cdb27c"]),0,s&&t()<.6?.9:0]);for(let o=0;o<3;o++)gt(r(o+3),a.filter((c,h)=>h%3===o),i);if(!s){for(let[o,,c]of a)e.person([o,0,c-.4],[o,0,c+3],{pose:"stand"}),e.gather(o,0,c+2.8,2.6,1.3,5,{face:[o,0,c]}),e.lamp(o,2,c,2.4);for(let o=0;o<230;o++){let c=30+Math.floor(t()*8)*12,h=t.between(-234,-122);e.person([h,0,c+t.between(-2,2)],[t.between(-234,-122),0,c+t.between(-2,2)],{pose:t()<.25?"carry":"walk"})}}}function Os(i,e,t,n,s,r=1){let o=c=>{let h=c*2-1,l=t/2*Math.pow(Math.max(0,1-Math.abs(h)**2.6),.6)+.03,u=Math.abs(h)**3*n*1.5*r;return{x:h*e/2,w:l,y:u}};i.dye(s);for(let c=0;c<12;c++){let h=o(c/12),l=o((c+1)/12);for(let u of[-1,1]){let f=[h.x,h.y+n,u*h.w],m=[l.x,l.y+n,u*l.w],g=[h.x,h.y*.9+n*.35,u*h.w*.8],x=[l.x,l.y*.9+n*.35,u*l.w*.8],p=[h.x,h.y*.8,0],d=[l.x,l.y*.8,0],_=[[0,0],[1,0],[1,1],[0,1]];u>0?i.quad(g,x,m,f,_,[.7,.7,1,1]):i.quad(x,g,f,m,_,[.7,.7,1,1]),u>0?i.quad(p,d,x,g,_,[.5,.5,.7,.7]):i.quad(d,p,g,x,_,[.5,.5,.7,.7])}i.quad([h.x,h.y+n*.8,h.w],[l.x,l.y+n*.8,l.w],[l.x,l.y+n*.8,-l.w],[h.x,h.y+n*.8,-h.w],[[0,0],[1,0],[1,1],[0,1]],[.85,.85,.85,.85])}}function ur(i=!0,e="#eadfc6"){let t=new Ke;t.use("cloth"),Os(t,21,5.6,1.7,"#a87b4a"),t.use("plain","#8b5e36").box(-2,1.4,0,4.5,2,3.2).use("cloth","#c9ab74").box(-2,3.4,0,4.9,.12,3.6,{under:!0}),t.use("plain","#7b5432").add(te(.1,.17,12.5,7),2.4,1.2,0);for(let n of[-1,1])t.add(te(.05,.08,5,5),-8.6,.6,n*1.5,{rz:.7});i?(t.use("cloth",e),t.at(2.7,3.2,0,0,()=>{for(let s=0;s<7;s++)for(let r=0;r<7;r++){let a=(o,c)=>[1.7*Math.sin(c*Math.PI)*Math.cos((o-.5)*2.4),c*8.6,(o-.5)*10.5];t.quad(a(s/7,r/7),a((s+1)/7,r/7),a((s+1)/7,(r+1)/7),a(s/7,(r+1)/7),[[0,0],[1,0],[1,1],[0,1]])}}),t.use("plain","#7b5432").add(te(.08,.08,11,5).clone().translate(0,-5.5,0),2.6,11.8,0,{rx:Math.PI/2}).add(te(.08,.08,11,5).clone().translate(0,-5.5,0),2.6,3.2,0,{rx:Math.PI/2})):t.use("cloth","#d8c8a4").add(te(.35,.35,10,7).clone().translate(0,-5,0),2.6,4.4,0,{rx:Math.PI/2});for(let n=0;n<8;n++)t.use("plain",["#b0683e","#c69a66","#9c7446"][n%3]).add(be(7,5),4.4+n%4*.95,1.9,n<4?-.8:.8,{s:[.5,.62,.55]});return t}function r1(){let i=new Ke;i.use("gold","#ffffff"),Os(i,62,9.5,3,"#ffffff",1.25),i.use("walls","#ffffff").box(0,2.6,0,12,6,5.4,{fit:.47}),i.use("gold").box(0,8.6,0,13,.7,6.2,{under:!0}).box(0,9.3,0,13.8,.5,6.9,{under:!0});for(let e of[-10,10]){for(let t of[-1,1])i.add(te(.14,.16,5,8),e,2.6,t*2.6).add(te(.14,.16,5,8),e*.8,2.6,t*2.6);i.use("cloth","#a23a28").box(e*.9,7.6,0,3.4,.2,6,{under:!0}).use("gold","#ffffff")}for(let e of[-1,1]){i.add(be(12,9),e*30.4,9.4,0,{s:[1.5,1.2,.9]}).add(be(10,7),e*31.9,9,0,{s:[.9,.7,.6]});for(let t of[-1,1])i.add(new In(.9,.26,7,16,5),e*30.2,9.4,t*.9,{});i.add(te(1.5,1.5,.25,20).clone().rotateX(Math.PI/2),e*30.4,12,-.1)}for(let e of[-15,15])i.use("obelisk","#ffd98a").box(e,2.4,0,.9,9,.9,{top:[.6,.6]});return i}function o1(i,e,t,n){let s=new Ke,r=30;for(let o=0;o<r;o++){let c=-210+o*14,h=c+7,l=It(h)+136,u=Math.atan2(It(c+14)-It(c),14);Math.abs(h)<22||s.at(l,-7,h,u,()=>s.use("stone","#d6bf97").box(0,0,0,5,7.4,14.2).box(16,0,0,28,7.03,14.6).use("plain","#7b5736").box(-2.2,7.4,0,.35,.8,.35))}for(let o of[-1,1])s.use("stone","#dcc7a0").box(-268,-8,o*38,66,8.3,4).box(-393,-8,o*17,188,8.2,3.4);s.box(-235,-8,0,5,8.3,78);for(let o=0;o<8;o++)s.box(-238-o*.7,-8,0,.8,8-o*.5,14);s.use("plain");for(let o=0;o<420;o++){let c=t.between(-205,205),h=It(c)+t.between(141,170);if(Math.abs(c)<26)continue;let l=t();s.dye(t.pick(["#a8623c","#c69a66","#8f6b45","#d9c39a"])),l<.5?s.add(nt([[.12,0],[.34,.35],[.3,.75],[.12,1],[.17,1.1]],7),h,0,c):l<.8?s.add(be(6,4),h,.35,c,{s:[.6,.42,.45]}):s.box(h,0,c,t.between(.8,1.6),.9,1)}s.meshes(i);let a=Array.from({length:22},(o,c)=>-200+c*19).filter(o=>Math.abs(o)>34&&o!==66);if(gt(ur(!1),a.map(o=>[It(o)+130.5,-3.2,o,Math.PI/2+.1*t(),t.between(.8,1.25)]),i),gt(r1(),[[-268,-3.6,0,0,.95]],i),n!=="raided")for(let o of a){let c=It(o);for(let h=0;h<7;h++)e.person([c+134+t()*2,.4,o+t.between(-3,3)],[c+168+t()*20,.1,o+t.between(-6,6)],{pose:t()<.65?"carry":"walk",woman:!1});for(let h=0;h<3;h++)e.person([c+130+t.between(-1,1),-1.5,o+t.between(-6,6)],[c+134,0,o],{pose:t.pick(["work","stand"]),woman:!1});e.lamp(c+138,2,o,3)}}function a1(i,e,t){let s=[-6,.08],r=[-232,.08],a=(c,h,l)=>e.person([s[0]+c,.08,h],[r[0]+c,.08,h],{speed:.42,phase:.18,loop:!0,...l});for(let c=0;c<14;c++)for(let h of[-2.6,-.9,.9,2.6])a(-34+c*1-(c>6?-7:0),h,{priest:!0,cloth:"#f8f2e4",woman:!1});for(let c=0;c<40;c++)a(-78+c%10*1.7,-3.6+Math.floor(c/10)*2.4,{pose:"cheer",woman:!0,cloth:t.pick(["#f4ecd8","#c2452c","#3c7698","#e0a83e"])});for(let c=0;c<36;c++)a(-56+c%9*1.8,-3.3+Math.floor(c/9)*2.2,{priest:!0,pose:t()<.3?"carry":"walk",cloth:"#f8f2e4"});for(let c=0;c<60;c++)a(8+Math.floor(c/5)*1.9,-4+c%5*2,{pose:"march",woman:!1});e.sledges.push({from:[s[0]-27,1.55,0],to:[r[0]-27,1.55,0],speed:.42,phase:.18,kind:"shrine"});for(let c of[-1,1]){for(let h=0;h<760;h++){let l=-10-t()*224,u=c*(7.6+t()*4.6+(t()<.45?8.5+t()*9:0));Math.abs(Math.abs(u)-13.5)<1.3||e.person([l,.06,u],[l+t.between(-4,4),0,0],{pose:t()<.6?"cheer":"stand",woman:t()<.5,size:t()<.15?.6:void 0})}for(let h=0;h<40;h++)e.person([-14-h*5.5,.08,c*6.6],[-14-h*5.5,0,0],{pose:"guard",woman:!1})}let o=new Ke;for(let c=0;c<16;c++)for(let h of[-1,1]){let l=-21-c*13.6;o.use("plain","#8a5a34").add(te(.07,.09,6.4,5),l,0,h*10.9).use("cloth",["#b23a26","#2c6a94","#d8a23c","#efe4cb"][c%4]).box(l,3.2,h*10.9,1.2,3.1,.05,{low:1})}o.meshes(i),e.gather(-268,0,60,34,14,260,{pose:"cheer",face:[-268,0,0]}),e.gather(-268,0,-60,34,14,260,{pose:"cheer",face:[-268,0,0]})}function Qh(){let i=new Ke;i.use("gold","#ffffff"),Os(i,9,1.7,.6,"#ffffff",1.6),i.box(0,.5,0,2.4,2.1,1.3).box(0,2.6,0,2.8,.25,1.6,{under:!0});for(let e of[-1,1])i.add(be(),e*4.5,2,0,{s:[.45,.4,.3]});i.use("cloth","#f3ead4").box(0,.55,0,2.5,1.4,1.42,{low:1}),i.use("plain","#8a5a34");for(let e of[-2.6,-.9,.9,2.6])i.box(0,-.12,e,21,.14,.14,{low:1,under:!0});for(let e of[-3,0,3])i.box(e,-.1,0,.14,.14,5.6,{low:1});return i}function eu(){let i=new Ke;i.use("plain","#7b5432");for(let e of[-1,1])i.box(0,0,e*.8,4.2,.3,.25);i.box(1.2,.3,0,.3,.15,1.9).box(-1.2,.3,0,.3,.15,1.9),i.use("stone","#ead6ae").box(0,.45,0,3,1.4,1.7),i.use("plain","#cbb184");for(let e of[-1,1])i.box(8.5,.8,e*.75,13,.05,.05,{low:1});return i}var c1="#dcc199",Ao="#6d4a2c",nu="#a8623c",l1="#b9803f",He=(i,e,t)=>[Yt.x+i,e,Yt.z+t],h1=[[[.02,.98],[.2,1.05],[.3,1.17],[.44,1.2],[.55,1.1],[.55,.95],[.47,.8],[.48,.66],[.6,.56],[.85,.55],[1.2,.56],[1.55,.6],[1.85,.7],[2.05,.78],[1.9,.55],[1.65,.36],[1.35,.22],[1,.18],[.7,.24],[.47,.38],[.35,.58],[.34,.78],[.4,.93],[.32,1],[.2,1],[.02,.98]],[[.42,1.09],[.45,1.09]],[[.8,.48],[1,.32],[1.35,.34],[1.75,.56]],[[1,.47],[1.3,.44],[1.62,.55]],[[.98,.18],[.95,-.02],[.8,-.05]],[[1.18,.19],[1.2,-.02],[1.05,-.05]]];function To(i,e,t,n,s,r,a,o=!1){i.use("plain",a),i.at(e,t,n,r,()=>{for(let c of h1)for(let h=1;h<c.length;h++){let[l,u]=c[h-1],[f,m]=c[h],g=Math.hypot(f-l,m-u)*s,x=Math.atan2(m-u,f-l),p=((l+f)/2-1)*s,d=(u+m)/2*s;o?i.at(p,d,0,0,()=>i.box(0,-.025,0,g+.04,.05,.03,{low:1}),0,x):i.at(p,0,-d,x,()=>i.box(0,0,0,g+.03,.01,.045,{low:1}))}})}var iu=()=>nt([[.12,0],[.32,.35],[.28,.75],[.12,1],[.17,1.1]],9),u1=()=>nt([[.26,0],[.3,.07],[.2,.16],[0,.2]],10);function tu(i,e,t,n,s){i.use("mud",s?"#efe2c6":"#c9ab7e").add(nt([[1.5,0],[1.5,.75],[1.15,.75],[1.12,.1]],18),t,0,n).use("plain","#24343a").add(te(1.12,1.12,.05,18),t,.2,n),i.use("plain",Ao);for(let r of[-1,1])i.add(te(.1,.13,2.7,6),t+2.3,0,n+r*.55);i.box(t+2.3,2.5,n,.16,.16,1.4,{under:!0}),i.at(t+2.3,2.6,n,0,()=>i.box(-.6,0,0,6,.12,.12,{under:!0}),0,-.2),i.use("mud","#a5825a").add(be(9,7),t+4.7,2.1,n,{s:.5}).use("plain","#cbb184").add(te(.025,.025,2.6,4),t-1.2,.9,n);for(let r=0;r<7;r++)i.use("plain",r%2?nu:"#c08a5a").add(iu(),t-2.4+r%4*.5,0,n+1.9+(r>3?.55:0),{s:.8});e.person(He(t+1.9,0,n+1),He(t,0,n),{pose:"pull",still:!0,woman:!0})}function su(i,e,t){let n=new ct,s=new Ke,r=wt(518),a=i.grown;n.position.set(Yt.x,0,Yt.z),s.use("mud",c1).box(-19,0,19,12,1.5,.45).box(20,0,-19,13,1.4,.45).box(-24.5,0,-4,.45,1.5,12),s.use("plain",Ao);for(let l of[-22,-14])s.add(te(.07,.09,2.6,5),l,0,14.5);s.add(te(.025,.025,8,4),-14,2.45,14.5,{rz:Math.PI/2}),["#f3ecdc","#e9dcc0","#9c5a3a","#f3ecdc","#5b7f8c"].forEach((l,u)=>s.use("cloth",l).box(-20.9+u*1.45,1.1,14.5,1.1,1.35,.04,{low:.95}));for(let l=0;l<34;l++){let u=r()*6.28,f=r.between(17,23),m=Math.cos(u)*f*1.12,g=Math.sin(u)*f*.92;s.use("plain",r.pick([nu,"#b87a4c","#c69a66"])),l%3?s.add(iu(),m,0,g,{s:r.between(.6,1)}):s.add(be(7,5),m,.25,g,{s:[.55,.36,.45]})}for(let[l,u]of[[4,12],[-8,15],[17,13]])s.use("plain",r.pick(["#c9ab74","#b9975e"])).box(l,.02,u,2.6,.04,1.7,{low:1});s.use("mud","#9a6f4c");for(let[l,u]of[[-17,-12],[-14,-13],[-11,-12.4]])s.add(nt([[.95,0],[1,.5],[.72,1.15],[.5,1.3],[.46,1.25]],14),l,0,u),t.smoke(...He(l,1.35,u),{size:.45,count:9,dark:.4,up:.9}),t.smoke(...He(l,.9,u),{size:.35,count:5,fire:1}),t.lamp(...He(l,1.4,u),4);s.use("plain",Ao);for(let l of[-18.4,-9.4])for(let u of[-9.6,-5.4])s.add(te(.08,.1,2.7,5),l,0,u);s.use("cloth","#c8a76c").at(-13.9,2.9,-7.5,0,()=>s.box(0,0,0,10,.06,5,{low:1,under:!0}),.1),s.use("plain","#8a5f3a").box(-13.6,0,-7,6.4,.8,1.2);let o=i.bread==="shared"?58:26;for(let l=0;l<o;l++)s.use("plain",r.pick([l1,"#a87236","#c8924e"])).add(u1(),-16.4+l%13*.46,.8+Math.floor(l/26)*.18,-7.3+Math.floor(l/13)%2*.5,{s:.85});for(let l of[-20.5,-20.9])s.use("granite","#9c8b7a").at(l,.25,l===-20.5?-3:-6,.2,()=>s.box(0,0,0,.9,.18,.55),0,.15),t.person(He(l+.95,0,l===-20.5?-3:-6),He(l,0,l===-20.5?-3:-6),{pose:"work",woman:!0});if(t.person(He(-12.2,0,-8.4),He(-9,0,-4),{pose:"stand",woman:!0,cloth:"#efe4cb"}),t.person(He(-15.4,0,-10.6),He(-15,0,-13),{pose:"work",woman:!0}),i.bread==="shared")for(let l=0;l<40;l++)t.person(He(r.between(-20,20),0,r.between(14,20)),He(-17+l%10*.95,0,-4.4+Math.floor(l/10)*1.2),{pose:l%3?"walk":"cheer",loop:2,speed:r.between(2.6,4),phase:e.loaves,size:l%2?.62:void 0});if(i.bread==="checked"){s.use("plain",Ao).add(te(.07,.09,1.9,5),-8,0,-4).box(-8,1.85,-4,2.2,.08,.08);for(let l of[-1,1])s.use("plain","#c69a66").add(be(8,6),-8+l,.9,-4,{s:[.42,.36,.42]});for(let l of[-1,1])t.person(He(-8+l*1.5,0,-3.2),He(-8,0,-4),{pose:"work",woman:!1,robe:!0})}tu(s,t,0,3,!1);for(let l=0;l<(i.well?3:9);l++)t.person(He(-2.2-l*.85,0,3.4+Math.sin(l)*.4),He(0,0,3),{pose:l%2?"carry":"stand",still:!0,woman:!0});for(let l=0;l<5;l++)t.person(He(-1.8,0,2),He(r.pick([-22,22]),0,r.between(-14,14)),{pose:"carry",woman:!0});if(i.well){tu(s,t,9.5,15,!0);for(let l=0;l<6;l++)t.person(He(7-l*.8,0,16.2),He(9.5,0,15),{pose:l%2?"cheer":"carry",still:!0,woman:l!==2})}let c=i.fight,h=(l,u,f)=>c?t.person(He(l,0,u),He(l*2.4,0,u<-6?-26:24),{loop:3,speed:1.3,phase:e.fight+1,...f}):t.person(He(l,0,u),He(13,0,-7),{pose:"stand",...f});if(!a&&!i.quiet){h(12,-7,{pose:c?"walk":"cheer",woman:!1,cloth:"#efe4cb"}),h(14.2,-7,{pose:c?"walk":"cheer",woman:!1,cloth:"#c9a06a"});for(let l=0;l<17;l++){let u=.3+l/17*4.6;h(13+Math.cos(u)*(3.7+r()),-7+Math.sin(u)*(3.4+r()),{woman:r()<.5,size:l%5===1?.62:void 0,pose:c?"walk":l%6===2?"cheer":"stand"})}}(!c||c!=="back")&&t.beast("donkey",He(16.6,0,-9.6),He(18,0,-9),{still:!0}),s.use("mud","#b8895c");for(let l=0;l<16;l++)s.box(19+l%4*.5,Math.floor(l/8)*.2,-11+Math.floor(l%8/4)*.4,.44,.18,.3);if(!a){t.person(He(13.1,0,6.5),He(12.3,0,7.4),{pose:"work",woman:!0,size:.66,cloth:"#efe4cb"});for(let l=0;l<5;l++)t.person(He(15.4+l%3*.8,0,8.6+Math.floor(l/3)),He(12,0,7.5),{pose:l%2?"sit":"stand",size:.6})}if(i.child!=="home"&&(To(s,12.1,.02,7.9,.85,-.3,"#6b4c33"),To(s,14.5,.02,5.2,.7,-.5,"#7a5a3e"),i.goose&&To(s,10.7,.02,9.4,1.05,-.35,"#4f3625")),a&&i.child&&i.child!=="home"&&(s.use("mud","#f4ead4").box(21,0,5,.5,3.4,11),s.at(20.7,0,5,-Math.PI/2,()=>["#2f6f96","#b5342f","#4f8a55","#c98f3a"].forEach((l,u)=>To(s,-3.7+u*2.6,1.3+u%2*.4,0,1,0,l,!0)))),a){t.person(He(3.6,0,15),He(-3,0,30),{pose:"stand",woman:!0,cloth:"#f4eddc"});for(let l=0;l<16;l++)t.person(He(r.between(-18,18),0,r.between(-12,16)),He(r.between(-18,18),0,r.between(-12,16)),{size:l%2?.62:void 0,pose:l%5?"walk":"carry"})}for(let l=0;l<12;l++)t.person(He(r.between(-6,20),0,r.between(8,18)),He(r.between(-20,6),0,r.between(10,18)),{size:.6,speed:r.between(2,3.2)});for(let[l,u]of[[4,12],[4.8,11.6],[-8,15],[17,13]])t.person(He(l,.05,u),He(0,0,3),{pose:"sit"});for(let l=0;l<26;l++)t.person(He(r.pick([-24,24]),0,r.between(-16,18)),He(r.between(-22,22),0,r.pick([-19,19])),{pose:r()<.3?"carry":"walk"});for(let l=0;l<7;l++)t.beast("goat",He(r.between(-22,0),0,r.between(15,18)),He(r.between(-22,0),0,r.between(15,18)),{speed:.4});for(let[l,u]of[[-24,16],[23,-16],[-23,-16],[23,17]])t.lamp(...He(l,2.2,u),3);return s.meshes(n),{group:n,trees:[{x:Yt.x-7,y:0,z:Yt.z+9.5,kind:"tree",s:a?1:.72},{x:Yt.x+22,y:0,z:Yt.z+.5,kind:"palm",s:.8},...a?[{x:Yt.x-9,y:0,z:Yt.z+20,kind:"palm",s:.7},{x:Yt.x-20,y:0,z:Yt.z+6,kind:"palm",s:.9}]:[]]}}var Co="#f2e7d0",wn="#6d4a2c",fr="#a8623c",Mn="#eadabb",Ei=["#5b7a30","#4a6a28","#6f8c3a","#7d9140"],bc={builders:["#d8c39a","#b98a55","#efe4cb"],woodcutters:["#6f8c3a","#a5713f","#d9b27c"],soldiers:["#a8342a","#efe4cb","#c98f3a"],merchants:["#3f6d86","#c98f3a","#b5523a"],keepers:["#23201f","#c9a24a","#efe4cb"],physicians:["#6f8c3a","#f3ecd8","#b5342f"],canalmen:["#2f7f8c","#cdb27c","#4f8a55"],papyrusmakers:["#8fa552","#f1e6c2","#d8c06a"],miners:["#c9822f","#8a6f5a","#e0b04a"]},dr=()=>nt([[.12,0],[.32,.35],[.28,.75],[.12,1],[.17,1.1]],8),Ro=()=>nt([[.4,0],[.62,.5],[.56,.5]],10);function ou(i,e,t,n,s,r,a){for(let o=0;o<a;o++){let c=e()*6.28,h=Math.sqrt(e())*r;i.use("plain",e.pick(t)).add(be(6,4),n+Math.cos(c)*h,(1-h/r)*r*.5,s+Math.sin(c)*h,{s:[e.between(.4,.9),e.between(.3,.6),e.between(.4,.9)]})}}var ru=(i,e,t,n,s,r,a)=>{i.use("plain",wn);for(let o of[-1,1])for(let c of[-1,1])i.add(te(.09,.12,a,6),t+o*s/2,0,n+c*r/2);i.use("cloth",e).box(t,a,n,s+1,.07,r+1,{low:1,under:!0})},au=(i,e,t,n,s,r,a)=>i.at(e,t,n,s,()=>{let o=(c,h,l)=>a?i.box(0,l,0,c,h,.7,{low:1}):i.box(0,0,l,c,.7,h,{low:1});i.use("plain",r),o(.95,1.7,0),i.use("plain","#e8d9ab"),o(.7,.5,a?1.7:1.1)}),cu=(i,e,t,n)=>i.at(e,0,t,n,()=>{i.use("plain",wn);for(let s of[-1,1])i.add(te(.12,.16,3,6),0,0,s*.6);i.box(0,2.8,0,.2,.2,1.6,{under:!0}),i.at(0,2.95,0,0,()=>i.box(1.2,0,0,7.4,.14,.14,{under:!0}),0,.22),i.use("mud","#a5825a").add(be(8,6),-2.3,2.1,0,{s:.6}),i.use("plain","#cbb184").add(te(.03,.03,3,4),4.6,.8,0).use("plain",fr).add(dr(),4.6,0,0)}),yc=(i,e,t,n,s,r)=>{for(let a=0;a<s;a++)for(let o=0;o<s-a;o++)i.use("plain",e.pick(["#7a5230","#8a6038","#6d4a2c"])).add(te(.42,.42,r,7),t+r/2,.42+a*.74,n+(o+a/2)*.88,{rz:Math.PI/2})},f1=(i,e,t,n,s)=>{i.use("plain",wn).add(te(.16,.34,s,6),t,0,n),i.use("plain",e.pick(Ei));for(let r=0;r<7;r++)i.add(be(6,4),t+e.between(-1.7,1.7),s+e.between(-.3,.5),n+e.between(-1.7,1.7),{s:[e.between(1.1,1.8),e.between(.4,.7),e.between(1.1,1.8)]})},Mc={builders(i,e,t,n){if(t===0)for(let s=0;s<9;s++)i.use("stone",Mn).box(-5.6+s%4*2.7,Math.floor(s/4)*1.1,5.6,2.4,1.05,1.7);else if(t===1)for(let s=0;s<60;s++)i.use("mud",e.pick(["#b8895c","#a97c50"])).box(-6.6+s%12*1.15,0,3.8+Math.floor(s/12)*1.05,.9,.35,.5);else{i.use("plain",wn).box(-4,.3,6,5,.4,.4).box(-4,.3,7.6,5,.4,.4);for(let s=0;s<5;s++)i.box(-6+s,.5,6.8,.3,.2,2.2);i.use("stone",Mn).box(-4,.7,6.8,2.8,1.6,1.8),n(12,1,7,4,9,(s,r)=>i.use("plain","#c9ab74").add(new In(.5,.14,5,12),s,.16,r,{rx:Math.PI/2}))}},woodcutters(i,e,t,n){if(t===0)yc(i,e,-7,4.6,4,6),yc(i,e,1,4.6,3,5.4);else if(t===1)n(18,0,0,0,0,(s,r,a)=>{let[o,c]=[-6.4+a%9*1.6,4.8+Math.floor(a/9)*2.6];i.use("plain",fr).add(dr(),o,0,c,{s:.6}),i.use("plain",Ei[a%4]).add(be(6,4),o,1.1,c,{s:[.45,.6,.45]})});else{i.use("plain",wn).box(0,1.5,6,13,.16,.16,{under:!0});for(let s of[-6,0,6])i.add(te(.09,.11,1.6,6),s,0,6);for(let s=0;s<11;s++)i.use("plain","#a5713f").box(-5.6+s*1.1,.35,5.8,.1,1.5,.1),i.use("gold","#c98a5a").box(-5.45+s*1.1,1.5,5.8,.42,.3,.08)}},soldiers(i,e,t){if(t===0){for(let n=0;n<14;n++){let s=-6.6+n;i.use("plain","#6b4526").add(te(.025,.025,2.4,4),s,0,3.6,{rx:.12}),i.use("plain","#b06a3a").add(te(.002,.07,.3,4),s,2.35,3.88,{rx:.12})}i.use("plain",wn).box(0,1.5,3.8,14.6,.1,.1)}else if(t===1)for(let n=0;n<10;n++){let s=-6+n%5*3,r=4.4+Math.floor(n/5)*3;i.use("cloth",n%3?"#eadcc0":"#8a5a38").at(s,.05,r,0,()=>i.box(0,0,0,1,1.5,.12,{low:1,top:[.8,.1]}),-.3),i.use("plain","#3a2a20").add(be(6,4),s+.2,.7,r+.02,{s:[.2,.24,.1]})}else for(let n of[-5,0,5])i.use("plain",wn).add(te(.12,.14,2.6,6),n,0,8.6),i.use("plain","#c9ab74").add(te(.9,.9,.3,16),n,1.9,8.6,{rx:Math.PI/2}),i.use("plain","#a8342a").add(te(.35,.35,.34,12),n,1.9,8.56,{rx:Math.PI/2})},merchants(i,e,t,n){if(t===0)n(40,0,0,0,0,(s,r,a)=>i.use("plain",e.pick([fr,"#b87a4c","#5b7f8c"])).add(dr(),-7+a%10*1.5,0,3.8+Math.floor(a/10)*1.3));else if(t===1){let s=["#b5342f","#2f6f96","#e0a83a","#efe4cb","#7b3f5c"];for(let r=0;r<45;r++)i.use("cloth",s[r%5]).box(-6+r%9*1.5,Math.floor(r/9)*.32,5,1.3,.3,2.2,{low:.9})}else{i.use("plain","#f1e8d2");for(let s=0;s<9;s++)i.add(new In(.9,.09,5,10,2),-5.5+s*.6,.2,5,{ry:.3});n(14,0,7,4,9,(s,r,a)=>i.use("plain",a%2?"#b98d52":"#a67c44").add(Ro(),s,0,r).use("plain",e.pick(["#c98f3a","#6d8a3a","#7b3f5c","#2b2420"])).add(be(8,5),s,.48,r,{s:[.52,.25,.52]}))}},keepers(i,e,t){if(t===0)["#c9a24a","#efe4cb","#2f6f96","#c9a24a","#b5523a"].forEach((n,s)=>au(i,-6+s*3,0,4.4,0,n,!0));else if(t===1)for(let n of[-5,0,5])i.use("stone",Mn).box(n,0,6,2,.8,4.2),i.use("cloth",Co).add(be(10,6),n,1,6,{s:[.42,.34,1.7]});else for(let n=0;n<24;n++)i.use("plain","#ede2c4").add(nt([[.2,0],[.32,.5],[.24,.8]],9),-6+n%8*1.7,0,4.4+Math.floor(n/8)*1.7),i.use("plain",e.pick(["#23201f","#c9a24a","#b5523a","#7d5a38"])).add(be(7,5),-6+n%8*1.7,.95,4.4+Math.floor(n/8)*1.7,{s:[.2,.24,.22]})},physicians(i,e,t,n){if(t===0)for(let s of[4.4,6.6,8.8]){i.use("mud","#7a5a3a").box(0,0,s,14.4,.3,1.4);for(let r=0;r<26;r++)i.use("plain",e.pick([...Ei,"#8d7bb0","#d9b04a"])).add(be(5,4),-6.8+r*.54,.5,s+e.between(-.4,.4),{s:e.between(.2,.42)})}else if(t===1)for(let s=0;s<6;s++)i.use("cloth",Co).box(-5+s%3*5,0,5+Math.floor(s/3)*3.4,1.4,.35,2.8);else i.use("plain","#8b6a48").box(0,0,4.4,13,1.1,1).box(0,1.7,4,13,.1,.6),n(26,0,0,0,0,(s,r,a)=>i.use("plain",e.pick([fr,"#5b7f8c","#efe4cb"])).add(dr(),-6+a%13,a<13?1.1:1.8,a<13?4.4:4,{s:.5}))},canalmen(i,e,t){if(t===0){i.use("mud","#2f6f7c").box(0,0,7,15,.12,3.6);for(let n of[-4.6,3])cu(i,n,4.6,Math.PI/2+Math.PI)}else if(t===1)for(let n=0;n<16;n++)i.use("plain",n%2?"#b98d52":"#a67c44").add(Ro(),-6.4+n%8*1.8,0,4.6+Math.floor(n/8)*2);else{i.use("plain",wn);for(let n=0;n<13;n++)i.add(te(.05,.05,1.7,5),-6+n,0,4,{rx:.15}).box(-6+n,0,4.1,.4,.12,.7);i.use("plain","#8b5e36").box(0,0,7.4,6,2.4,.35)}},papyrusmakers(i,e,t){if(t===0)for(let n=0;n<60;n++)i.use("plain",e.pick(Ei)).at(-6.6+n%15*.95,.1+Math.floor(n/30)*.3,6,e()*.1,()=>i.box(0,0,0,.3,.28,5));else if(t===1)for(let n of[-5,0,5])i.use("plain","#8b6a48").box(n,0,6,3.6,.9,3).use("cloth","#e3d79c").box(n,.9,6,3,.06,2.4).use("stone",Mn).box(n+1,.96,5.4,.8,.5,.8);else for(let n of[4.4,7,9.4]){i.use("plain",wn).box(0,.6,n,14.6,.08,.08,{under:!0});for(let s=0;s<7;s++)i.use("cloth",e.pick(["#f1e6c2","#e8d9ab","#dfe0a6"])).at(-6.2+s*2.05,.2,n,0,()=>i.box(0,0,0,1.7,1.6,.05,{low:1}),-.5)}},miners(i,e,t,n){if(t===0)ou(i,e,["#8a6f5a","#a08468","#b98d52","#6b5a4c"],-3.6,6,3,46),n(8,1.5,7,4,8,(s,r)=>i.use("plain","#b98d52").add(Ro(),s,0,r).use("plain","#8a6f5a").add(be(7,5),s,.5,r,{s:[.5,.3,.5]}));else if(t===1)for(let s=0;s<8;s++)i.use("granite","#9c8b7a").at(-6+s%4*4,.3,4.6+Math.floor(s/4)*3,.2,()=>i.box(0,0,0,1.8,.35,.9),0,.12);else{i.use("mud","#8d6748").add(nt([[1.2,0],[1.1,.9],[.7,1.5],[.6,1.5]],12),-4,0,5.4).use("gold","#ff9a3a").add(be(8,6),-4,1.35,5.4,{s:[.55,.25,.55]}),i.use("gold","#ffffff");for(let s=0;s<14;s++)i.box(1+s%5*1.1,Math.floor(s/5)*.3,6,.95,.28,.5)}}},lu={builders(i,e,t,n,s){let r=s?21:13;for(let a of[-1,1]){let o=s?[13,4.4]:[14.6,5.6];if(i.use("walls","#ffffff").box(a*13,0,16,17,r,7,{top:o,fit:.47}),s)i.use("stone",Mn).box(a*13,r,16,14.4,.9,5.6,{under:!0}),i.use("plain",wn).add(te(.2,.3,27,7),a*8,0,11.4),i.use("cloth",a>0?"#b5342f":"#2f6f96").box(a*8+1.4,20,11.4,2.6,6,.06,{low:1});else for(let c=0;c<9;c++)i.use("stone",Mn).box(a*13-6+c%5*2.8,r+Math.floor(c/5)*1.3,16,2.4,1.25,4.4)}if(i.use("stone",Mn).box(0,s?11:7,16,10,2.2,6,{under:!0}),s){for(let a=0;a<80;a++)t.person(n(e.between(-26,26),0,e.between(-16,4)),n(0,0,16),{pose:e()<.6?"cheer":"stand"});return}i.use("mud","#b08d63").quad([-31,0,-8],[-23,0,-8],[-17,r,13],[-22,r,13],[[0,0],[1,0],[1,3],[0,3]]),i.box(-19.6,0,16,5,r,6);for(let a=0;a<40;a++){let o=e();t.person(n(-27+o*7.6+e.between(-1.6,1.6),o*r,-8+o*21),n(-20,r,13),{pose:"pull",still:!0,woman:!1})}for(let a of[-1,1])for(let o=0;o<12;o++)t.person(n(a*13-6+o,r,13.6+e()*1.2),n(a*13,r,16),{pose:o%3?"work":"carry",still:!0,woman:!1});for(let a=0;a<10;a++)i.use("stone",Mn).at(8+a%5*5,0,a>4?0:-7,e()*.3,()=>i.box(0,0,0,3.2,1.7,2.2)),t.person(n(8+a%5*5,0,a>4?-1.8:-8.8),n(8+a%5*5,0,4),{pose:"work",woman:!1})},woodcutters(i,e,t,n,s){for(let[r,a]of[[-27,-4],[-27,10],[-27,24],[21,-4],[21,10],[21,24]])yc(i,e,r,a,5,7);i.use("mud",s?"#8b7a45":"#b98d5c").box(0,0,11,24,.12,36);for(let r=0;r<15;r++){let a=-9+r%3*9,o=-3+Math.floor(r/3)*7;if(s){if(f1(i,e,a+e.between(-1,1),o+e.between(-1,1),e.between(4.4,6.4)),r%2)for(let c of[-1,1])t.person(n(a+2.4,.12,o+c*1.3),n(a+2.4,0,o),{pose:"sit"})}else i.use("plain","#7a5230").add(te(.8,.9,.8,9),a,.1,o),t.person(n(a+1.9,.12,o),n(a,0,o),{pose:"work",woman:!1})}for(let r=0;r<26;r++){let a=r%2?1:-1;t.person(n(a*e.between(13,17),0,e.between(-10,32)),n(a*24,0,e.between(-4,28)),{pose:r%3?"carry":"stand",woman:!1})}},soldiers(i,e,t,n,s){i.use("mud","#d0b083").box(0,0,11,64,.12,46);let r=s?"#a8342a":"#efe4cb";for(let a=0;a<4;a++){let o=-24+a*16;for(let c=0;c<48;c++){let h=o-5+c%6*2,l=2+Math.floor(c/6)*2.4;t.person(n(h,.12,l),n(h,.12,-40),{pose:"guard",woman:!1,size:1,cloth:a%2?"#efe4cb":r})}i.use("plain",wn).add(te(.06,.08,6.4,6),o,0,-1).use("cloth",bc.soldiers[a%3]).box(o+.8,4.4,-1,1.5,1.8,.05,{low:1}),s&&i.use("gold","#ffffff").add(be(10,7),o,6.7,-1,{s:.42})}for(let a=0;a<12;a++)t.person(n(-22+a*4,.12,30+a%2*2.4),n(-20+a*4,.12,30),{pose:a%2?"guard":"work",woman:!1});for(let a=0;a<24;a++)t.person(n(-32+a*.5,.12,-8),n(32,.12,-8),{pose:"march",speed:1.5,phase:.1,loop:1,woman:!1,cloth:r});if(s)for(let a=0;a<70;a++)t.person(n(e.between(-30,30),0,e.between(-17,-11)),n(0,0,10),{pose:a%3?"cheer":"stand"})},merchants(i,e,t,n,s){let r=["#b5342f","#e0a83a","#2f6f96","#efe4cb"];for(let a=0;a<8;a++){let o=-26+a%4*17,c=4+Math.floor(a/4)*20;ru(i,r[a%4],o,c,9,7,3.4);for(let h=0;h<18;h++)i.use("plain",e.pick([fr,"#b87a4c","#5b7f8c","#c98f3a"])).add(h%3?dr():Ro(),o-3.6+h%6*1.4,0,c-2+Math.floor(h/6)*1.5);for(let h=0;h<7;h++)t.person(n(o+e.between(-4,4),0,c-5-e()*1.6),n(o,0,c),{pose:h%3?"stand":"carry",still:!0})}for(let a=0;a<(s?22:10);a++)t.beast("donkey",n(-3+a%2*3,0,40),n(-3+a%2*3,0,-78),{load:!0,speed:1.1,loop:1,phase:a/(s?22:10)});if(s){for(let a=0;a<15;a++)i.use("plain",e.pick(["#9b5f3a","#8b5e36"])).add(te(.5,.55,16,8),24,.6+Math.floor(a/5)*1,-9+a%5*1.15,{rz:Math.PI/2});i.use("plain","#f1e8d2");for(let a=0;a<14;a++)i.add(new In(1.5,.15,6,12,2),-30+a*.7,.3,-9);i.use("gold","#ffffff");for(let a=0;a<30;a++)i.add(te(.5,.5,.18,12),-14+a%6*1.1,.1+Math.floor(a/12)*.2,-10+Math.floor(a%12/6)*1.2);for(let a=0;a<50;a++)t.person(n(e.between(-28,28),0,e.between(-18,-13)),n(0,0,-6),{pose:a%3?"stand":"cheer"})}},keepers(i,e,t,n,s){for(let r of[-20,20]){ru(i,Co,r,12,20,22,4.6),i.use("cloth",Co).box(r,0,23,20,4.4,.1,{low:1});for(let a=0;a<8;a++){let o=[r-6+a%4*4,5+Math.floor(a/4)*9];i.use("stone",Mn).box(o[0],0,o[1],1.8,.9,4),i.use("cloth","#f6efdf").add(be(10,6),o[0],1.15,o[1],{s:[.44,.36,1.75]});for(let c of[-1,1])t.person(n(o[0]+c*1.6,0,o[1]),n(o[0],0,o[1]),{pose:"work",priest:!0,woman:!1})}}for(let r=0;r<13;r++)au(i,-9+r*1.5,0,34,0,["#c9a24a","#efe4cb","#2f6f96","#b5523a"][r%4],!0);i.use("plain","#f4efe2");for(let r=0;r<40;r++)i.add(be(7,5),e.between(-5,5),.1,e.between(22,30),{s:[e.between(.8,2),e.between(.4,1.1),e.between(.8,2)]});if(s){i.use("stone",Mn).box(0,0,9,7,1.6,11),i.use("gold","#ffffff").box(0,1.6,9,2.6,1.7,6).add(be(12,8),0,3.4,7,{s:[1.1,.6,1.1]});for(let r of[-1,1])for(let a of[4.6,13.4])i.add(te(.18,.22,7,8),r*2.9,1.6,a);i.box(0,8.6,9,7.4,.5,10.4,{under:!0});for(let r=0;r<40;r++){let a=r%2?1:-1;t.person(n(a*(4.6+e()*2.4),0,2+e()*14),n(0,0,9),{pose:r%4?"stand":"cheer",priest:r%3===0})}for(let r of[-1,1])t.smoke(...n(r*4.4,1,3),{size:.55,count:12,dark:.05,up:.9})}},physicians(i,e,t,n,s){i.use("paving","#e9dcc0").box(0,0,14,60,.3,40);for(let r=0;r<10;r++){let a=-25+r%5*12.5,o=r>4?28:2;i.use("mud","#7a5a3a").box(a,.3,o,9.4,.5,7);for(let c=0;c<46;c++)i.use("plain",e.pick(r%2?Ei:[...Ei,"#8d7bb0","#d9b04a","#c9574a"])).add(be(5,4),a+e.between(-4.2,4.2),1,o+e.between(-3,3),{s:e.between(.35,.8)});for(let c=0;c<3;c++)t.person(n(a-3+c*3,.3,o-4.4),n(a,.3,o),{pose:"work"})}i.use("mud","#2f6f96").box(0,.3,15,12,.16,9).use("stone",Mn);for(let r of[-1,1])i.box(r*6.4,.3,15,.8,.6,10).box(0,.3,15+r*4.9,12,.6,.8);for(let r=0;r<40;r++){let a=-27+r%10*6;Math.abs(a)<9||t.person(n(a+e(),.35,12+Math.floor(r/10)*2.4),n(a,.35,0),{pose:r%4===1?"stand":"sit",size:e()<.3?.64:void 0})}if(s){i.use("granite","#4c4a4e");for(let r of[-21,-14,14,21])i.add(Vn("lioness",6.4),r,.3,21.5,{ry:Math.PI});for(let r=0;r<40;r++)t.person(n(e.between(-24,24),.35,e.between(-15,-5)),n(0,0,20),{pose:r%3?"stand":"cheer"})}},canalmen(i,e,t,n,s){i.use("mud","#a77c52");for(let r of[-1,1])i.box(r*7.5,0,12,3,1.8,46);i.use("mud",s?"#2f7480":"#8a6a44").box(0,0,12,12,s?1.3:.1,46),i.use("stone",Mn);for(let r of[-1,1])i.box(r*7,0,10,3.4,5.2,3);i.use("plain",wn).box(0,s?3.4:.1,10,11,3.6,.5,{under:!0}).box(0,5.2,10,18,.5,.7,{under:!0});for(let r=0;r<10;r++){let a=r%2?1:-1,o=-6+Math.floor(r/2)*9;cu(i,a*11.5,o,a>0?Math.PI:0),t.person(n(a*8.6,1.8,o+1),n(0,0,o),{pose:"pull",still:!0,woman:!1}),i.use("plain",Ei[r%4]);for(let c=0;c<40;c++)i.add(be(5,4),a*e.between(18,31),.3,o+e.between(-3.4,3.4),{s:[e.between(.4,.8),e.between(.3,.6),e.between(.4,.8)]})}if(s)for(let r=0;r<60;r++){let a=r%2?1:-1;t.person(n(a*e.between(6.6,8.4),1.8,e.between(-10,34)),n(0,1,e.between(-10,34)),{pose:r%3?"cheer":"stand"})}else for(let r=0;r<44;r++)t.person(n(e.between(-5,5),.1,e.between(-9,34)),n(e.between(-5,5),.1,e.between(-9,34)),{pose:r%3?"work":"carry",woman:!1})},papyrusmakers(i,e,t,n,s){for(let r of[-1,1]){i.use("mud","#3b6a62").box(r*22,0,13,18,.25,40);for(let a=0;a<170;a++){let o=r*22+e.between(-8.4,8.4),c=13+e.between(-19,19),h=e.between(2.4,4.6);i.use("plain",e.pick(Ei)).add(te(.05,.08,h,4),o,.2,c).add(be(6,4),o,h+.2,c,{s:[.55,.4,.55]})}for(let a=0;a<16;a++)t.person(n(r*(12.4+e()*1.4),0,-5+a*2.4),n(r*22,0,-5+a*2.4),{pose:a%3?"work":"carry",still:!0})}if(s){i.use("plain","#8b6a48").box(0,0,13,4.6,1,44).use("cloth","#f1e6c2").box(0,1,13,4,.05,43,{low:1});for(let r of[-8.6,34.6])i.add(te(.6,.6,4.4,12),2.2,1.6,r,{rz:Math.PI/2});i.use("plain","#2b2420");for(let r=0;r<90;r++)i.box(e.between(-1.7,1.7),1.06,-6+r*.44,e.between(.4,.9),.02,.1);for(let r=0;r<60;r++)t.person(n((r%2?1:-1)*e.between(3.2,6),0,-8+r/60*42),n(0,0,-8+r/60*42),{pose:r%3?"stand":"cheer"});return}for(let r=0;r<24;r++){let a=-5+r%3*5,o=-6+Math.floor(r/3)*5;i.use("plain",wn).box(a,.2,o,4.2,.08,.08).use("cloth",e.pick(["#f1e6c2","#e8d9ab","#dfe0a6"])).at(a,.2,o,0,()=>i.box(0,0,0,3.8,2.6,.05,{low:1}),-.7),t.person(n(a+1,0,o-1.6),n(a,0,o),{pose:"work"})}},miners(i,e,t,n,s){for(let[r,a]of[[-24,4],[-22,26],[23,28]])ou(i,e,["#8a6f5a","#a08468","#b98d52","#6b5a4c","#c9b08c"],r,a,7.5,130);for(let r=0;r<24;r++){let a=-8+r%6*3.4,o=4+Math.floor(r/6)*6;i.use("granite","#9c8b7a").at(a,.3,o,.1,()=>i.box(0,0,0,1.9,.4,1),0,.12),t.person(n(a+1.5,0,o),n(a,0,o),{pose:"work",woman:r%3===0})}i.use("mud","#cfae80").box(22,0,6,12,.9,14).use("mud","#4d7d84").box(22,.9,6,10.6,.05,12.6);for(let r=0;r<14;r++)t.person(n(22+(r%2?7:-7),0,r*.9),n(22,0,r*.9),{pose:"work"});for(let r=0;r<30;r++)t.person(n(e.between(-20,-14),0,e.between(-12,32)),n(e.between(-6,10),0,e.between(-2,26)),{pose:"carry",woman:!1});if(s){i.use("stone",Mn).box(0,0,-7,13,1.4,6).use("gold","#ffffff");for(let r=0;r<70;r++){let a=Math.floor(r/14);i.box(-5+r%7*1.65,1.4+a*.55,-8.2+Math.floor(r%14/7)*2,1.5,.5,.9)}for(let r=0;r<60;r++)t.person(n(e.between(-20,20),0,e.between(-19,-12)),n(0,1,-7),{pose:r%3?"stand":"cheer"})}}};var d1="#dcc199",Ji="#f2e7d0",rn="#6d4a2c",wc="#a8623c",fu={south:{x:-150,z:214,turn:0,name:"The southern quarter"},north:{x:-150,z:-118,turn:Math.PI,name:"The northern quarter"}},$i=(i,e,t,n)=>{let s=fu[i],r=s.turn?-1:1;return[s.x+r*e,t,s.z+r*n]},Po={...bc,artists:["#5b7f8c","#e9dfc4","#8b9a8c"],smiths:["#c56a2a","#a8462a","#d89a3c"],weavers:["#b5342f","#e0a83a","#2f7f8c"],boatmen:["#d9c79c","#c2a56c","#efe4c8"],winemakers:["#74283c","#8f3a4a","#a8784a"],scribes:["#f3ecd8","#7f9a56","#dccf9e"]},Zi=["#b5342f","#2f6f96","#e0a83a","#4f8a55","#efe4cb","#7b3f5c"],du=()=>nt([[.12,0],[.32,.35],[.28,.75],[.12,1],[.17,1.1]],8);function p1(i,e,t){let n=new Ke,s=wt(e*31+i.length*7),r=[d1,Ji,"#e6d2ad"][e],a=Po[i],o=(l,u,f,m,g)=>{n.use("mud","#b08d63").box(l,u,f,m,.1,g,{low:1}),n.use("mud",r);for(let x of[-1,1])n.box(l,u,f+x*(g/2-.15),m,.8,.3,{low:1}).box(l+x*(m/2-.15),u,f,.3,.8,g,{low:1})};n.use("mud",r).box(0,0,-6.5,17.8,4.4,9,{noTop:!0}),o(0,4.4,-6.5,17.8,9);let c=e===1?4.6:-4.4;n.use("mud",r).box(c,4.5,-7.4,8,3,6.6,{noTop:!0,low:.85}),o(c,7.5,-7.4,8,6.6),n.use("plain","#2a1c12").box(-3,0,-1.97,1.6,2.5,.06).box(4.4,0,-1.97,1.6,2.5,.06);for(let l of[-6.6,.8,7.4])n.box(l,2.9,-1.97,.7,.6,.06);for(let l of[-2,2])n.box(c+l,6,-4.07,.7,.8,.06);n.use("mud","#cfae80");for(let l of[-1,1])n.box(l*8.7,0,4.4,.45,2.2,13).box(l*6.6,0,10.8,4.4,1.7,.45);if(!t){n.use("mud","#d9bc8c");for(let l=0;l<9;l++)n.add(be(9,6),s.between(-7.5,7.5),-.1,s.between(-1,9),{s:[s.between(1.6,3.4),s.between(.4,1.3),s.between(1.4,3)]});return n.use("plain","#8b6a48").at(-3,1,-1.8,0,()=>n.box(0,0,0,2.4,.25,.1),0,.3),n.use("plain",rn).add(te(.08,.1,3,5),6,0,3,{rz:.5}),n}n.use("plain",rn);for(let l of[-7.6,-2.6,2.6,7.6])n.add(te(.09,.12,3.2,6),l,0,3.6);n.use("cloth",a[e]).at(0,3.75,.9,0,()=>n.box(0,0,0,16.4,.07,6.2,{low:1,under:!0}),.12);let h=(l,u,f,m,g,x)=>{for(let p=0;p<l;p++)x(s.between(u,f),s.between(m,g),p)};if(Mc[i])Mc[i](n,s,e,h);else if(i==="artists")if(e===0)n.use("granite","#d2ab84").add(Vn("seated",4.4),-4.6,.7,5.2).add(Vn("kneeling",2.6),1.4,.6,6.4).use("granite","#a9886a").box(-4.6,0,5.2,2.8,.7,3.4).box(1.4,0,6.4,1.6,.6,2).use("stone","#eadabb").box(5.6,0,5.6,2,3.2,2);else if(e===1){n.use("walls","#ffffff");for(let[l,u,f]of[[-5.2,4.6,.3],[0,5.4,0],[5.2,4.6,-.3]])n.at(l,.5,u,f,()=>n.box(0,0,0,4.2,3.4,.35,{fit:.47}),-.12);Zi.forEach((l,u)=>n.use("plain",wc).add(nt([[.2,0],[.4,.35],[.36,.5]],10),-5+u*1.9,0,8.2).use("plain",l).add(te(.35,.35,.05,10),-5+u*1.9,.47,8.2))}else n.use("granite","#c99c74").add(Vn("sphinx",2.5),-3.2,.7,6).use("granite","#a9886a").box(-3.2,0,6,2.4,.7,6),n.use("obelisk","#e0b48c").box(4.6,.4,5,1.2,1.2,8),n.use("plain",rn).box(4.6,0,3,2,.4,.4).box(4.6,0,7,2,.4,.4);else if(i==="smiths")if(e===0)for(let l of[-5,0,5])n.use("mud","#8d6748").add(nt([[1.2,0],[1.1,.9],[.7,1.5],[.6,1.5]],12),l,0,5.4).use("gold","#ff9a3a").add(be(8,6),l,1.35,5.4,{s:[.55,.25,.55]});else if(e===1){for(let l=0;l<24;l++)n.use("plain",s.pick(["#b5602f","#a4552b","#c9743c"])).box(-5.6+l%4*1.1,Math.floor(l/12)*.35,4+Math.floor(l%12/4)*.8,.95,.3,.6);h(9,2.5,7,3.6,7.6,(l,u)=>n.use("plain","#2b2420").add(be(7,5),l,.2,u,{s:[.9,.6,.8]}))}else{n.use("plain","#8a5f3a").box(-3.6,0,6,7,.8,1.6).box(4.4,0,6,4.4,.8,1.6).use("gold","#ffffff");for(let l=0;l<9;l++)n.add(l%2?be(10,7):nt([[.12,0],[.3,.16],[.24,.5],[.34,.7]],12),-6.6+l*1.4,l%2?1.05:.8,6,{s:l%2?[.32,.28,.32]:1});n.use("plain","#b5602f");for(let l=0;l<8;l++)n.add(te(.03,.03,2.8,4),7.4,0,3+l*.3,{rz:.12}).add(be(5,4),7.06,2.9,3+l*.3,{s:[.1,.35,.05]})}else if(i==="weavers")if(e===0)for(let l=0;l<8;l++){let u=-5.7+l%4*3.8,f=4+Math.floor(l/4)*3.4;n.use("mud","#b08258").add(nt([[1.15,0],[1.3,.9],[1.05,.95],[1.02,.6]],14),u,0,f).use("plain",Zi[l%6]).add(te(1.05,1.05,.06,14),u,.74,f)}else if(e===1)for(let l of[-5.4,0,5.4]){n.use("plain",rn);for(let u of[-1.7,1.7])n.add(te(.08,.08,2.8,5),l+u,0,5.6);n.box(l,2.7,5.6,3.7,.14,.14,{under:!0}).box(l,.4,5.6,3.7,.14,.14,{under:!0}).use("cloth",Zi[(l+6)%4|0]).box(l,.5,5.6,2.9,1.2,.05,{low:1}).use("cloth","#f3ecdc").box(l,1.7,5.6,2.9,1,.04,{low:1})}else for(let l of[4.6,6.6,8.6]){n.use("plain",rn).add(te(.04,.04,15,4),7.5,3,l,{rz:Math.PI/2});for(let u of[-7.5,0,7.5])n.add(te(.07,.08,3,5),u,0,l);for(let u=0;u<6;u++)n.use("cloth",Zi[(u*2+l*5|0)%6]).box(-6.2+u*2.5,.7,l,2.1,2.3,.05,{low:.9})}else if(i==="boatmen")if(e===0)for(let l=0;l<22;l++)n.use("plain",s.pick(["#a87b4a","#8b5e36","#b98a55","#9b5f3a"])).box(-3.6+l%6*.95-.1*Math.floor(l/6),Math.floor(l/6)*.42,6,.85,.4,7.6);else if(e===1){n.use("cloth","#a87b4a").at(0,.7,6,0,()=>Os(n,14,3.4,1.2,"#a87b4a")),n.use("plain",rn);for(let l of[-4,0,4])n.box(l,0,6,.4,.7,2.6)}else{for(let l=0;l<7;l++)n.use("plain","#c9ab74").add(new In(.85,.3,6,14),-6+l%4*2.2,.3+(l>3?.5:0),4.4+(l>3?.4:0),{rx:Math.PI/2});n.use("cloth","#efe4c8").box(4,.1,6.4,6,.15,5).use("plain",rn);for(let l=0;l<8;l++)n.add(te(.06,.06,6.5,5),-7+l*.35,.2,8.6+l%3*.3,{rz:-Math.PI/2+.03})}else if(i==="winemakers")if(e===1){n.use("mud",Ji).box(0,0,5.8,9,1,5.4).use("plain","#6a1f34").box(0,1,5.8,8,.05,4.4).use("plain",rn);for(let l of[-4.2,4.2])for(let u of[3.4,8.2])n.add(te(.08,.1,3.3,5),l,0,u);n.box(0,3.2,5.8,9,.14,.14,{under:!0})}else h(e?46:60,0,0,0,0,(l,u,f)=>n.use("plain",s.pick([wc,"#b87a4c","#c98a5a"])).add(du(),-7+f%12*1.25,0,3.6+Math.floor(f/12)*1.05,{s:s.between(.95,1.15)})),e&&h(8,-6,6,8.6,9.6,(l,u,f)=>n.use("plain","#b98d52").add(nt([[.4,0],[.62,.5]],10),-6+f*1.7,0,9.2).use("plain","#4a2140").add(be(8,5),-6+f*1.7,.5,9.2,{s:[.56,.35,.56]}));else if(e===0)for(let l of[4.4,6.8,9]){n.use("plain",rn).box(0,.5,l,14.6,.08,.08,{under:!0});for(let u=0;u<7;u++)n.use("cloth",s.pick(["#f1e6c2","#e8d9ab","#f6eed4"])).at(-6.2+u*2.05,.2,l,0,()=>n.box(0,0,0,1.7,1.5,.05,{low:1}),-.5)}else if(e===1){n.use("plain","#8b6a48").box(-4.4,0,3.4,7,2.6,.7).box(4.6,0,3.4,6,2.6,.7).use("cloth","#f1e6c2");for(let l=0;l<66;l++)n.add(te(.13,.13,.8,6),-7.4+l%22*.7,.5+Math.floor(l/22)*.8,3.3,{rx:Math.PI/2});n.use("plain","#cdb27c");for(let l=0;l<8;l++)n.box(-6+l%4*4,0,6+Math.floor(l/4)*2.4,1.5,.05,1.3)}else n.use("plain","#6d8a3a"),h(70,-7,0,4,9,(l,u)=>n.at(l,.1,u,s()*.5,()=>n.box(0,0,0,.16,.16,3),.04)),n.use("mud",Ji).box(4.4,0,6,5,.8,4).use("cloth","#e8d9ab").box(4.4,.8,6,4.4,.05,3.4);return n}var m1=[[[-5,7.4],[.4,8],[5,7.6],[-1.6,3.6]],[[-4.6,7.6],[.6,8],[5.2,7.4],[2.4,3]],[[-5.6,3],[0,3.4],[6,9.6],[2,8.6]]],g1={...lu,artists(i,e,t,n,s){if(i.use("granite","#a9886a").box(0,0,12,11,2.4,15).use("granite",s?"#efc292":"#d8b48e").add(Vn("seated",17),0,2.4,12,{ry:Math.PI}),s){i.use("gold","#ffffff").box(0,1.2,4.4,10,.5,.3).use("cloth","#2f6f96");for(let r of[-1,1])i.use("plain",rn).add(te(.14,.18,15,6),r*10,0,18).use("cloth",r>0?"#b5342f":"#2f6f96").box(r*10+1.2,9,18,2.2,5.6,.06,{low:1});for(let r=0;r<90;r++)t.person(n(e.between(-24,24),0,e.between(-16,-3)),n(0,0,12),{pose:e()<.6?"cheer":"stand"});return}i.use("plain","#8b6a48");for(let r of[-1,1])for(let a of[3,9,15,21])for(let o of[6.8,9.2])i.add(te(.11,.14,19,5),r*o,0,a);for(let r=1;r<5;r++)for(let a of[-1,1]){i.use("plain","#a5814f").box(a*8,r*4,12,2.6,.16,20,{under:!0});for(let o=0;o<4;o++)t.person(n(a*8,r*4+.16,4+o*5+e()),n(0,r*4,4+o*5),{pose:"work",woman:!1})}for(let r=0;r<6;r++)i.use("stone","#eadabb").at(-28+r%3*5.5,0,4+Math.floor(r/3)*9,e()*.6,()=>i.box(0,0,0,3.4,e.between(1.6,3),2.4));i.use("obelisk","#e0b48c").box(26,.7,12,2,2,24).use("plain",rn);for(let r of[3,12,21])i.box(26,0,r,3.6,.7,.6);for(let r=0;r<16;r++){let a=r%2?1:-1;t.person(n(26+a*2,0,1+r*1.4),n(26,0,1+r*1.4),{pose:"work",woman:!1})}for(let r=0;r<14;r++)t.person(n(-28+r%3*5.5+e.between(-2.6,2.6),0,6.4+Math.floor(r%6/3)*9),n(-28+r%3*5.5,0,4+Math.floor(r%6/3)*9),{pose:"work",woman:!1})},smiths(i,e,t,n,s){for(let r=0;r<10;r++){let a=-28+r*6.2,o=30;i.use("mud","#8d6748").add(nt([[1.7,0],[1.6,1.6],[1,2.8],[.85,2.8]],14),a,0,o).use("gold","#ff8a2a").add(be(8,6),a,2.7,o,{s:[.8,.3,.8]}),t.smoke(...n(a,2.9,o),{fire:1,size:.8,count:9}),r%2&&t.smoke(...n(a,4.6,o),{size:1.4,count:14,dark:.8,up:1.5}),t.lamp(...n(a,3,o),7);for(let c of[-1,1])t.person(n(a+c*2.3,0,o-1.4),n(a,0,o),{pose:"work",woman:!1})}if(s){i.use("stone","#eadabb");for(let r of[-1,1])i.box(r*7.4,0,6,2.6,14,3);i.box(0,14,6,17.6,2.2,3.2,{under:!0}).use("gold","#ffffff");for(let r of[-1,1]){i.box(r*3,.2,6,5.7,13.6,.5);for(let a=0;a<4;a++)i.box(r*3,1.4+a*3.2,5.68,4.6,.3,.2).box(r*3,1.4+a*3.2,6.32,4.6,.3,.2)}for(let r=0;r<80;r++)t.person(n(e.between(-24,24),0,e.between(-17,-2)),n(0,0,6),{pose:e()<.6?"cheer":"stand"})}else{for(let r of[-1,1]){i.use("mud","#a77c52").box(r*7,0,6,9,1,16).use("gold","#ff9a3a").box(r*7,1,6,7.4,.06,14),t.lamp(...n(r*7,2,6),12);for(let a=0;a<14;a++)t.person(n(r*7+(a%2?5.6:-5.6),0,-1.5+Math.floor(a/2)*2.4),n(r*7,0,-1.5+Math.floor(a/2)*2.4),{pose:"work",woman:!1})}for(let r=0;r<14;r++)t.person(n(-26+r*4,0,27),n(r%2?7:-7,0,14),{pose:"carry",woman:!1})}for(let r=0;r<40;r++)i.use("plain","#2b2420").add(be(7,5),e.between(-33,-20),.3,e.between(-8,12),{s:[e.between(.8,2),e.between(.6,1.5),e.between(.8,2)]})},weavers(i,e,t,n,s){for(let r=0;r<6;r++){let a=-10+r*7;i.use("plain",rn);for(let o=0;o<6;o++)i.add(te(.12,.16,7.4,6),-31+o*12.4,0,a);i.add(te(.06,.06,62,4),31,7.2,a,{rz:Math.PI/2});for(let o=0;o<15;o++){if(e()<.08)continue;let c=e.between(5,6.6);i.use("cloth",s?Zi[(o+r*2)%6]:(o+r)%4?e.pick(["#f6efdf","#eee3ca","#fbf6ea"]):Zi[(o+r)%3]).box(-29+o*4.14,7.1-c,a,3.5,c,.06,{low:.86})}for(let o=0;o<9;o++)t.person(n(e.between(-30,30),0,a+1.6),n(e.between(-30,30),0,a),{pose:e.pick(["work","carry","stand"]),woman:e()<.75})}for(let r=0;r<14;r++){let a=-29+r%7*9.6,o=31+Math.floor(r/7)*5;i.use("mud","#b08258").add(nt([[1.8,0],[2,1.1],[1.7,1.15],[1.66,.7]],16),a,0,o).use("plain",Zi[r%6]).add(te(1.7,1.7,.06,16),a,.95,o),t.person(n(a+2.6,0,o),n(a,0,o),{pose:"work"})}},boatmen(i,e,t,n,s){if(i.use("cloth","#9b6238").at(0,2.2,10,0,()=>Os(i,60,13,4.4,"#a56a3c",1.1)),i.use("plain","#c08a54"),s)i.box(0,6.6,10,40,.2,9);else for(let r=0;r<13;r++)i.box(-24+r*4,6,10,.45,.4,9.6-Math.abs(r-6)*.5,{under:!0});i.use("plain",rn);for(let r=0;r<9;r++){i.box(-22+r*5.5,0,10,.7,2.4,6);for(let a of[-1,1])i.at(-22+r*5.5,0,10+a*7.2,0,()=>i.add(te(.14,.18,6.4,5),0,0,0,{rx:-a*.3}))}s&&(i.use("plain","#7b5432").add(te(.3,.5,27,9),4,6,10),i.use("cloth","#b5342f").at(4.8,12,10,0,()=>{let a=(o,c)=>[3*Math.sin(c*Math.PI)*Math.cos((o-.5)*2.4),c*17,(o-.5)*22];for(let o=0;o<8;o++)for(let c=0;c<8;c++)i.quad(a(o/8,c/8),a((o+1)/8,c/8),a((o+1)/8,(c+1)/8),a(o/8,(c+1)/8),[[0,0],[1,0],[1,1],[0,1]])}),i.use("mud",Ji).box(-10,6.8,10,11,4,6.4).use("cloth","#c9ab74").box(-10,10.8,10,12,.2,7.2,{under:!0}));for(let r=0;r<52;r++){let a=r%2?1:-1,o=-25+Math.floor(r/2)*2;t.person(n(o,0,10+a*e.between(8.4,10)),n(o,0,10),{pose:s&&r%3?"cheer":"work",woman:!1})}for(let r=0;r<16;r++)t.person(n(-20+r*2.6,s?6.8:5.4,10+e.between(-2.6,2.6)),n(-20+r*2.6,0,10+e.between(-1,1)),{pose:"work",woman:!1});for(let r=0;r<60;r++)i.use("plain",e.pick(["#a4552f","#8b5e36","#b06a3c","#96502e"])).box(-30+r%10*1.3,Math.floor(r/10)*.62,32,1.15,.6,14);for(let r=0;r<12;r++)t.person(n(-16+e()*6,0,27+e()*8),n(-6+e()*14,0,18),{pose:"carry",woman:!1})},winemakers(i,e,t,n,s){for(let r=0;r<8;r++){let a=-8+r*5;i.use("plain",rn);for(let o=0;o<9;o++)for(let c of[-1,1])i.add(te(.07,.1,2.7,4),-33+o*4.8,0,a+c*1.2);i.use("plain","#5b7a30");for(let o=0;o<40;o++)i.dye(e.pick(["#5b7a30","#4a6a28","#6f8c3a"])).add(be(6,5),-33+o+e.between(-.4,.4),2.75+e()*.3,a+e.between(-1.1,1.1),{s:[.95,.42,.8]});i.use("plain","#43203c");for(let o=0;o<34;o++)i.add(be(6,5),-32.6+o*1.15,2.2,a+e.between(-1,1),{s:[.2,.36,.2]});for(let o=0;o<6;o++)t.person(n(e.between(-32,5),0,a+2.5),n(e.between(-32,5),0,a),{pose:o%2?"carry":"work"})}i.use("mud",Ji).box(22,0,8,19,1.5,11).use("plain","#6a1f34").box(22,1.5,8,17.6,.05,9.6).use("plain",rn);for(let r of[13,22,31])for(let a of[2.2,13.8])i.add(te(.16,.2,5.2,6),r,0,a);i.box(22,5,8,19,.22,.22,{under:!0}),i.use("cloth",Po.winemakers[0]).box(22,5.3,8,20,.08,13,{low:1,under:!0});for(let r=0;r<22;r++)t.person(n(14.6+r%11*1.5,1.5,6+Math.floor(r/11)*4),n(15+r%11*1.5,1.5,8),{pose:"cheer",woman:!1});for(let r=0;r<(s?260:70);r++)i.use("plain",e.pick([wc,"#b87a4c","#c98a5a"])).add(du(),12+r%20*1.05,0,18+Math.floor(r/20)*1.1,{s:1.15});if(s)for(let r=0;r<8;r++)t.beast("donkey",n(4,0,36-r*4),n(1,0,-78),{load:!0,speed:1.1,loop:1,phase:r/8})},scribes(i,e,t,n,s){i.use("paving","#e9dcc0").box(0,0,10,62,.35,42),i.use("stone","#f0e2c4");for(let r=0;r<11;r++)for(let a of[-1,1]){let o=-28+r*5.6;i.use("column","#ffffff").add(te(.62,.75,7,12),o,.35,10+a*19).use("stone","#f0e2c4").box(o,7.35,10+a*19,1.9,.6,1.9)}for(let r of[-1,1])i.box(0,7.95,10+r*19,60,1.3,2.4,{under:!0});i.use("mud","#2f6f96").box(-22,0,10,9,.4,16),i.use("plain","#6d8a3a");for(let r=0;r<70;r++){let a=-22+e.between(-4,4),o=10+e.between(-7.4,7.4),c=e.between(1.6,3);i.add(te(.03,.05,c,4),a,.4,o).add(be(6,4),a,c+.4,o,{s:[.35,.25,.35]})}for(let r=0;r<90;r++)t.person(n(-10+r%10*2.7,.35,-4+Math.floor(r/10)*3),n(3,.35,-40),{pose:"sit",woman:!1,size:e()<.6?.66:void 0,cloth:"#f8f2e4"});for(let r=0;r<7;r++)t.person(n(-8+r*4,.35,-8),n(-8+r*4,0,10),{pose:"stand",woman:!1,robe:!0});if(s){i.use("walls","#ffffff").box(3,.35,24,26,13,2,{fit:.47}).use("stone","#f0e2c4").box(3,13.35,24,28,1.2,3,{under:!0});for(let r=0;r<40;r++)t.person(n(e.between(-10,16),.35,e.between(23,27)-9),n(3,0,24),{pose:"stand"})}}},hu=[...[-70,-50,-30].flatMap(i=>[-1,1].map(e=>[e*19,i,-e*Math.PI/2])),...[-9,10.5,30].flatMap(i=>[-1,1].map(e=>[e*50,i,-e*Math.PI/2])),...[-62,-42,-22,22,42,62].map(i=>[i,55,Math.PI])],uu=[...[-76,-66,-56,-46,-36].flatMap(i=>[-1,1].flatMap(e=>[37,47,60.5,70.5].map((t,n)=>[e*t,i,(n%2?1:-1)*e*Math.PI/2]))),...[-20,-10,0,10,20,30,40].flatMap(i=>[-1,1].map(e=>[e*72,i,e*Math.PI/2])),...Array.from({length:16},(i,e)=>-75+e*10).filter(i=>Math.abs(i)>12).flatMap(i=>[[i,72,Math.PI],[i,82,0]])],x1=[[0,-80,0,-18,5],[0,44,0,84,5],[-78,-22.5,78,-22.5,2],[-54,-80,-54,-24,1.6],[54,-80,54,-24,1.6],[-78,45,78,45,2],[-32,-80,-32,-24,.6],[32,-80,32,-24,.6],[-64,-20,-64,44,1.6],[64,-20,64,44,1.6],[-32,-14,32,-14,3]];function _1(i,e,t){i.use("mud",Ji);for(let n of[-1,1])i.box(n*9.4,0,-83,5,8.4,3.4,{top:[4.2,2.6]});i.use("walls","#ffffff");for(let n of[-1,1])i.box(n*9.4,1,-84.75,3.6,6,.2,{fit:.47});if(i.use("mud",Ji).box(0,6.4,-83,15,1.5,2.2,{under:!0}),t)for(let n of[-1,1])Po[e].forEach((s,r)=>{let a=n*(13.6+r*3.4);i.use("plain",rn).add(te(.08,.12,11-r,6),a,0,-84.5).use("cloth",s).box(a+.85,5.6-r,-84.5,1.5,4.8,.05,{low:.95})})}function Sc(i,{trade:e,level:t,done:n},s){let r=new ct,a=fu[i],o=wt(i==="south"?71:113),c=(b,T,P)=>$i(i,b,T,P);r.position.set(a.x,0,a.z),r.rotation.y=a.turn;let h=new Ke;if(t==="empty"){for(let[b,T,P]of[...hu,...uu])o()<.8&&h.use("mud",o.pick(["#cdab7c","#c2a075","#d6b78c"])).at(b,0,T,P,()=>{let y=o.between(6,14);h.box(0,0,0,y,o.between(.3,2.1),.6).box(y/2,0,o.between(2,4),.6,o.between(.3,1),o.between(4,8))});h.meshes(r);for(let b=0;b<60;b++){let T=o.between(-20,20),P=o.between(-40,10);s.person(c(T,0,P),c(T+o.between(-14,14),0,P+o.between(-14,14)),{size:.62,speed:o.between(1.8,3)})}for(let b=0;b<30;b++){let T=o.between(-70,70),P=o.between(-70,70);s.beast("goat",c(T,0,P),c(T+9,0,P+6),{speed:.4})}for(let b=0;b<40;b++){let T=o.between(-76,76);s.person(c(T,0,o.between(-78,78)),c(o.between(-76,76),0,o.between(-78,78)),{pose:b%3?"walk":"carry"})}return{group:r}}let l=t==="young",u=t==="fading",f=t==="struggling";if(n=n&&!u,_1(h,e,!u),l){h.use("mud","#cdab7c").box(0,0,12,40,.5,26);for(let b=0;b<120;b++)s.person(c(-19+b%15*2.6,.5,1+Math.floor(b/15)*3),c(0,.5,-40),{pose:"sit",size:.64,woman:o()<.3});for(let b=0;b<5;b++)s.person(c(-12+b*6,0,-4),c(-12+b*6,0,12),{pose:"stand",woman:!1,robe:!0})}else if(u){h.use("mud","#cdab7c").box(0,0,12,40,.5,26).use("mud","#d9bc8c");for(let b=0;b<16;b++)h.add(be(9,6),o.between(-30,30),-.2,o.between(-14,34),{s:[o.between(3,8),o.between(.6,2),o.between(3,7)]});for(let b=0;b<5;b++)s.person(c(-14+b*7,0,-8),c(0,0,-40),{pose:"sit"})}else g1[e](h,o,s,c,n);let m=[],g=[];hu.forEach(([b,T,P],y)=>{let M=[b,0,T,P];if(l&&y>5){h.use("mud","#c2a075").at(b,0,T,P,()=>h.box(0,0,-6.5,17.8,o.between(.6,2.4),.5).box(-8.7,0,2,.5,o.between(.5,1.8),17).box(8.7,0,2,.5,o.between(.5,1.8),17));for(let N=0;N<4;N++)s.person(c(b+o.between(-8,8),0,T+o.between(-8,8)),c(b+o.between(-8,8),0,T+o.between(-8,8)),{pose:N%2?"work":"carry",woman:!1});return}(u&&y%6||f&&y%3===1?g:m).push([M,y%3])});for(let[b,T]of[[m,!0],[g,!1]])for(let P=0;P<3;P++){let y=b.filter(M=>M[1]===P).map(M=>M[0]);y.length&&gt(p1(e,P,T),y,r)}for(let[[b,,T,P],y]of m){let M=Math.cos(P),N=Math.sin(P),F=(q,I)=>c(b+q*M+I*N,0,T-q*N+I*M);for(let[q,I]of m1[y])s.person(F(q,I),F(q*.6,I+(I>6?-2:2)),{pose:"work",woman:e==="weavers"?o()<.8:e==="winemakers"&&o()<.4});for(let q=0;q<3;q++)s.person(F(o.between(-7,7),12.4),F(o.between(-7,7),6),{pose:q?"stand":"carry"});if(s.person(F(-4+o()*8,-6).map((q,I)=>I===1?4.5:q),F(0,6),{pose:o.pick(["sit","work","stand"])}),s.lamp(...F(-6,4).map((q,I)=>I===1?3:q),3.2),s.lamp(...F(5,10).map((q,I)=>I===1?2.4:q),2.6),e==="smiths"&&y===0)for(let q of[-5,0,5])s.smoke(...F(q,5.4).map((I,k)=>k===1?1.5:I),{fire:1,size:.5,count:7}),q||s.smoke(...F(q,5.4).map((I,k)=>k===1?4.4:I),{size:1.1,count:14,dark:.75,up:1.4}),s.lamp(...F(q,5.4).map((I,k)=>k===1?1.8:I),5)}if(!l&&!u)for(let b=0;b<4;b++){let T=-45+b*7;h.use("cloth",Po[e][b%3]).at(0,5.6,T,0,()=>{for(let P of[-1,1])h.at(P*3.9,0,0,0,()=>h.box(0,0,0,8,.05,1.7,{low:1,under:!0}),0,P*.13)})}h.meshes(r);let x=vc(),p=new ct,d=new ct,_=new dt,v=new Re,w=new Map;uu.filter((b,T)=>!l||T%5<2).forEach(([b,T,P],y)=>{let M=Math.floor(o()*9);(w.get(M)||w.set(M,[]).get(M)).push([b,T,P,o.between(.9,1.25),o()]),!(u&&o()<.7)&&(o()<.55&&s.person(c(b+o.between(-2,2),3.5,T+o.between(-2,2)),c(b+3,3.5,T+3),{pose:o.pick(["sit","stand","work"])}),o()<.45&&s.lamp(...c(b+Math.sin(P)*5.4,2,T+Math.cos(P)*5.4),2.2),o()<.06&&s.smoke(...c(b,4,T),{size:.5,count:9,dark:.25,up:.9}))});for(let[b,T]of w)for(let[P,y]of[[x.fine[b],p],[x.rough[b],d]])for(let[M,N]of P){let F=new vn(M,N,T.length);M.userData.keep=!0,T.forEach(([q,I,k,Y,j],K)=>{_.position.set(q,0,I),_.rotation.y=k,_.scale.set(1.005,Y,1.005),_.updateMatrix(),F.setMatrixAt(K,_.matrix),F.setColorAt(K,v.set(j<.4?"#ffffff":j<.7?"#eadac0":"#dcbf98"))}),F.castShadow=F.receiveShadow=!0,y.add(F)}r.add(p,d),p.visible=!1;for(let[b,T,P,y,M]of x1){let N=Math.hypot(P-b,y-T),F=Math.round(N*(M>4?1.5:.36)*(l?.5:u?.12:1));for(let q=0;q<F;q++){let I=j=>{let K=o.between(-M,M),$=T===y;return c(b+(P-b)*j+($?0:K),.02,T+(y-T)*j+($?K:0))},k=o(),Y=Math.max(0,Math.min(1,k+o.between(.2,.6)*o.pick([-1,1])));q%19===7&&M>1.5?s.beast("donkey",I(k),I(Y),{load:!0,speed:.8}):s.person(I(k),I(Y),{pose:o()<.36?"carry":"walk",size:o()<.14?.62:void 0})}}return{group:r,see(b,T){p.visible=Math.hypot(b.x-a.x,b.y*.9,b.z-a.z)<240*T,d.visible=!p.visible}}}var pu=["#efe4cb","#e2cfa6","#d9c39a"],gu="#6d4a2c",Gt={x:-33,z:107},pr={wide:4.6,deep:6.4,tall:3},mu=4,v1=[[0,0],[2,0],[2,1.2],[0,1.2]];function y1(i,e,t,n){let s=pr.wide/2,r=pr.deep/2;i.use("cloth",n);for(let a of[-1,1]){let[o,c]=[t-a*r,t+a*r];i.quad([e+a*s,0,c],[e+a*s,0,o],[e,pr.tall,o],[e,pr.tall,c],v1)}i.use("plain",gu);for(let a of[-1,1])i.add(te(.06,.08,pr.tall+.3,5),e,0,t+a*r)}function xu(i,e,t,n){if(!i)return;let s=new Ke;for(let r=0;r<i;r++){let a=Gt.x-11+r%mu*7.4,o=Gt.z+(Math.floor(r/mu)?11:-11);y1(s,a+n.between(-.5,.5),o,pu[r%pu.length])}for(let[r,a]of[[-17,"#a8342a"],[17,"#2f6f96"]])s.use("plain",gu).add(te(.07,.1,6.4,6),Gt.x+r,0,Gt.z),s.use("cloth",a).box(Gt.x+r,4.2,Gt.z+.9,.05,1.9,1.6,{low:1});for(let r of[-7,6]){let a=Gt.x+r;s.use("plain","#3a2a20").box(a,0,Gt.z,1.1,.25,1.1),t.smoke(a,.4,Gt.z,{size:.4,count:9,dark:.1,up:.8}),t.lamp(a,.7,Gt.z,4);for(let o=0;o<7;o++){let c=o/7*Math.PI*2,h=[a+Math.cos(c)*2.6,0,Gt.z+Math.sin(c)*2.6];t.person(h,[a,0,Gt.z],{pose:o%3?"sit":"stand",woman:!1})}}for(let r=0;r<i*2;r++){let a=[Gt.x+n.between(-14,14),0,Gt.z+(r%2?1:-1)*n.between(4.4,6.6)];t.person(a,[a[0]+n.between(-5,5),0,Gt.z],{pose:r%3?"stand":"work",woman:!1})}for(let r of[-5,5])t.person([Gt.x-18,0,Gt.z+r],[Gt.x-40,0,Gt.z+r],{pose:"guard",woman:!1});s.meshes(e)}var mr=It(66),Ft=(i,e,t)=>[Yt.x+i,e,Yt.z+t],_u=i=>({quarter:i,at:$i(i,0,21,8),eye:$i(i,-5,11.5,-69),look:$i(i,1,5,-30),from:$i(i,-8,0,-34),stand:$i(i,1.2,0,-52),cloth:"#d9b04a"}),Ti={house:{at:[-61,4.5,7],eye:[-71.5,3,-1.6],look:[-61,1.5,5.4]},market:{at:[-178,4,66],eye:[-214,11,88],look:[-176,1.5,62],wide:!0},temple:{at:[-2,13,0],eye:[-41,4.2,8],look:[-13,7.6,-5.5],from:[-4,.1,0],stand:[-28.5,.1,2.6],priest:!0,cloth:"#f4eddc"},quay:{at:[mr+132,5,66],eye:[mr+158,7.6,79],look:[mr+139,1.6,67],from:[mr+163,.3,60],stand:[mr+146.5,.42,69]},lessons:{at:[-40,5,-48],eye:[-52,6.5,-26],look:[-37,1.2,-50],wide:!0},life:{at:[-28,9,-66],eye:[-41,2.8,-54.4],look:[-33,2.6,-64],from:[-34,.4,-65],stand:[-33,.4,-59],priest:!0,cloth:"#f4eddc"},granary:{at:[-46,4,56],eye:[-76.5,7.4,63],look:[-55,1.2,56.5],from:[-52,0,56],stand:[-66.5,0,58.6]},camp:{at:[-33,6,107],eye:[-60,5.4,112],look:[-34,1.4,106]},south:_u("south"),north:_u("north"),streets:{at:Ft(0,9,0),eye:Ft(-9,21,42),look:Ft(0,0,0),wide:!0},bread:{at:Ft(-14,3.6,-8),eye:Ft(-10.4,2.5,-.2),look:Ft(-13.4,1.2,-8)},well:{at:Ft(-2,3.2,3),eye:Ft(-6.4,2.6,9.4),look:Ft(-1.6,1.1,3)},fight:{at:Ft(13,3,-7),eye:Ft(9.8,2.7,.4),look:Ft(13.2,1.2,-7.4)},child:{at:Ft(13,2.4,6.4),eye:Ft(9.8,2.9,11.6),look:Ft(12.6,.5,6.2)},grown:{at:Ft(3.6,3.2,15),eye:Ft(9.4,2.6,19),look:Ft(3.6,1.3,15)}},Io={thebes:{eye:[-432,172,58],look:[-134,0,50],tall:{eye:[-196,236,500],look:[-136,0,104]}},street:{eye:Ti.streets.eye,look:Ti.streets.look,tall:{eye:Ft(-13,34,62),look:Ft(0,0,0)}}};var yu="#dcc199",b1="#f2e7d0",M1="#6d4a2c",w1="#d8a53c",Fs=66,Lo=It(Fs),vu=i=>[-35-i%2*11,0,43+Math.floor(i/2)*13];function S1(i,e,t,n,s){let r=new Ke;r.use("mud",yu).box(-27,0,56,1,3,46).box(-42,0,33.5,31,3,1).box(-42,0,78.5,31,3,1);for(let[a,o]of[[42,17],[70,17]])r.box(-57.5,0,a,1,2.6,o);for(let a of[51.2,60.8])r.use("mud",b1).box(-57.5,0,a,1.8,4.2,1.8,{top:[1.5,1.5]});for(let a=0;a<6;a++){let[o,,c]=vu(a);r.use("mud","#cfae80");for(let h of[-1,1])r.box(o+h*4.2,0,c,.6,2.7,9).box(o,0,c+h*4.2,9,2.7,.6);r.use("plain",a<i.bins?w1:"#8d6f4c").box(o,0,c,7.8,a<i.bins?2.1:.12,7.8),a<i.bins&&r.add(nt([[4.1,0],[2.6,.8],[1.1,1.5],[0,1.75]],14),o,2.1,c);for(let h=0;h<6;h++)r.use("mud","#b89268").box(o+4.8+h*.05,0,c-3+h*.55,1,.45*(h+1),.55)}for(let a=0;a<26;a++)r.use("plain",s.pick(["#c69a66","#b88a58"])).add(be(7,5),-54+s.between(-1.5,2),.35,36+s()*12,{s:[.6,.45,.5]});r.meshes(t);for(let a of[38,66,73])n.person([-53,0,a],[-60,0,a],{pose:"sit",woman:!1});for(let a=0;a<Math.min(5,i.bins);a++){let[o,,c]=vu(a);n.person([o-1,2.6,c],[o,2.6,c+2],{pose:"work",woman:!1})}for(let a=0;a<9;a++)n.person([-41,0,38+a*4],[-52,0,40+a*3.4],{pose:"carry"});for(let a of[51,61])n.lamp(-59,3.4,a,3);if(e.donkeys)for(let a=0;a<14;a++)n.beast("donkey",[-60-a*3.1+34,.02,56],[-236,.02,116],{load:!0,loop:3,speed:1.6,phase:e.donkeys}),a%3===0&&n.person([-60-a*3.1+34,.02,58],[-236,.02,118],{loop:3,speed:1.6,phase:e.donkeys,woman:!1});if(e.bread)for(let a=0;a<70;a++){let o=a%5,c=Math.floor(a/5);n.person([-104+s()*8,.02,36+s()*44],[-64-c*1.5-s()*.5,.02,50+o*2.6+s()],{pose:a%4?"walk":"carry",loop:2,speed:s.between(3.2,5),phase:e.bread})}}function E1(i,e,t,n){if(i.paint){let s=new Ke;s.use("plain","#8b6a48");for(let r=0;r<8;r++)for(let a of[-9,-6.4])s.add(te(.1,.13,23,5),a,0,-13-r*4.4);for(let r=1;r<6;r++){s.use("plain","#a5814f").box(-7.7,r*4,-28.4,2.7,.16,32,{under:!0}).use("plain","#8b6a48").box(-9,r*4+1,-28.4,.12,.12,32,{under:!0});for(let a=0;a<6;a++)t.person([-7.4,r*4+.16,-14-a*5.3-n()*2],[-5,r*4,-14-a*5.3],{pose:a%3?"work":"stand",woman:!1})}s.meshes(e);for(let r=0;r<12;r++)t.person([-30-n()*10,0,-16-n()*20],[-10.5,0,-14-r*2.6],{pose:"carry",woman:!1})}if(i.gifts){for(let s=0;s<26;s++)t.person([-62-Math.floor(s/2)*2.2+28,.1,s%2?1.2:-1.2],[-3,.1,(s%2?1:-1)*.9],{pose:"carry",loop:3,speed:.9,phase:i.gifts+Math.floor(s/2)*1.6,priest:s<6,woman:!1});for(let s of[-1,1])t.smoke(-7,1,s*4.6,{size:.55,count:12,dark:.05,up:.9})}}function T1(i,e,t,n){let s=[-62,.08,5.5],r=i.street;if(t.person(s,[-74,0,1.5],{pose:"stand",woman:!1,robe:!0,cloth:"#c9a227",skin:"#7f4a29",size:1.04}),!!r){if(r==="god"){for(let a=0;a<24;a++)t.person([-58+n()*5,.08,6+n()*5],[-112,.08,30+a*3],{pose:a%3?"walk":"carry",loop:3,speed:.9,phase:e.street+n()*3,woman:n()<.5});return}for(let a=0;a<24;a++){let o=-59.6+a%5*1.15+n()*.4,c=3+Math.floor(a/5)*1.3+n()*.4;t.person([o,.08,c+2.2],[-74,0,2+n()],{pose:r==="stay"||a%9===2?"cheer":"stand",woman:n()<.55,size:a%4===1?.62:void 0})}}}function A1(i,e,t){let n=new ct;if(gt(ur(!0,"#c9553a"),[[0,0,0,0]],n),n.traverse(s=>{s.castShadow=!1,s.frustumCulled=!1}),e.add(n),t.person([Lo+142,.42,Fs-7],[Lo+142,.42,Fs+7],{pose:"stand",woman:!1}),i.cedar)for(let s=0;s<8;s++)t.person([Lo+141,.42,Fs-6+s*1.6],[Lo+100,0,Fs-30],{pose:"cheer"});return()=>{if(n.visible=!!i.cedar,!n.visible)return;let s=Math.max(0,ut.uTime.value-i.cedar-1),r=1-Math.exp(-s*.16),a=Math.max(0,s-2)**1.6*.9;if(a>900){n.visible=!1;return}let o=Fs-a;n.position.set(It(o)+130-88*r,-3.2+Math.sin(ut.uTime.value*1.1)*.05,o),n.rotation.y=Math.PI/2,n.scale.setScalar(1.15)}}function R1(i,e,t,n){let s=new Ke,r=-34,a=-56;s.use("mud",yu).box(r,0,a-25,44,3,1).box(r-22,0,a,1,2.4,50).box(r+22,0,a,1,2.4,50);for(let o of[-1,1])s.box(r+o*13.5,0,a+25,17,2.4,1);if(i.books){s.use("stone","#f0e2c4").box(r,0,a-16,30,7,13).box(r,7,a-16,31.4,.8,14.4,{under:!0}),s.use("paving","#e9dcc0").box(r,0,a-6.5,30,.4,7);for(let o=0;o<6;o++)s.use("column","#ffffff").add(te(.55,.66,5.6,12),r-12.5+o*5,.4,a-4.4);s.use("stone","#f0e2c4").box(r,6,a-6.4,30,1,6,{under:!0}),s.use("walls","#ffffff");for(let o of[-1,1])s.box(r+o*8.6,.6,a-9.4,10,5,.2,{fit:.47});s.use("plain","#241810").box(r,.4,a-9.42,3,4.4,.16)}s.use("plain",M1);for(let o of[-15,-5,5,15])for(let c of[2,11])s.add(te(.09,.12,3.4,6),r+o,0,a+c);s.use("cloth","#cdb27c").at(r,3.5,a+6.5,0,()=>s.box(0,0,0,33,.07,11,{low:1,under:!0}),.08);for(let o=0;o<60;o++){let c=r-16+o%12*2.9,h=a+2.5+Math.floor(o/12)*2.3;s.use("plain","#b99a62").box(c,0,h,1.5,.05,1.3,{low:1}),n()<.86&&t.person([c,.06,h],[r,0,a-40],{pose:n()<.75?"sit":"work",size:n.between(.56,.7),woman:n()<.35})}s.meshes(e);for(let o of[-9,3])t.person([r+o,0,a-1.4],[r+o,0,a+9],{pose:"stand",woman:!1,robe:!0});if(i.books){for(let o=0;o<8;o++)t.person([r-11+o*3.2,.4,a-6+n()],[r-11+o*3.2+n()*4,.4,a-5],{pose:o%3?"stand":"carry",woman:!1,priest:o%2===0});for(let o of[-12,12])t.lamp(r+o,3,a-4,3)}}function bu(i,e,t){let n=new ct,s=wt(417);S1(i,e,n,t,s),E1(e,n,t,s),T1(i,e,t,s),R1(i,n,t,s),xu(i.tents,n,t,s);let r=A1(e,n,t);for(let a in e.met){let o=Ti[a];o.from&&t.person(o.from,o.stand,{loop:2,speed:2.6,phase:e.met[a],woman:!!o.woman,priest:o.priest,cloth:o.cloth,size:1.02,robe:!0})}return{group:n,tick:r}}var C1="capital ceiling column column-n ground ground-n maat maat-n mud mud-n obelisk obelisk-n stone stone-n walls walls-n walls2 walls2-n".split(" "),Mu=i=>i?"small":"large",Rx=({files:i,version:e,phone:t})=>Promise.all(["statues.json",...C1.map(n=>`${Mu(t)}/${n}.webp`)].map(n=>fetch(i+n+e).then(s=>s.blob()))),P1=[new U(1,0,0),new U(0,1,0),new U(0,0,1)],Dn=([i,e,t])=>new U(i,e,t),Ec=()=>new Promise(i=>setTimeout(i,15)),Dt=i=>new Re(i),Do={light:[[-.05,Dt("#ff7a3a")],[.06,Dt("#ff9a50")],[.22,Dt("#ffc890")],[.55,Dt("#fff0dc")]],zenith:[[-.3,Dt("#05070f")],[-.1,Dt("#141b38")],[.05,Dt("#34589a")],[.3,Dt("#2b68b8")],[.8,Dt("#1f5fb8")]],horizon:[[-.3,Dt("#0b0f1c")],[-.12,Dt("#2e2a44")],[.02,Dt("#c98a68")],[.16,Dt("#dcbc9a")],[.45,Dt("#b9c6cf")]],glow:[[-.3,Dt("#0b0f1c")],[-.12,Dt("#5a3140")],[.02,Dt("#ff8a42")],[.2,Dt("#ffd49a")],[.6,Dt("#f6e8cc")]]};function Uo(i,e){let t=0;for(;t<i.length-2&&e>i[t+1][0];)t++;let[n,s]=i[t],[r,a]=i[t+1];return s.clone().lerp(a,Ot((e-n)/(r-n)))}async function Cx(i){let{canvas:e,signs:t,phone:n,calm:s,onTap:r,onLost:a}=i;ri.url=i.files,ri.version=i.version,ri.size=Mu(n),Xi.count=0;let o=new nr({canvas:e,antialias:!0,stencil:!0,powerPreference:"high-performance",preserveDrawingBuffer:!!i.still});o.toneMapping=rc,o.shadowMap.enabled=!0,o.shadowMap.type=tc,o.shadowMap.autoUpdate=!1;let c=new ao;c.fog=new oo("#d9c6a6",1e-4);let h=new en(55,1,.4,9500),l=new fo("#fff",3),u=new lo("#9fc0e6","#c79d6c",1);l.castShadow=!0,l.shadow.mapSize.setScalar(n?2048:4096),l.shadow.bias=-8e-5,c.add(l,l.target,u);let f=Array.from({length:n?2:4},()=>new uo("#ff9a45",0,60,1.6));c.add(...f);let m=!1,g=40,x=i.look,p={},d={met:{}},_=n?.55:.8,v=()=>x.city==="sand"||x.city==="raided",w=()=>({group:new ct}),C={square:{from:()=>[x.city,x.bins,x.books,x.tents,x.street,x.today,Object.keys(d.met)],make:z=>v()?w():bu(x,d,z)},south:{from:()=>[x.city,x.quarters.south],make:z=>v()?w():Sc("south",x.quarters.south,z)},north:{from:()=>[x.city,x.quarters.north],make:z=>v()?w():Sc("north",x.quarters.north,z)},homes:{from:()=>[x.city,x.home,x.today.fight,x.today.loaves],make:z=>v()?w():su(x.home,d,z)},temple:{from:()=>[x.temple],make:z=>Zh(x.temple,z)},city:{from:()=>[x.city],make:z=>jh(x.city,z,_)}},b={},T={},P=z=>T[z]??=(z==="shrine"?Qh:eu)(),y=!0;function M(z){let Z=p[z];Z&&(c.remove(Z.group),N(Z.group));let ge=new bo(z.length*97+3);ge.sledges=[];let ve=C[z].make(ge),Te=new ct;Te.add(ve.group,ge.finish());for(let S of ve.water||[])Te.add(pc(S));ve.trees?.length&&So(ve.trees,Te);let tt=ge.sledges.map(S=>{let O=new ct;gt(P(S.kind),[[0,0,0,0]],O);let[B,X,V]=S.to.map((xe,Ee)=>xe-S.from[Ee]);return O.rotation.set(0,Math.atan2(-V,B),Math.atan2(X,Math.hypot(B,V)),"YZX"),O.traverse(xe=>xe.castShadow=!1),Te.add(O),{...S,at:O,long:Math.hypot(B,V)}});if(p[z]={...ve,group:Te,life:ge,sleds:tt},c.add(Te),y=!0,z==="temple"){let S=ve.hall;ut.uHall.value.set(S?S.x0:0,S?-S.z:0,S?S.x1:0,S?S.z:0),ut.uHallTop.value=S?S.top:0}}function N(z){z.traverse(Z=>{Z.isInstancedMesh&&Z.dispose(),Z.geometry&&!Z.geometry.userData.keep&&Z.geometry.dispose()})}let F=()=>Object.keys(C).filter(z=>b[z]!==JSON.stringify(C[z].from()));function q(z){for(let Z of z)b[Z]=JSON.stringify(C[Z].from()),M(Z)}function I(){for(let z in x.today)x.today[z]?d[z]??=g:delete d[z];ut.uEmpty.value=x.city==="sand"?1:0,ut.uSeason.value.copy(P1[x.season])}let k=x.hour,Y=1,j=1;function K(){let z=(k-6)/12*Math.PI,Z=new U(Math.cos(z),Math.sin(z)*.86,.5*Math.max(.3,Math.sin(z))).normalize(),ge=Z.y,ve=1-Qe(-.14,.05,ge),Te=ge<-.03,tt=Te?new U(-.45,.62,.5).normalize():new U(Z.x,Math.max(Z.y,.045),Z.z).normalize();ut.uSun.value.copy(tt),ut.uNight.value=ve,ci.zenith.copy(Uo(Do.zenith,ge)),ci.horizon.copy(Uo(Do.horizon,ge)),ut.uGlow.value.copy(Uo(Do.glow,ge));let S=Uo(Do.light,ge),O=Te?1.15*Qe(.03,.2,-ge):Qe(-.03,.2,ge)*3.6+.15;l.color.copy(Te?Dt("#7e97d8"):S),l.intensity=O,ci.light.copy(l.color).multiplyScalar(Te?.12:Ot(O/3.6)),kh()?.copy(ci.light).lerp(ci.horizon,.4),c.fog.color.copy(ci.horizon),u.color.copy(ci.zenith).lerp(ci.horizon,.45).multiplyScalar(1.5),u.groundColor.copy(S).multiply(Dt("#a97c50")).multiplyScalar(Te?.12:.35+.5*Qe(0,.4,ge)),Te&&u.groundColor.set("#26304e"),u.intensity=ht(1.25,4.2,ve),j=ht(.92,1.95,ve),y=!0}let $=0,se=0;function ce(z){if(!$)return;let Z=Math.min($,z*se);$-=Z,k=(k+Z)%24,$<.001&&($=0,k=x.hour),K()}function pe(z){let Z=((z-k)%24+24)%24;if(!(Z<.01)){if(s){k=z,K();return}$=Z,se=Z/3.2}}let J=Io.thebes,Q=()=>e.clientWidth<e.clientHeight,A=Dn(J.eye),L=Dn(J.look),W=0,ee=0,ue=200,le=null,Ce=!1;function H(z,Z){let ge=Math.max(Yi(z,Z),Ls+.5);return Math.abs(Z)<12&&z>-236&&z<0?Math.max(ge,.07):ge}function mt(){let z=L.clone().sub(A);ue=z.length(),W=Math.atan2(z.z,z.x),ee=Math.asin(z.y/ue)}function Ae(z,Z){if(s||i.still){A.copy(z),L.copy(Z),mt(),le=null;return}let ge=A.distanceTo(z);le={from:A.clone(),to:z,look:L.clone(),at:Z,time:0,lasts:Ot(1.1+ge/160,1.4,3.4),up:Ot(ge*.05,0,20)}}function Fe(z){if(le){le.time+=z/le.lasts;let Z=Ot(le.time),ge=Z*Z*Z*(Z*(6*Z-15)+10);A.lerpVectors(le.from,le.to,ge),A.y+=Math.sin(Math.PI*ge)*le.up,L.lerpVectors(le.look,le.at,Qe(.1,.85,Z)),A.y=Math.max(A.y,H(A.x,A.z)+1.7),mt(),Z>=1&&(le=null);return}!s&&!Ce&&(W+=z*.012),A.set(L.x-Math.cos(W)*Math.cos(ee)*ue,L.y-Math.sin(ee)*ue,L.z-Math.sin(W)*Math.cos(ee)*ue),A.y=Math.max(A.y,H(A.x,A.z)+2)}let ye={x:1e9,z:0,wide:0},at=0;function Ve(){let z=A.y-H(A.x,A.z),Z=Ot(z*2.4+55,70,620),ge=A.x+Math.cos(W)*Math.cos(ee)*Z*.62,ve=A.z+Math.sin(W)*Math.cos(ee)*Z*.62,Te=Math.hypot(ge-ye.x,ve-ye.z)<ye.wide*.14&&Math.abs(Z-ye.wide)<ye.wide*.2;if(!y&&Te||$&&at%4)return;y=!1,Object.assign(ye,{x:ge,z:ve,wide:Z});let tt=H(ge,ve),S=l.shadow.camera;l.target.position.set(ge,tt,ve),l.position.set(ge,tt,ve).addScaledVector(ut.uSun.value,1500),Object.assign(S,{left:-Z,bottom:-Z,right:Z,top:Z,near:200,far:2600}),S.updateProjectionMatrix(),l.shadow.normalBias=Z/900,o.shadowMap.needsUpdate=!0}let R=new Map,E=0,G=null,oe=new AbortController,ie=(z,Z,ge,ve={})=>z.addEventListener(Z,ge,{signal:oe.signal,...ve});ie(e,"pointerdown",z=>{e.setPointerCapture(z.pointerId),R.set(z.pointerId,[z.clientX,z.clientY]),G={x:z.clientX,y:z.clientY,at:performance.now()},Ce=!0}),ie(e,"pointermove",z=>{let Z=R.get(z.pointerId);if(!Z)return;let ge=z.clientX-Z[0],ve=z.clientY-Z[1];if(R.set(z.pointerId,[z.clientX,z.clientY]),!le){if(R.size>1){let[Te,tt]=[...R.values()],S=Math.hypot(Te[0]-tt[0],Te[1]-tt[1]);E&&ae(E/S),E=S;return}W+=ge*.004,ee=Ot(ee-ve*.003,-1.45,.3)}});for(let z of["pointerup","pointercancel"])ie(e,z,Z=>{let ge=G&&performance.now()-G.at<400;if(z==="pointerup"&&ge&&!le&&R.size===1&&Math.hypot(Z.clientX-G.x,Z.clientY-G.y)<9){let ve=re(Z.clientX,Z.clientY);ve&&r(ve)}R.delete(Z.pointerId),E=0});ie(e,"contextmenu",z=>z.preventDefault()),ie(e,"wheel",z=>(z.preventDefault(),ae(Math.exp(z.deltaY*.0011))),{passive:!1}),ie(e,"webglcontextlost",z=>{z.preventDefault(),m||a()});let ae=z=>{Ce=!0,le||(ue=Ot(ue*z,5,900))},Se=[],fe=new U;function Me(z){Se=z.map(({at:Z,sign:ge,needs:ve})=>{let Te=document.createElement("button"),tt=document.createElement("span");return tt.textContent=ge,Te.type="button",Te.className="citysign"+(ve?" needs":""),Te.append(tt),Te.onclick=()=>r(Z),{at:Z,button:Te,y:0}}),t.replaceChildren(...Se.map(({button:Z})=>Z))}let Pe={left:0,bottom:0};function qe(){t.classList.toggle("flying",!!le);let z=e.clientWidth,Z=e.clientHeight,ge=[];for(let ve of[...Se].sort((Te,tt)=>tt.y-Te.y)){let{button:Te,at:tt}=ve;fe.set(...Ti[tt].at).project(h);let S=Te.offsetWidth/2+4,O=(fe.x+1)/2*z,B=(1-fe.y)/2*Z;fe.z>1&&(O=O>z/2?0:z,B=Z*.45);let X=Pe.left+S+6,V=O>X&&O<z-S-6&&B>(Pe.top||0)&&B<Z-Pe.bottom-4&&fe.z<1;O=Ot(O,X,z-S-6),B=Ot(B,(Pe.top||0)+54,Z-Pe.bottom-12),ve.y=B;let xe=0;for(let Ee=0;Ee<7;Ee++){let De=ge.find(Ue=>Math.abs(Ue.x-O)<Ue.half+S&&Math.abs(Ue.y-(B-xe))<27);if(!De)break;xe=B-De.y+28}ge.push({x:O,y:B-xe,half:S}),Te.style.setProperty("--up",xe+"px"),Te.classList.toggle("off",!V),Te.style.transform=`translate(${O}px,${B}px) translate(-50%,-100%)`}}function re(z,Z){let ge=null,ve=90;for(let{at:Te}of Se){fe.set(...Ti[Te].at).project(h);let tt=Math.hypot((fe.x+1)/2*e.clientWidth-z,(1-fe.y)/2*e.clientHeight-Z);fe.z<1&&tt<ve&&(ve=tt,ge=Te)}return ge}let et={x:0,y:0};function Je(z){let Z=e.clientWidth,ge=e.clientHeight,ve={x:Pe.left*.5,y:Pe.bottom*.5},Te=i.still?1:Math.min(1,z*4);et.x+=(ve.x-et.x)*Te,et.y+=(ve.y-et.y)*Te,Math.abs(et.x)+Math.abs(et.y)>.5?h.setViewOffset(Z,ge,-et.x,et.y,Z,ge):h.clearViewOffset()}let Ne=wt(321),Ie=Array.from({length:n?34:58},(z,Z)=>({z:Ne.between(-2100,2300),side:Ne.between(-84,84),speed:(Z%2?1:-1)*Ne.between(1.2,2.6),size:Ne.between(.55,1.2),kind:Z%3})),we=[],ke=new dt;function it(){we.forEach((Z,ge)=>{Ie.filter(ve=>ve.kind===ge).forEach((ve,Te)=>{let tt=((ve.z+ve.speed*g+2150)%4400+4400)%4400-2150,S=Math.atan2(It(tt+4)-It(tt),4);ke.position.set(It(tt)+ve.side,Ls-.55*ve.size+Math.sin(g*1.1+Te)*.06,tt),ke.rotation.set(Math.sin(g*.8+Te*2)*.02,(ve.speed>0?-Math.PI/2:Math.PI/2)+S,Math.sin(g*.6+Te)*.025),ke.scale.setScalar(ve.size),ke.updateMatrix(),Z.forEach(O=>O.setMatrixAt(Te,ke.matrix))}),Z.forEach(ve=>ve.instanceMatrix.needsUpdate=!0)})}let xt=i.still||Math.min(devicePixelRatio||1,n?1.5:1.75),ze=xt,he=n?.5:1;function D(){let z=e.clientWidth||innerWidth,Z=e.clientHeight||innerHeight;o.setPixelRatio(ze),o.setSize(z,Z,!1),h.aspect=z/Z,h.fov=z<Z?66:52,h.updateProjectionMatrix()}ie(window,"resize",D);let me=new Set;function _e(){for(let{sleds:z}of Object.values(p))for(let Z of z){let ge=((g*Z.speed+Z.phase*Z.long*2)/Z.long%1+1)%1;Z.at.position.set(...Z.from.map((ve,Te)=>ht(ve,Z.to[Te],ge))),Z.at.visible=ge>.015&&ge<.985}}function Oe(){let z=ut.uNight.value;if(z<.05){f.forEach(ve=>ve.intensity=0);return}let Z=([ve,,Te])=>Math.hypot(ve-L.x,Te-L.z),ge=Object.values(p).flatMap(ve=>ve.life.lamps).filter(ve=>Z(ve)<200).sort((ve,Te)=>Z(ve)-Z(Te));f.forEach((ve,Te)=>{let tt=ge[Te*3];ve.intensity=tt?z*(11+tt[3]*3)*(.9+.1*Math.sin(g*11+Te*5)):0,tt&&ve.position.set(tt[0],tt[1]+1.4,tt[2])})}function Le(z){at++,ut.uTime.value=g,ce(z),_e(),me.forEach(({tick:Z})=>Z?.(g,z)),Fe(z),Je(z),it(),h.position.copy(A),h.lookAt(A.x+Math.cos(W)*Math.cos(ee),A.y+Math.sin(ee),A.z+Math.sin(W)*Math.cos(ee)),h.updateMatrixWorld(),qe(),Y+=(j-Y)*Math.min(1,z*1.6),o.toneMappingExposure=Y;for(let Z of Object.values(p))Z.see?.(A,he),Z.tick?.(),Z.life.see(A,he);Oe(),Ve(),o.render(c,h)}let st=performance.now(),ot=st,Tt=0,Ct=0,rt=0,kt=0;function Sn(z){if(Tt++,z-ot<1e3)return;let Z=Tt*1e3/(z-ot);if(Tt=0,ot=z,!document.hidden){if(Ct=Z<27?Ct+1:Z>52?0:Ct,rt=Z>52?rt+1:0,Z<6&&!i.patient){if(kt++,kt>7){a();return}}else kt=0;Ct>1&&(Ct=0,ze>.8?ze*=.82:he=Math.max(.35,he*.8),D()),rt>9&&ze<xt&&(rt=0,ze=Math.min(xt,ze*1.1),D())}}function ks(z){if(m)return;requestAnimationFrame(ks);let Z=Math.min(le?.4:.1,(z-st)/1e3);st=z,g+=s?0:Z,Le(Z),Sn(z)}if(I(),D(),await Ch(),Xi.count)throw Ki(),new Error("The statues of Thebes didn't load");dn("ground"),K(),await Ec(),c.add(Bh(),Hh(),pc({x:-600,z:0,w:1100,d:5600,y:Ls})),await Ec();let zs=new ct;So(Vh(),zs),Gh(zs),c.add(zs),["#efe4cb","#e2cfa6","#c9553a"].forEach((z,Z)=>{let ge=new ct,ve=Ie.filter(tt=>tt.kind===Z).map(()=>[0,0,0,0]),Te=gt(ur(!0,z),ve,ge,{cast:!1});Te.forEach(tt=>tt.frustumCulled=!1),c.add(ge),we.push(Te)}),c.add(zh([{x:40,y:62,z:10,count:60,spread:90},{x:-600,y:26,z:60,count:110,spread:190},{x:250,y:46,z:350,count:70,spread:120},{x:40,y:12,z:140,count:60,spread:50,speed:.2}]));for(let z of Object.keys(C)){if(await Ec(),m)return null;q([z])}if(await Promise.all(uc),Xi.count)throw Ki(),new Error("Some of the pictures of Thebes didn't load");let Ai=Q()?J.tall:J;A.copy(Dn(Ai.eye)),L.copy(Dn(Ai.look)),mt(),Le(.016),Y=j,st=performance.now(),i.still||requestAnimationFrame(ks);function Ki(){if(!m){m=!0,oe.abort(),t.replaceChildren(),N(c);for(let z of Th?.()??[])z.dispose();o.dispose(),o.forceContextLoss()}}return{overview(z,Z){let ge=Q()?Io[z].tall:Io[z];Ce=!1,Ae(Dn(ge.eye),Dn(ge.look)),Me(Z||[])},visit(z){let Z=Ti[z],ge=Dn(Z.look);Z.quarter&&Q()&&(ge.y+=4);let ve=Dn(Z.eye).sub(ge).multiplyScalar(Z.wide&&Q()?1.45:.9).add(ge);Ce=!0,Me([]),Ae(ve,ge),Z.from&&(d.met[z]??=g+.7,q(["square"]))},async update(z,Z){x=structuredClone(z),I();let ge=F();ge.some(Te=>Te!=="square"&&Te!=="homes")&&Z?await Z(()=>q(ge)):q(ge),pe(x.hour)},covered(z){Pe=z},add({group:z,tick:Z}){let ge={tick:Z};return me.add(ge),c.add(z),y=!0,()=>{me.delete(ge),c.remove(z),N(z)}},flyTo:(z,Z)=>Ae(Dn(z),Dn(Z)),draw(z=1){return g+=z,Y=j,Le(8),Le(.1),{calls:o.info.render.calls,triangles:o.info.render.triangles}},stand(z,Z){A.copy(Dn(z)),L.copy(Dn(Z)),mt(),le=null,Ce=!0},close:Ki}}export{Rx as fetchEarly,Cx as openCity};
