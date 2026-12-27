(()=>{var qn={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Yn={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Cd=0,ih=1,Rd=2;var fs=1,Id=2,cr=3,ci=0,ln=1,qt=2,hi=0,hr=1,xo=2,sh=3,rh=4,Pd=5;var ps=100,Ld=101,Nd=102,Dd=103,Ud=104,Fd=200,Od=201,Bd=202,kd=203,oh=204,ah=205,zd=206,Hd=207,Vd=208,Gd=209,Wd=210,Xd=211,qd=212,Yd=213,$d=214,ma=0,ga=1,_a=2,Vs=3,xa=4,ya=5,va=6,ba=7,Ya=0,Kd=1,Zd=2,$n=0,lh=1,ch=2,hh=3,uh=4,dh=5,fh=6,ph=7,zc="attached",Jd="detached",mh=300,Wi=301,ms=302,$a=303,Ka=304,yo=306,ki=1e3,Fn=1001,zi=1002,kt=1003,Za=1004;var gs=1005;var Pt=1006,ur=1007;var Pn=1008;var on=1009,gh=1010,_h=1011,dr=1012,Ja=1013,Kn=1014,Ln=1015,Zn=1016,ja=1017,Qa=1018,fr=1020,xh=35902,yh=35899,vh=1021,bh=1022,fn=1023,ni=1026,Xi=1027,pr=1028,el=1029,qi=1030,tl=1031;var nl=1033,vo=33776,bo=33777,Mo=33778,So=33779,il=35840,sl=35841,rl=35842,ol=35843,al=36196,ll=37492,cl=37496,hl=37488,ul=37489,wo=37490,dl=37491,fl=37808,pl=37809,ml=37810,gl=37811,_l=37812,xl=37813,yl=37814,vl=37815,bl=37816,Ml=37817,Sl=37818,wl=37819,Tl=37820,El=37821,Al=36492,Cl=36494,Rl=36495,Il=36283,Pl=36284,To=36285,Ll=36286;var rs=2300,os=2301,da=2302,Hc=2303,Vc=2400,Gc=2401,Wc=2402,jd=2500;var Mh=0,Eo=1,mr=2,Qd=3200;var Ao=0,ef=1,Ci="",Yt="srgb",xn="srgb-linear",Ur="linear",yt="srgb";var fa=7680;var tf=519,nf=512,sf=513,rf=514,Nl=515,of=516,af=517,Dl=518,lf=519,Sh=35044,Bn=35048;var wh="300 es",Wn=2e3,Gs=2001;function fm(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function pm(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Ws(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function cf(){let i=Ws("canvas");return i.style.display="block",i}var Ou={},Xs=null;function Fr(...i){let e="THREE."+i.shift();Xs?Xs("log",e,...i):console.log(e,...i)}function hf(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function $e(...i){i=hf(i);let e="THREE."+i.shift();if(Xs)Xs("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function je(...i){i=hf(i);let e="THREE."+i.shift();if(Xs)Xs("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function ss(...i){let e=i.join(" ");e in Ou||(Ou[e]=!0,$e(...i))}function uf(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var df={[ma]:ga,[_a]:va,[xa]:ba,[Vs]:ya,[ga]:ma,[va]:_a,[ba]:xa,[ya]:Vs},Xn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},hn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Bu=1234567,Pr=Math.PI/180,as=180/Math.PI;function On(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(hn[i&255]+hn[i>>8&255]+hn[i>>16&255]+hn[i>>24&255]+"-"+hn[e&255]+hn[e>>8&255]+"-"+hn[e>>16&15|64]+hn[e>>24&255]+"-"+hn[t&63|128]+hn[t>>8&255]+"-"+hn[t>>16&255]+hn[t>>24&255]+hn[n&255]+hn[n>>8&255]+hn[n>>16&255]+hn[n>>24&255]).toLowerCase()}function st(i,e,t){return Math.max(e,Math.min(t,i))}function Th(i,e){return(i%e+e)%e}function mm(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function gm(i,e,t){return i!==e?(t-i)/(e-i):0}function Lr(i,e,t){return(1-t)*i+t*e}function _m(i,e,t,n){return Lr(i,e,1-Math.exp(-t*n))}function xm(i,e=1){return e-Math.abs(Th(i,e*2)-e)}function ym(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function vm(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function bm(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Mm(i,e){return i+Math.random()*(e-i)}function Sm(i){return i*(.5-Math.random())}function wm(i){i!==void 0&&(Bu=i);let e=Bu+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Tm(i){return i*Pr}function Em(i){return i*as}function Am(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function Cm(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Rm(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Im(i,e,t,n,s){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+n)/2),h=o((e+n)/2),u=r((e-n)/2),d=o((e-n)/2),f=r((n-e)/2),m=o((n-e)/2);switch(s){case"XYX":i.set(a*h,l*u,l*d,a*c);break;case"YZY":i.set(l*d,a*h,l*u,a*c);break;case"ZXZ":i.set(l*u,l*d,a*h,a*c);break;case"XZX":i.set(a*h,l*m,l*f,a*c);break;case"YXY":i.set(l*f,a*h,l*m,a*c);break;case"ZYZ":i.set(l*m,l*f,a*h,a*c);break;default:$e("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Gn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:case Uint8ClampedArray:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function bt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var Co={DEG2RAD:Pr,RAD2DEG:as,generateUUID:On,clamp:st,euclideanModulo:Th,mapLinear:mm,inverseLerp:gm,lerp:Lr,damp:_m,pingpong:xm,smoothstep:ym,smootherstep:vm,randInt:bm,randFloat:Mm,randFloatSpread:Sm,seededRandom:wm,degToRad:Tm,radToDeg:Em,isPowerOfTwo:Am,ceilPowerOfTwo:Cm,floorPowerOfTwo:Rm,setQuaternionFromProperEuler:Im,normalize:bt,denormalize:Gn},xe=class i{static{i.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=st(this.x,e.x,t.x),this.y=st(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=st(this.x,e,t),this.y=st(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(st(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(st(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},dn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[o+0],f=r[o+1],m=r[o+2],y=r[o+3];if(u!==y||l!==d||c!==f||h!==m){let p=l*d+c*f+h*m+u*y;p<0&&(d=-d,f=-f,m=-m,y=-y,p=-p);let g=1-a;if(p<.9995){let b=Math.acos(p),A=Math.sin(b);g=Math.sin(g*b)/A,a=Math.sin(a*b)/A,l=l*g+d*a,c=c*g+f*a,h=h*g+m*a,u=u*g+y*a}else{l=l*g+d*a,c=c*g+f*a,h=h*g+m*a,u=u*g+y*a;let b=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=b,c*=b,h*=b,u*=b}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[o],d=r[o+1],f=r[o+2],m=r[o+3];return e[t]=a*m+h*u+l*f-c*d,e[t+1]=l*m+h*d+c*u-a*f,e[t+2]=c*m+h*f+a*d-l*u,e[t+3]=h*m-a*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),u=a(r/2),d=l(n/2),f=l(s/2),m=l(r/2);switch(o){case"XYZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"YXZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"ZXY":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"ZYX":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"YZX":this._x=d*h*u+c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u-d*f*m;break;case"XZY":this._x=d*h*u-c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u+d*f*m;break;default:$e("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=n+a+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(n>a&&n>u){let f=2*Math.sqrt(1+n-a-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>u){let f=2*Math.sqrt(1+a-n-u);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(st(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},B=class i{static{i.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ku.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ku.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*n),h=2*(a*t-r*s),u=2*(r*n-o*t);return this.x=t+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=st(this.x,e.x,t.x),this.y=st(this.y,e.y,t.y),this.z=st(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=st(this.x,e,t),this.y=st(this.y,e,t),this.z=st(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(st(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return fc.copy(this).projectOnVector(e),this.sub(fc)}reflect(e){return this.sub(fc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(st(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},fc=new B,ku=new dn,tt=class i{static{i.prototype.isMatrix3=!0}constructor(e,t,n,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c)}set(e,t,n,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],m=n[8],y=s[0],p=s[3],g=s[6],b=s[1],A=s[4],x=s[7],S=s[2],M=s[5],E=s[8];return r[0]=o*y+a*b+l*S,r[3]=o*p+a*A+l*M,r[6]=o*g+a*x+l*E,r[1]=c*y+h*b+u*S,r[4]=c*p+h*A+u*M,r[7]=c*g+h*x+u*E,r[2]=d*y+f*b+m*S,r[5]=d*p+f*A+m*M,r[8]=d*g+f*x+m*E,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=h*o-a*c,d=a*l-h*r,f=c*r-o*l,m=t*u+n*d+s*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/m;return e[0]=u*y,e[1]=(s*c-h*n)*y,e[2]=(a*n-s*o)*y,e[3]=d*y,e[4]=(h*t-s*l)*y,e[5]=(s*r-a*t)*y,e[6]=f*y,e[7]=(n*l-c*t)*y,e[8]=(o*t-n*r)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return ss("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(pc.makeScale(e,t)),this}rotate(e){return ss("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(pc.makeRotation(-e)),this}translate(e,t){return ss("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(pc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},pc=new tt,zu=new tt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Hu=new tt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Pm(){let i={enabled:!0,workingColorSpace:xn,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===yt&&(s.r=vi(s.r),s.g=vi(s.g),s.b=vi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===yt&&(s.r=Hs(s.r),s.g=Hs(s.g),s.b=Hs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ci?Ur:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return ss("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return ss("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[xn]:{primaries:e,whitePoint:n,transfer:Ur,toXYZ:zu,fromXYZ:Hu,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Yt},outputColorSpaceConfig:{drawingBufferColorSpace:Yt}},[Yt]:{primaries:e,whitePoint:n,transfer:yt,toXYZ:zu,fromXYZ:Hu,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Yt}}}),i}var at=Pm();function vi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Hs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var As,Ma=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{As===void 0&&(As=Ws("canvas")),As.width=e.width,As.height=e.height;let s=As.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=As}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Ws("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=vi(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(vi(t[n]/255)*255):t[n]=vi(t[n]);return{data:t,width:e.width,height:e.height}}else return $e("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Lm=0,qs=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Lm++}),this.uuid=On(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(mc(s[o].image)):r.push(mc(s[o]))}else r=mc(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function mc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Ma.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:($e("Texture: Unable to serialize Texture."),{})}var Nm=0,gc=new B,nn=class i extends Xn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Fn,s=Fn,r=Pt,o=Pn,a=fn,l=on,c=i.DEFAULT_ANISOTROPY,h=Ci){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Nm++}),this.uuid=On(),this.name="",this.source=new qs(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new xe(0,0),this.repeat=new xe(1,1),this.center=new xe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new tt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(gc).x}get height(){return this.source.getSize(gc).y}get depth(){return this.source.getSize(gc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){$e(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){$e(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==mh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ki:e.x=e.x-Math.floor(e.x);break;case Fn:e.x=e.x<0?0:1;break;case zi:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ki:e.y=e.y-Math.floor(e.y);break;case Fn:e.y=e.y<0?0:1;break;case zi:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};nn.DEFAULT_IMAGE=null;nn.DEFAULT_MAPPING=mh;nn.DEFAULT_ANISOTROPY=1;var Mt=class i{static{i.prototype.isVector4=!0}constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],m=l[9],y=l[2],p=l[6],g=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(m-p)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(m+p)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let A=(c+1)/2,x=(f+1)/2,S=(g+1)/2,M=(h+d)/4,E=(u+y)/4,_=(m+p)/4;return A>x&&A>S?A<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(A),s=M/n,r=E/n):x>S?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=M/s,r=_/s):S<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(S),n=E/r,s=_/r),this.set(n,s,r,t),this}let b=Math.sqrt((p-m)*(p-m)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(b)<.001&&(b=1),this.x=(p-m)/b,this.y=(u-y)/b,this.z=(d-h)/b,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=st(this.x,e.x,t.x),this.y=st(this.y,e.y,t.y),this.z=st(this.z,e.z,t.z),this.w=st(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=st(this.x,e,t),this.y=st(this.y,e,t),this.z=st(this.z,e,t),this.w=st(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(st(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Sa=class extends Xn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Pt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Mt(0,0,e,t),this.scissorTest=!1,this.viewport=new Mt(0,0,e,t),this.textures=[];let s={width:e,height:t,depth:n.depth},r=new nn(s),o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Pt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new qs(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},bn=class extends Sa{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Or=class extends nn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=kt,this.minFilter=kt,this.wrapR=Fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var wa=class extends nn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=kt,this.minFilter=kt,this.wrapR=Fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var et=class i{static{i.prototype.isMatrix4=!0}constructor(e,t,n,s,r,o,a,l,c,h,u,d,f,m,y,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c,h,u,d,f,m,y,p)}set(e,t,n,s,r,o,a,l,c,h,u,d,f,m,y,p){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=d,g[3]=f,g[7]=m,g[11]=y,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/Cs.setFromMatrixColumn(e,0).length(),r=1/Cs.setFromMatrixColumn(e,1).length(),o=1/Cs.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=o*h,f=o*u,m=a*h,y=a*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+m*c,t[5]=d-y*c,t[9]=-a*l,t[2]=y-d*c,t[6]=m+f*c,t[10]=o*l}else if(e.order==="YXZ"){let d=l*h,f=l*u,m=c*h,y=c*u;t[0]=d+y*a,t[4]=m*a-f,t[8]=o*c,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=f*a-m,t[6]=y+d*a,t[10]=o*l}else if(e.order==="ZXY"){let d=l*h,f=l*u,m=c*h,y=c*u;t[0]=d-y*a,t[4]=-o*u,t[8]=m+f*a,t[1]=f+m*a,t[5]=o*h,t[9]=y-d*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let d=o*h,f=o*u,m=a*h,y=a*u;t[0]=l*h,t[4]=m*c-f,t[8]=d*c+y,t[1]=l*u,t[5]=y*c+d,t[9]=f*c-m,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let d=o*l,f=o*c,m=a*l,y=a*c;t[0]=l*h,t[4]=y-d*u,t[8]=m*u+f,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=f*u+m,t[10]=d-y*u}else if(e.order==="XZY"){let d=o*l,f=o*c,m=a*l,y=a*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+y,t[5]=o*h,t[9]=f*u-m,t[2]=m*u-f,t[6]=a*h,t[10]=y*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Dm,e,Um)}lookAt(e,t,n){let s=this.elements;return En.subVectors(e,t),En.lengthSq()===0&&(En.z=1),En.normalize(),Li.crossVectors(n,En),Li.lengthSq()===0&&(Math.abs(n.z)===1?En.x+=1e-4:En.z+=1e-4,En.normalize(),Li.crossVectors(n,En)),Li.normalize(),ko.crossVectors(En,Li),s[0]=Li.x,s[4]=ko.x,s[8]=En.x,s[1]=Li.y,s[5]=ko.y,s[9]=En.y,s[2]=Li.z,s[6]=ko.z,s[10]=En.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],m=n[2],y=n[6],p=n[10],g=n[14],b=n[3],A=n[7],x=n[11],S=n[15],M=s[0],E=s[4],_=s[8],w=s[12],N=s[1],R=s[5],C=s[9],O=s[13],P=s[2],U=s[6],X=s[10],G=s[14],Z=s[3],W=s[7],V=s[11],ee=s[15];return r[0]=o*M+a*N+l*P+c*Z,r[4]=o*E+a*R+l*U+c*W,r[8]=o*_+a*C+l*X+c*V,r[12]=o*w+a*O+l*G+c*ee,r[1]=h*M+u*N+d*P+f*Z,r[5]=h*E+u*R+d*U+f*W,r[9]=h*_+u*C+d*X+f*V,r[13]=h*w+u*O+d*G+f*ee,r[2]=m*M+y*N+p*P+g*Z,r[6]=m*E+y*R+p*U+g*W,r[10]=m*_+y*C+p*X+g*V,r[14]=m*w+y*O+p*G+g*ee,r[3]=b*M+A*N+x*P+S*Z,r[7]=b*E+A*R+x*U+S*W,r[11]=b*_+A*C+x*X+S*V,r[15]=b*w+A*O+x*G+S*ee,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],m=e[3],y=e[7],p=e[11],g=e[15],b=l*f-c*d,A=a*f-c*u,x=a*d-l*u,S=o*f-c*h,M=o*d-l*h,E=o*u-a*h;return t*(y*b-p*A+g*x)-n*(m*b-p*S+g*M)+s*(m*A-y*S+g*E)-r*(m*x-y*M+p*E)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],h=e[10];return t*(o*h-a*c)-n*(r*h-a*l)+s*(r*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],m=e[12],y=e[13],p=e[14],g=e[15],b=t*a-n*o,A=t*l-s*o,x=t*c-r*o,S=n*l-s*a,M=n*c-r*a,E=s*c-r*l,_=h*y-u*m,w=h*p-d*m,N=h*g-f*m,R=u*p-d*y,C=u*g-f*y,O=d*g-f*p,P=b*O-A*C+x*R+S*N-M*w+E*_;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let U=1/P;return e[0]=(a*O-l*C+c*R)*U,e[1]=(s*C-n*O-r*R)*U,e[2]=(y*E-p*M+g*S)*U,e[3]=(d*M-u*E-f*S)*U,e[4]=(l*N-o*O-c*w)*U,e[5]=(t*O-s*N+r*w)*U,e[6]=(p*x-m*E-g*A)*U,e[7]=(h*E-d*x+f*A)*U,e[8]=(o*C-a*N+c*_)*U,e[9]=(n*N-t*C-r*_)*U,e[10]=(m*M-y*x+g*b)*U,e[11]=(u*x-h*M-f*b)*U,e[12]=(a*w-o*R-l*_)*U,e[13]=(t*R-n*w+s*_)*U,e[14]=(y*A-m*S-p*b)*U,e[15]=(h*S-u*A+d*b)*U,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,u=a+a,d=r*c,f=r*h,m=r*u,y=o*h,p=o*u,g=a*u,b=l*c,A=l*h,x=l*u,S=n.x,M=n.y,E=n.z;return s[0]=(1-(y+g))*S,s[1]=(f+x)*S,s[2]=(m-A)*S,s[3]=0,s[4]=(f-x)*M,s[5]=(1-(d+g))*M,s[6]=(p+b)*M,s[7]=0,s[8]=(m+A)*E,s[9]=(p-b)*E,s[10]=(1-(d+y))*E,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let o=Cs.set(s[0],s[1],s[2]).length(),a=Cs.set(s[4],s[5],s[6]).length(),l=Cs.set(s[8],s[9],s[10]).length();r<0&&(o=-o),zn.copy(this);let c=1/o,h=1/a,u=1/l;return zn.elements[0]*=c,zn.elements[1]*=c,zn.elements[2]*=c,zn.elements[4]*=h,zn.elements[5]*=h,zn.elements[6]*=h,zn.elements[8]*=u,zn.elements[9]*=u,zn.elements[10]*=u,t.setFromRotationMatrix(zn),n.x=o,n.y=a,n.z=l,this}makePerspective(e,t,n,s,r,o,a=Wn,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(n-s),d=(t+e)/(t-e),f=(n+s)/(n-s),m,y;if(l)m=r/(o-r),y=o*r/(o-r);else if(a===Wn)m=-(o+r)/(o-r),y=-2*o*r/(o-r);else if(a===Gs)m=-o/(o-r),y=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=Wn,l=!1){let c=this.elements,h=2/(t-e),u=2/(n-s),d=-(t+e)/(t-e),f=-(n+s)/(n-s),m,y;if(l)m=1/(o-r),y=o/(o-r);else if(a===Wn)m=-2/(o-r),y=-(o+r)/(o-r);else if(a===Gs)m=-1/(o-r),y=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=m,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Cs=new B,zn=new et,Dm=new B(0,0,0),Um=new B(1,1,1),Li=new B,ko=new B,En=new B,Vu=new et,Gu=new dn,ii=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(st(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-st(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(st(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-st(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(st(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-st(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:$e("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Vu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Vu,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Gu.setFromEuler(this),this.setFromQuaternion(Gu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ii.DEFAULT_ORDER="XYZ";var Ys=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Fm=0,Wu=new B,Rs=new dn,pi=new et,zo=new B,Mr=new B,Om=new B,Bm=new dn,Xu=new B(1,0,0),qu=new B(0,1,0),Yu=new B(0,0,1),$u={type:"added"},km={type:"removed"},Is={type:"childadded",child:null},_c={type:"childremoved",child:null},Dt=class i extends Xn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Fm++}),this.uuid=On(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new B,t=new ii,n=new dn,s=new B(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new et},normalMatrix:{value:new tt}}),this.matrix=new et,this.matrixWorld=new et,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ys,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Rs.setFromAxisAngle(e,t),this.quaternion.multiply(Rs),this}rotateOnWorldAxis(e,t){return Rs.setFromAxisAngle(e,t),this.quaternion.premultiply(Rs),this}rotateX(e){return this.rotateOnAxis(Xu,e)}rotateY(e){return this.rotateOnAxis(qu,e)}rotateZ(e){return this.rotateOnAxis(Yu,e)}translateOnAxis(e,t){return Wu.copy(e).applyQuaternion(this.quaternion),this.position.add(Wu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Xu,e)}translateY(e){return this.translateOnAxis(qu,e)}translateZ(e){return this.translateOnAxis(Yu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(pi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?zo.copy(e):zo.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Mr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?pi.lookAt(Mr,zo,this.up):pi.lookAt(zo,Mr,this.up),this.quaternion.setFromRotationMatrix(pi),s&&(pi.extractRotation(s.matrixWorld),Rs.setFromRotationMatrix(pi),this.quaternion.premultiply(Rs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(je("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent($u),Is.child=e,this.dispatchEvent(Is),Is.child=null):je("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(km),_c.child=e,this.dispatchEvent(_c),_c.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),pi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),pi.multiply(e.parent.matrixWorld)),e.applyMatrix4(pi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent($u),Is.child=e,this.dispatchEvent(Is),Is.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Mr,e,Om),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Mr,Bm,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),u=o(e.shapes),d=o(e.skeletons),f=o(e.animations),m=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),m.length>0&&(n.nodes=m)}return n.object=s,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Dt.DEFAULT_UP=new B(0,1,0);Dt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Dt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var _n=class extends Dt{constructor(){super(),this.isGroup=!0,this.type="Group"}},zm={type:"move"},$s=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new _n,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new _n,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new _n,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let y of e.hand.values()){let p=t.getJointPose(y,n),g=this._getHandJoint(c,y);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.rotation,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,m=.005;c.inputState.pinching&&d>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(zm)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new _n;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},ff={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ni={h:0,s:0,l:0},Ho={h:0,s:0,l:0};function xc(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var qe=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Yt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,at.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=at.workingColorSpace){return this.r=e,this.g=t,this.b=n,at.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=at.workingColorSpace){if(e=Th(e,1),t=st(t,0,1),n=st(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=xc(o,r,e+1/3),this.g=xc(o,r,e),this.b=xc(o,r,e-1/3)}return at.colorSpaceToWorking(this,s),this}setStyle(e,t=Yt){function n(r){r!==void 0&&parseFloat(r)<1&&$e("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:$e("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);$e("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Yt){let n=ff[e.toLowerCase()];return n!==void 0?this.setHex(n,t):$e("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=vi(e.r),this.g=vi(e.g),this.b=vi(e.b),this}copyLinearToSRGB(e){return this.r=Hs(e.r),this.g=Hs(e.g),this.b=Hs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Yt){return at.workingToColorSpace(un.copy(this),e),Math.round(st(un.r*255,0,255))*65536+Math.round(st(un.g*255,0,255))*256+Math.round(st(un.b*255,0,255))}getHexString(e=Yt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=at.workingColorSpace){at.workingToColorSpace(un.copy(this),t);let n=un.r,s=un.g,r=un.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=at.workingColorSpace){return at.workingToColorSpace(un.copy(this),t),e.r=un.r,e.g=un.g,e.b=un.b,e}getStyle(e=Yt){at.workingToColorSpace(un.copy(this),e);let t=un.r,n=un.g,s=un.b;return e!==Yt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Ni),this.setHSL(Ni.h+e,Ni.s+t,Ni.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Ni),e.getHSL(Ho);let n=Lr(Ni.h,Ho.h,t),s=Lr(Ni.s,Ho.s,t),r=Lr(Ni.l,Ho.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},un=new qe;qe.NAMES=ff;var Br=class extends Dt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ii,this.environmentIntensity=1,this.environmentRotation=new ii,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Hn=new B,mi=new B,yc=new B,gi=new B,Ps=new B,Ls=new B,Ku=new B,vc=new B,bc=new B,Mc=new B,Sc=new Mt,wc=new Mt,Tc=new Mt,Bi=class i{constructor(e=new B,t=new B,n=new B){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Hn.subVectors(e,t),s.cross(Hn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Hn.subVectors(s,t),mi.subVectors(n,t),yc.subVectors(e,t);let o=Hn.dot(Hn),a=Hn.dot(mi),l=Hn.dot(yc),c=mi.dot(mi),h=mi.dot(yc),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-a*h)*d,m=(o*h-a*l)*d;return r.set(1-f-m,m,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,gi)===null?!1:gi.x>=0&&gi.y>=0&&gi.x+gi.y<=1}static getInterpolation(e,t,n,s,r,o,a,l){return this.getBarycoord(e,t,n,s,gi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,gi.x),l.addScaledVector(o,gi.y),l.addScaledVector(a,gi.z),l)}static getInterpolatedAttribute(e,t,n,s,r,o){return Sc.setScalar(0),wc.setScalar(0),Tc.setScalar(0),Sc.fromBufferAttribute(e,t),wc.fromBufferAttribute(e,n),Tc.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Sc,r.x),o.addScaledVector(wc,r.y),o.addScaledVector(Tc,r.z),o}static isFrontFacing(e,t,n,s){return Hn.subVectors(n,t),mi.subVectors(e,t),Hn.cross(mi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Hn.subVectors(this.c,this.b),mi.subVectors(this.a,this.b),Hn.cross(mi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;Ps.subVectors(s,n),Ls.subVectors(r,n),vc.subVectors(e,n);let l=Ps.dot(vc),c=Ls.dot(vc);if(l<=0&&c<=0)return t.copy(n);bc.subVectors(e,s);let h=Ps.dot(bc),u=Ls.dot(bc);if(h>=0&&u<=h)return t.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return o=l/(l-h),t.copy(n).addScaledVector(Ps,o);Mc.subVectors(e,r);let f=Ps.dot(Mc),m=Ls.dot(Mc);if(m>=0&&f<=m)return t.copy(r);let y=f*c-l*m;if(y<=0&&c>=0&&m<=0)return a=c/(c-m),t.copy(n).addScaledVector(Ls,a);let p=h*m-f*u;if(p<=0&&u-h>=0&&f-m>=0)return Ku.subVectors(r,s),a=(u-h)/(u-h+(f-m)),t.copy(s).addScaledVector(Ku,a);let g=1/(p+y+d);return o=y*g,a=d*g,t.copy(n).addScaledVector(Ps,o).addScaledVector(Ls,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Rn=class{constructor(e=new B(1/0,1/0,1/0),t=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Vn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Vn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Vn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Vn):Vn.fromBufferAttribute(r,o),Vn.applyMatrix4(e.matrixWorld),this.expandByPoint(Vn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Vo.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Vo.copy(n.boundingBox)),Vo.applyMatrix4(e.matrixWorld),this.union(Vo)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Vn),Vn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Sr),Go.subVectors(this.max,Sr),Ns.subVectors(e.a,Sr),Ds.subVectors(e.b,Sr),Us.subVectors(e.c,Sr),Di.subVectors(Ds,Ns),Ui.subVectors(Us,Ds),Qi.subVectors(Ns,Us);let t=[0,-Di.z,Di.y,0,-Ui.z,Ui.y,0,-Qi.z,Qi.y,Di.z,0,-Di.x,Ui.z,0,-Ui.x,Qi.z,0,-Qi.x,-Di.y,Di.x,0,-Ui.y,Ui.x,0,-Qi.y,Qi.x,0];return!Ec(t,Ns,Ds,Us,Go)||(t=[1,0,0,0,1,0,0,0,1],!Ec(t,Ns,Ds,Us,Go))?!1:(Wo.crossVectors(Di,Ui),t=[Wo.x,Wo.y,Wo.z],Ec(t,Ns,Ds,Us,Go))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Vn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Vn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(_i[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),_i[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),_i[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),_i[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),_i[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),_i[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),_i[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),_i[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(_i),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},_i=[new B,new B,new B,new B,new B,new B,new B,new B],Vn=new B,Vo=new Rn,Ns=new B,Ds=new B,Us=new B,Di=new B,Ui=new B,Qi=new B,Sr=new B,Go=new B,Wo=new B,es=new B;function Ec(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){es.fromArray(i,r);let a=s.x*Math.abs(es.x)+s.y*Math.abs(es.y)+s.z*Math.abs(es.z),l=e.dot(es),c=t.dot(es),h=n.dot(es);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Xt=new B,Xo=new xe,Hm=0,Nt=class extends Xn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Hm++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Sh,this.updateRanges=[],this.gpuType=Ln,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Xo.fromBufferAttribute(this,t),Xo.applyMatrix3(e),this.setXY(t,Xo.x,Xo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.applyMatrix3(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.applyMatrix4(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.applyNormalMatrix(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Xt.fromBufferAttribute(this,t),Xt.transformDirection(e),this.setXYZ(t,Xt.x,Xt.y,Xt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Gn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=bt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Gn(t,this.array)),t}setX(e,t){return this.normalized&&(t=bt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Gn(t,this.array)),t}setY(e,t){return this.normalized&&(t=bt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Gn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=bt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Gn(t,this.array)),t}setW(e,t){return this.normalized&&(t=bt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=bt(t,this.array),n=bt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=bt(t,this.array),n=bt(n,this.array),s=bt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=bt(t,this.array),n=bt(n,this.array),s=bt(s,this.array),r=bt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}};var kr=class extends Nt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var zr=class extends Nt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var ht=class extends Nt{constructor(e,t,n){super(new Float32Array(e),t,n)}},Vm=new Rn,wr=new B,Ac=new B,$t=class{constructor(e=new B,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Vm.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;wr.subVectors(e,this.center);let t=wr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(wr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ac.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(wr.copy(e.center).add(Ac)),this.expandByPoint(wr.copy(e.center).sub(Ac))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Gm=0,Un=new et,Cc=new Dt,Fs=new B,An=new Rn,Tr=new Rn,en=new B,Et=class i extends Xn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Gm++}),this.uuid=On(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(fm(e)?zr:kr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new tt().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Un.makeRotationFromQuaternion(e),this.applyMatrix4(Un),this}rotateX(e){return Un.makeRotationX(e),this.applyMatrix4(Un),this}rotateY(e){return Un.makeRotationY(e),this.applyMatrix4(Un),this}rotateZ(e){return Un.makeRotationZ(e),this.applyMatrix4(Un),this}translate(e,t,n){return Un.makeTranslation(e,t,n),this.applyMatrix4(Un),this}scale(e,t,n){return Un.makeScale(e,t,n),this.applyMatrix4(Un),this}lookAt(e){return Cc.lookAt(e),Cc.updateMatrix(),this.applyMatrix4(Cc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Fs).negate(),this.translate(Fs.x,Fs.y,Fs.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ht(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&$e("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Rn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){je("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];An.setFromBufferAttribute(r),this.morphTargetsRelative?(en.addVectors(this.boundingBox.min,An.min),this.boundingBox.expandByPoint(en),en.addVectors(this.boundingBox.max,An.max),this.boundingBox.expandByPoint(en)):(this.boundingBox.expandByPoint(An.min),this.boundingBox.expandByPoint(An.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&je('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new $t);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){je("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(e){let n=this.boundingSphere.center;if(An.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Tr.setFromBufferAttribute(a),this.morphTargetsRelative?(en.addVectors(An.min,Tr.min),An.expandByPoint(en),en.addVectors(An.max,Tr.max),An.expandByPoint(en)):(An.expandByPoint(Tr.min),An.expandByPoint(Tr.max))}An.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)en.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(en));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)en.fromBufferAttribute(a,c),l&&(Fs.fromBufferAttribute(e,c),en.add(Fs)),s=Math.max(s,n.distanceToSquared(en))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&je('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){je("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Nt(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],l=[];for(let _=0;_<n.count;_++)a[_]=new B,l[_]=new B;let c=new B,h=new B,u=new B,d=new xe,f=new xe,m=new xe,y=new B,p=new B;function g(_,w,N){c.fromBufferAttribute(n,_),h.fromBufferAttribute(n,w),u.fromBufferAttribute(n,N),d.fromBufferAttribute(r,_),f.fromBufferAttribute(r,w),m.fromBufferAttribute(r,N),h.sub(c),u.sub(c),f.sub(d),m.sub(d);let R=1/(f.x*m.y-m.x*f.y);isFinite(R)&&(y.copy(h).multiplyScalar(m.y).addScaledVector(u,-f.y).multiplyScalar(R),p.copy(u).multiplyScalar(f.x).addScaledVector(h,-m.x).multiplyScalar(R),a[_].add(y),a[w].add(y),a[N].add(y),l[_].add(p),l[w].add(p),l[N].add(p))}let b=this.groups;b.length===0&&(b=[{start:0,count:e.count}]);for(let _=0,w=b.length;_<w;++_){let N=b[_],R=N.start,C=N.count;for(let O=R,P=R+C;O<P;O+=3)g(e.getX(O+0),e.getX(O+1),e.getX(O+2))}let A=new B,x=new B,S=new B,M=new B;function E(_){S.fromBufferAttribute(s,_),M.copy(S);let w=a[_];A.copy(w),A.sub(S.multiplyScalar(S.dot(w))).normalize(),x.crossVectors(M,w);let R=x.dot(l[_])<0?-1:1;o.setXYZW(_,A.x,A.y,A.z,R)}for(let _=0,w=b.length;_<w;++_){let N=b[_],R=N.start,C=N.count;for(let O=R,P=R+C;O<P;O+=3)E(e.getX(O+0)),E(e.getX(O+1)),E(e.getX(O+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Nt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new B,r=new B,o=new B,a=new B,l=new B,c=new B,h=new B,u=new B;if(e)for(let d=0,f=e.count;d<f;d+=3){let m=e.getX(d+0),y=e.getX(d+1),p=e.getX(d+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,y),o.fromBufferAttribute(t,p),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,m),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,p),a.add(h),l.add(h),c.add(h),n.setXYZ(m,a.x,a.y,a.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)en.fromBufferAttribute(e,t),en.normalize(),e.setXYZ(t,en.x,en.y,en.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,u=a.normalized,d=new c.constructor(l.length*h),f=0,m=0;for(let y=0,p=l.length;y<p;y++){a.isInterleavedBufferAttribute?f=l[y]*a.data.stride+a.offset:f=l[y]*h;for(let g=0;g<h;g++)d[m++]=c[f++]}return new Nt(d,h,u)}if(this.index===null)return $e("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,n);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=e(d,n);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ks=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Sh,this.updateRanges=[],this.version=0,this.uuid=On()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=On()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=On()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer)));let t={uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride};return t.usage=this.usage,t}},gn=new B,Zs=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)gn.fromBufferAttribute(this,t),gn.applyMatrix4(e),this.setXYZ(t,gn.x,gn.y,gn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)gn.fromBufferAttribute(this,t),gn.applyNormalMatrix(e),this.setXYZ(t,gn.x,gn.y,gn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)gn.fromBufferAttribute(this,t),gn.transformDirection(e),this.setXYZ(t,gn.x,gn.y,gn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Gn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=bt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=bt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=bt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=bt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=bt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Gn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Gn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Gn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Gn(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=bt(t,this.array),n=bt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=bt(t,this.array),n=bt(n,this.array),s=bt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=bt(t,this.array),n=bt(n,this.array),s=bt(s,this.array),r=bt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Fr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Nt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Fr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Rc=new B,Wm=new B,Xm=new tt,Cn=class{constructor(e=new B(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Rc.subVectors(n,t).cross(Wm.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Rc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Xm.getNormalMatrix(e),s=this.coplanarPoint(Rc).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},qm=0,yn=class extends Xn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:qm++}),this.uuid=On(),this.name="",this.type="Material",this.blending=hr,this.side=ci,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=oh,this.blendDst=ah,this.blendEquation=ps,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new qe(0,0,0),this.blendAlpha=0,this.depthFunc=Vs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=tf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=fa,this.stencilZFail=fa,this.stencilZPass=fa,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){$e(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){$e(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new qe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new Cn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new xe().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new xe().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var xi=new B,Ic=new B,qo=new B,Yo=new B,si=class{constructor(e=new B,t=new B(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,xi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=xi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(xi.copy(this.origin).addScaledVector(this.direction,t),xi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Ic.copy(e).add(t).multiplyScalar(.5),qo.copy(t).sub(e).normalize(),Yo.copy(this.origin).sub(Ic);let r=e.distanceTo(t)*.5,o=-this.direction.dot(qo),a=Yo.dot(this.direction),l=-Yo.dot(qo),c=Yo.lengthSq(),h=Math.abs(1-o*o),u,d,f,m;if(h>0)if(u=o*l-a,d=o*a-l,m=r*h,u>=0)if(d>=-m)if(d<=m){let y=1/h;u*=y,d*=y,f=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d<=-m?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=m?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Ic).addScaledVector(qo,d),f}intersectSphere(e,t){if(e.radius<0)return null;xi.subVectors(e.center,this.origin);let n=xi.dot(this.direction),s=xi.dot(xi)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,o=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,o=(e.min.y-d.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(a=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,xi)!==null}intersectTriangle(e,t,n,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,u=e.x-o.x,d=e.y-o.y,f=e.z-o.z,m=t.x-o.x,y=t.y-o.y,p=t.z-o.z,g=n.x-o.x,b=n.y-o.y,A=n.z-o.z,x=Math.abs(l),S=Math.abs(c),M=Math.abs(h),E,_,w,N,R,C,O,P,U,X,G,Z;if(x>=S&&x>=M?(w=l,C=u,U=m,Z=g,l>=0?(E=c,_=h,N=d,R=f,O=y,P=p,X=b,G=A):(E=h,_=c,N=f,R=d,O=p,P=y,X=A,G=b)):S>=M?(w=c,C=d,U=y,Z=b,c>=0?(E=h,_=l,N=f,R=u,O=p,P=m,X=A,G=g):(E=l,_=h,N=u,R=f,O=m,P=p,X=g,G=A)):(w=h,C=f,U=p,Z=A,h>=0?(E=l,_=c,N=u,R=d,O=m,P=y,X=g,G=b):(E=c,_=l,N=d,R=u,O=y,P=m,X=b,G=g)),w===0)return null;let W=E/w,V=_/w,ee=1/w,ge=N-W*C,ve=R-V*C,Re=O-W*U,Le=P-V*U,Fe=X-W*Z,re=G-V*Z,L=Fe*Le-re*Re,le=ge*re-ve*Fe,F=Re*ve-Le*ge;if(s){if(L<0||le<0||F<0)return null}else if((L<0||le<0||F<0)&&(L>0||le>0||F>0))return null;let H=L+le+F;if(H===0)return null;let Q=ee*(L*C+le*U+F*Z);return(H>0?Q<0:Q>0)?null:this.at(Q/H,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Kt=class extends yn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new qe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ii,this.combine=Ya,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Zu=new et,ts=new si,$o=new $t,Ju=new B,Ko=new B,Zo=new B,Jo=new B,Pc=new B,jo=new B,ju=new B,Qo=new B,Ht=class extends Dt{constructor(e=new Et,t=new Kt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){jo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(Pc.fromBufferAttribute(u,e),o?jo.addScaledVector(Pc,h):jo.addScaledVector(Pc.sub(t),h))}t.add(jo)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),$o.copy(n.boundingSphere),$o.applyMatrix4(r),ts.copy(e.ray).recast(e.near),!($o.containsPoint(ts.origin)===!1&&(ts.intersectSphere($o,Ju)===null||ts.origin.distanceToSquared(Ju)>(e.far-e.near)**2))&&(Zu.copy(r).invert(),ts.copy(e.ray).applyMatrix4(Zu),!(n.boundingBox!==null&&ts.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ts)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,y=d.length;m<y;m++){let p=d[m],g=o[p.materialIndex],b=Math.max(p.start,f.start),A=Math.min(a.count,Math.min(p.start+p.count,f.start+f.count));for(let x=b,S=A;x<S;x+=3){let M=a.getX(x),E=a.getX(x+1),_=a.getX(x+2);s=ea(this,g,e,n,c,h,u,M,E,_),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let m=Math.max(0,f.start),y=Math.min(a.count,f.start+f.count);for(let p=m,g=y;p<g;p+=3){let b=a.getX(p),A=a.getX(p+1),x=a.getX(p+2);s=ea(this,o,e,n,c,h,u,b,A,x),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let m=0,y=d.length;m<y;m++){let p=d[m],g=o[p.materialIndex],b=Math.max(p.start,f.start),A=Math.min(l.count,Math.min(p.start+p.count,f.start+f.count));for(let x=b,S=A;x<S;x+=3){let M=x,E=x+1,_=x+2;s=ea(this,g,e,n,c,h,u,M,E,_),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let m=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let p=m,g=y;p<g;p+=3){let b=p,A=p+1,x=p+2;s=ea(this,o,e,n,c,h,u,b,A,x),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}};function Ym(i,e,t,n,s,r,o,a){let l;if(e.side===ln?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,e.side===ci,a),l===null)return null;Qo.copy(a),Qo.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Qo);return c<t.near||c>t.far?null:{distance:c,point:Qo.clone(),object:i}}function ea(i,e,t,n,s,r,o,a,l,c){i.getVertexPosition(a,Ko),i.getVertexPosition(l,Zo),i.getVertexPosition(c,Jo);let h=Ym(i,e,t,n,Ko,Zo,Jo,ju);if(h){let u=new B;Bi.getBarycoord(ju,Ko,Zo,Jo,u),s&&(h.uv=Bi.getInterpolatedAttribute(s,a,l,c,u,new xe)),r&&(h.uv1=Bi.getInterpolatedAttribute(r,a,l,c,u,new xe)),o&&(h.normal=Bi.getInterpolatedAttribute(o,a,l,c,u,new B),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new B,materialIndex:0};Bi.getNormal(Ko,Zo,Jo,d.normal),h.face=d,h.barycoord=u}return h}var Er=new Mt,Qu=new Mt,ed=new Mt,$m=new Mt,td=new et,ta=new B,Lc=new $t,nd=new et,Nc=new si,Hr=class extends Ht{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=zc,this.bindMatrix=new et,this.bindMatrixInverse=new et,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Rn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,ta),this.boundingBox.expandByPoint(ta)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new $t),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,ta),this.boundingSphere.expandByPoint(ta)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Lc.copy(this.boundingSphere),Lc.applyMatrix4(s),e.ray.intersectsSphere(Lc)!==!1&&(nd.copy(s).invert(),Nc.copy(e.ray).applyMatrix4(nd),!(this.boundingBox!==null&&Nc.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Nc)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Mt,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===zc?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Jd?this.bindMatrixInverse.copy(this.bindMatrix).invert():$e("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;Qu.fromBufferAttribute(s.attributes.skinIndex,e),ed.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(Er.copy(t),t.set(0,0,0,0)):(Er.set(...t,1),t.set(0,0,0)),Er.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let o=ed.getComponent(r);if(o!==0){let a=Qu.getComponent(r);td.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector($m.copy(Er).applyMatrix4(td),o)}}return t.isVector4&&(t.w=Er.w),t.applyMatrix4(this.bindMatrixInverse)}},Js=class extends Dt{constructor(){super(),this.isBone=!0,this.type="Bone"}},ri=class extends nn{constructor(e=null,t=1,n=1,s,r,o,a,l,c=kt,h=kt,u,d){super(null,o,a,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},id=new et,Km=new et,Vr=class i{constructor(e=[],t=[]){this.uuid=On(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){$e("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new et)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new et;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:Km;id.multiplyMatrices(a,t[r]),id.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new ri(t,e,e,fn,Ln);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],o=t[r];o===void 0&&($e("Skeleton: No bone found with UUID:",r),o=new Js),this.bones.push(o),this.boneInverses.push(new et().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let o=t[s];e.bones.push(o.uuid);let a=n[s];e.boneInverses.push(a.toArray())}return e}},sn=class extends Nt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Os=new et,sd=new et,na=[],rd=new Rn,Zm=new et,Ar=new Ht,Cr=new $t,rn=class extends Ht{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new sn(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Zm)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Rn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Os),rd.copy(e.boundingBox).applyMatrix4(Os),this.boundingBox.union(rd)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new $t),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Os),Cr.copy(e.boundingSphere).applyMatrix4(Os),this.boundingSphere.union(Cr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Ar.geometry=this.geometry,Ar.material=this.material,Ar.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Cr.copy(this.boundingSphere),Cr.applyMatrix4(n),e.ray.intersectsSphere(Cr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Os),sd.multiplyMatrices(n,Os),Ar.matrixWorld=sd,Ar.raycast(e,na);for(let o=0,a=na.length;o<a;o++){let l=na[o];l.instanceId=r,l.object=this,t.push(l)}na.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new sn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ri(new Float32Array(s*this.count),s,this.count,pr,Ln));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},ns=new $t,Jm=new xe(.5,.5),ia=new B,js=class{constructor(e=new Cn,t=new Cn,n=new Cn,s=new Cn,r=new Cn,o=new Cn){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Wn,n=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],m=r[8],y=r[9],p=r[10],g=r[11],b=r[12],A=r[13],x=r[14],S=r[15];if(s[0].setComponents(c-o,f-h,g-m,S-b).normalize(),s[1].setComponents(c+o,f+h,g+m,S+b).normalize(),s[2].setComponents(c+a,f+u,g+y,S+A).normalize(),s[3].setComponents(c-a,f-u,g-y,S-A).normalize(),n)s[4].setComponents(l,d,p,x).normalize(),s[5].setComponents(c-l,f-d,g-p,S-x).normalize();else if(s[4].setComponents(c-l,f-d,g-p,S-x).normalize(),t===Wn)s[5].setComponents(c+l,f+d,g+p,S+x).normalize();else if(t===Gs)s[5].setComponents(l,d,p,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ns.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ns.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ns)}intersectsSprite(e){ns.center.set(0,0,0);let t=Jm.distanceTo(e.center);return ns.radius=.7071067811865476+t,ns.applyMatrix4(e.matrixWorld),this.intersectsSphere(ns)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(ia.x=s.normal.x>0?e.max.x:e.min.x,ia.y=s.normal.y>0?e.max.y:e.min.y,ia.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(ia)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Qs=class extends yn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new qe(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Ta=new B,Ea=new B,od=new et,Rr=new si,sa=new $t,Dc=new B,ad=new B,ls=class extends Dt{constructor(e=new Et,t=new Qs){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Ta.fromBufferAttribute(t,s-1),Ea.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Ta.distanceTo(Ea);e.setAttribute("lineDistance",new ht(n,1))}else $e("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),sa.copy(n.boundingSphere),sa.applyMatrix4(s),sa.radius+=r,e.ray.intersectsSphere(sa)===!1)return;od.copy(s).invert(),Rr.copy(e.ray).applyMatrix4(od);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let f=Math.max(0,o.start),m=Math.min(h.count,o.start+o.count);for(let y=f,p=m-1;y<p;y+=c){let g=h.getX(y),b=h.getX(y+1),A=ra(this,e,Rr,l,g,b,y);A&&t.push(A)}if(this.isLineLoop){let y=h.getX(m-1),p=h.getX(f),g=ra(this,e,Rr,l,y,p,m-1);g&&t.push(g)}}else{let f=Math.max(0,o.start),m=Math.min(d.count,o.start+o.count);for(let y=f,p=m-1;y<p;y+=c){let g=ra(this,e,Rr,l,y,y+1,y);g&&t.push(g)}if(this.isLineLoop){let y=ra(this,e,Rr,l,m-1,f,m-1);y&&t.push(y)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function ra(i,e,t,n,s,r,o){let a=i.geometry.attributes.position;if(Ta.fromBufferAttribute(a,s),Ea.fromBufferAttribute(a,r),t.distanceSqToSegment(Ta,Ea,Dc,ad)>n)return;Dc.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Dc);if(!(c<e.near||c>e.far))return{distance:c,point:ad.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var ld=new B,cd=new B,Gr=class extends ls{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)ld.fromBufferAttribute(t,s),cd.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+ld.distanceTo(cd);e.setAttribute("lineDistance",new ht(n,1))}else $e("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Wr=class extends ls{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},er=class extends yn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new qe(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},hd=new et,Xc=new si,oa=new $t,aa=new B,Xr=class extends Dt{constructor(e=new Et,t=new er){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),oa.copy(n.boundingSphere),oa.applyMatrix4(s),oa.radius+=r,e.ray.intersectsSphere(oa)===!1)return;hd.copy(s).invert(),Xc.copy(e.ray).applyMatrix4(hd);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,o.start),f=Math.min(c.count,o.start+o.count);for(let m=d,y=f;m<y;m++){let p=c.getX(m);aa.fromBufferAttribute(u,p),ud(aa,p,l,s,e,t,this)}}else{let d=Math.max(0,o.start),f=Math.min(u.count,o.start+o.count);for(let m=d,y=f;m<y;m++)aa.fromBufferAttribute(u,m),ud(aa,m,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function ud(i,e,t,n,s,r,o){let a=Xc.distanceSqToPoint(i);if(a<t){let l=new B;Xc.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var qr=class extends nn{constructor(e=[],t=Wi,n,s,r,o,a,l,c,h){super(e,t,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}};var Hi=class extends nn{constructor(e,t,n=Kn,s,r,o,a=kt,l=kt,c,h=ni,u=1){if(h!==ni&&h!==Xi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new qs(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Aa=class extends Hi{constructor(e,t=Kn,n=Wi,s,r,o=kt,a=kt,l,c=ni){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,n,s,r,o,a,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Yr=class extends nn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Vi=class i extends Et{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],d=0,f=0;m("z","y","x",-1,-1,n,t,e,o,r,0),m("z","y","x",1,-1,n,t,-e,o,r,1),m("x","z","y",1,1,e,n,t,s,o,2),m("x","z","y",1,-1,e,n,-t,s,o,3),m("x","y","z",1,-1,e,t,n,s,r,4),m("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new ht(c,3)),this.setAttribute("normal",new ht(h,3)),this.setAttribute("uv",new ht(u,2));function m(y,p,g,b,A,x,S,M,E,_,w){let N=x/E,R=S/_,C=x/2,O=S/2,P=M/2,U=E+1,X=_+1,G=0,Z=0,W=new B;for(let V=0;V<X;V++){let ee=V*R-O;for(let ge=0;ge<U;ge++){let ve=ge*N-C;W[y]=ve*b,W[p]=ee*A,W[g]=P,c.push(W.x,W.y,W.z),W[y]=0,W[p]=0,W[g]=M>0?1:-1,h.push(W.x,W.y,W.z),u.push(ge/E),u.push(1-V/_),G+=1}}for(let V=0;V<_;V++)for(let ee=0;ee<E;ee++){let ge=d+ee+U*V,ve=d+ee+U*(V+1),Re=d+(ee+1)+U*(V+1),Le=d+(ee+1)+U*V;l.push(ge,ve,Le),l.push(ve,Re,Le),Z+=6}a.addGroup(f,Z,w),f+=Z,d+=G}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var $r=class i extends Et{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],o=[],a=[],l=[],c=new B,h=new xe;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){let f=n+u/t*s;c.x=e*Math.cos(f),c.y=e*Math.sin(f),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[d]/e+1)/2,h.y=(o[d+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new ht(o,3)),this.setAttribute("normal",new ht(a,3)),this.setAttribute("uv",new ht(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},tr=class i extends Et{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],m=0,y=[],p=n/2,g=0;b(),o===!1&&(e>0&&A(!0),t>0&&A(!1)),this.setIndex(h),this.setAttribute("position",new ht(u,3)),this.setAttribute("normal",new ht(d,3)),this.setAttribute("uv",new ht(f,2));function b(){let x=new B,S=new B,M=0,E=(t-e)/n;for(let _=0;_<=r;_++){let w=[],N=_/r,R=N*(t-e)+e;for(let C=0;C<=s;C++){let O=C/s,P=O*l+a,U=Math.sin(P),X=Math.cos(P);S.x=R*U,S.y=-N*n+p,S.z=R*X,u.push(S.x,S.y,S.z),x.set(U,E,X).normalize(),d.push(x.x,x.y,x.z),f.push(O,1-N),w.push(m++)}y.push(w)}for(let _=0;_<s;_++)for(let w=0;w<r;w++){let N=y[w][_],R=y[w+1][_],C=y[w+1][_+1],O=y[w][_+1];(e>0||w!==0)&&(h.push(N,R,O),M+=3),(t>0||w!==r-1)&&(h.push(R,C,O),M+=3)}c.addGroup(g,M,0),g+=M}function A(x){let S=m,M=new xe,E=new B,_=0,w=x===!0?e:t,N=x===!0?1:-1;for(let C=1;C<=s;C++)u.push(0,p*N,0),d.push(0,N,0),f.push(.5,.5),m++;let R=m;for(let C=0;C<=s;C++){let P=C/s*l+a,U=Math.cos(P),X=Math.sin(P);E.x=w*X,E.y=p*N,E.z=w*U,u.push(E.x,E.y,E.z),d.push(0,N,0),M.x=U*.5+.5,M.y=X*.5*N+.5,f.push(M.x,M.y),m++}for(let C=0;C<s;C++){let O=S+C,P=R+C;x===!0?h.push(P,P+1,O):h.push(P+1,P,O),_+=3}c.addGroup(g,_,x===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Ca=class i extends Et{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],o=[];a(s),c(n),h(),this.setAttribute("position",new ht(r,3)),this.setAttribute("normal",new ht(r.slice(),3)),this.setAttribute("uv",new ht(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(b){let A=new B,x=new B,S=new B;for(let M=0;M<t.length;M+=3)f(t[M+0],A),f(t[M+1],x),f(t[M+2],S),l(A,x,S,b)}function l(b,A,x,S){let M=S+1,E=[];for(let _=0;_<=M;_++){E[_]=[];let w=b.clone().lerp(x,_/M),N=A.clone().lerp(x,_/M),R=M-_;for(let C=0;C<=R;C++)C===0&&_===M?E[_][C]=w:E[_][C]=w.clone().lerp(N,C/R)}for(let _=0;_<M;_++)for(let w=0;w<2*(M-_)-1;w++){let N=Math.floor(w/2);w%2===0?(d(E[_][N+1]),d(E[_+1][N]),d(E[_][N])):(d(E[_][N+1]),d(E[_+1][N+1]),d(E[_+1][N]))}}function c(b){let A=new B;for(let x=0;x<r.length;x+=3)A.x=r[x+0],A.y=r[x+1],A.z=r[x+2],A.normalize().multiplyScalar(b),r[x+0]=A.x,r[x+1]=A.y,r[x+2]=A.z}function h(){let b=new B;for(let A=0;A<r.length;A+=3){b.x=r[A+0],b.y=r[A+1],b.z=r[A+2];let x=p(b)/2/Math.PI+.5,S=g(b)/Math.PI+.5;o.push(x,1-S)}m(),u()}function u(){for(let b=0;b<o.length;b+=6){let A=o[b+0],x=o[b+2],S=o[b+4],M=Math.max(A,x,S),E=Math.min(A,x,S);M>.9&&E<.1&&(A<.2&&(o[b+0]+=1),x<.2&&(o[b+2]+=1),S<.2&&(o[b+4]+=1))}}function d(b){r.push(b.x,b.y,b.z)}function f(b,A){let x=b*3;A.x=e[x+0],A.y=e[x+1],A.z=e[x+2]}function m(){let b=new B,A=new B,x=new B,S=new B,M=new xe,E=new xe,_=new xe;for(let w=0,N=0;w<r.length;w+=9,N+=6){b.set(r[w+0],r[w+1],r[w+2]),A.set(r[w+3],r[w+4],r[w+5]),x.set(r[w+6],r[w+7],r[w+8]),M.set(o[N+0],o[N+1]),E.set(o[N+2],o[N+3]),_.set(o[N+4],o[N+5]),S.copy(b).add(A).add(x).divideScalar(3);let R=p(S);y(M,N+0,b,R),y(E,N+2,A,R),y(_,N+4,x,R)}}function y(b,A,x,S){S<0&&b.x===1&&(o[A]=b.x-1),x.x===0&&x.z===0&&(o[A]=S/2/Math.PI+.5)}function p(b){return Math.atan2(b.z,-b.x)}function g(b){return Math.atan2(-b.y,Math.sqrt(b.x*b.x+b.z*b.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}};var In=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){$e("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);let h=n[s],d=n[s+1]-h,f=(o-h)/d;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=t||(o.isVector2?new xe:new B);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new B,s=[],r=[],o=[],a=new B,l=new et;for(let f=0;f<=e;f++){let m=f/e;s[f]=this.getTangentAt(m,new B)}r[0]=new B,o[0]=new B;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();let m=Math.acos(st(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(a,m))}o[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(st(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(f=-f);for(let m=1;m<=e;m++)r[m].applyMatrix4(l.makeRotationAxis(s[m],f*m)),o[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},nr=class extends In{constructor(e=0,t=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(e,t=new xe){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Ra=class extends nr{constructor(e,t,n,s,r,o){super(e,t,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Eh(){let i=0,e=0,t=0,n=0;function s(r,o,a,l){i=r,e=a,t=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let d=(o-r)/c-(a-r)/(c+h)+(a-o)/h,f=(a-o)/h-(l-o)/(h+u)+(l-a)/u;d*=h,f*=h,s(o,a,d,f)},calc:function(r){let o=r*r,a=o*r;return i+e*r+t*o+n*a}}}var dd=new B,fd=new B,Uc=new Eh,Fc=new Eh,Oc=new Eh,Ia=class extends In{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new B){let n=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(fd.subVectors(s[0],s[1]).add(s[0]),c=fd);let u=s[a%r],d=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(dd.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=dd),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(u),f),y=Math.pow(u.distanceToSquared(d),f),p=Math.pow(d.distanceToSquared(h),f);y<1e-4&&(y=1),m<1e-4&&(m=y),p<1e-4&&(p=y),Uc.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,m,y,p),Fc.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,m,y,p),Oc.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,m,y,p)}else this.curveType==="catmullrom"&&(Uc.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Fc.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),Oc.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Uc.calc(l),Fc.calc(l),Oc.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new B().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function pd(i,e,t,n,s){let r=(n-e)*.5,o=(s-t)*.5,a=i*i,l=i*a;return(2*t-2*n+r+o)*l+(-3*t+3*n-2*r-o)*a+r*i+t}function jm(i,e){let t=1-i;return t*t*e}function Qm(i,e){return 2*(1-i)*i*e}function eg(i,e){return i*i*e}function Nr(i,e,t,n){return jm(i,e)+Qm(i,t)+eg(i,n)}function tg(i,e){let t=1-i;return t*t*t*e}function ng(i,e){let t=1-i;return 3*t*t*i*e}function ig(i,e){return 3*(1-i)*i*i*e}function sg(i,e){return i*i*i*e}function Dr(i,e,t,n,s){return tg(i,e)+ng(i,t)+ig(i,n)+sg(i,s)}var Kr=class extends In{constructor(e=new xe,t=new xe,n=new xe,s=new xe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new xe){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Dr(e,s.x,r.x,o.x,a.x),Dr(e,s.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Pa=class extends In{constructor(e=new B,t=new B,n=new B,s=new B){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new B){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Dr(e,s.x,r.x,o.x,a.x),Dr(e,s.y,r.y,o.y,a.y),Dr(e,s.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Zr=class extends In{constructor(e=new xe,t=new xe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new xe){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new xe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},La=class extends In{constructor(e=new B,t=new B){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new B){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new B){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Jr=class extends In{constructor(e=new xe,t=new xe,n=new xe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new xe){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(Nr(e,s.x,r.x,o.x),Nr(e,s.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Na=class extends In{constructor(e=new B,t=new B,n=new B){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new B){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(Nr(e,s.x,r.x,o.x),Nr(e,s.y,r.y,o.y),Nr(e,s.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},jr=class extends In{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new xe){let n=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(pd(a,l.x,c.x,h.x,u.x),pd(a,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new xe().fromArray(s))}return this}},qc=Object.freeze({__proto__:null,ArcCurve:Ra,CatmullRomCurve3:Ia,CubicBezierCurve:Kr,CubicBezierCurve3:Pa,EllipseCurve:nr,LineCurve:Zr,LineCurve3:La,QuadraticBezierCurve:Jr,QuadraticBezierCurve3:Na,SplineCurve:jr}),Da=class extends In{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new qc[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,l=o.getPoints(a);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new qc[s.type]().fromJSON(s))}return this}},Qr=class extends Da{constructor(e){super(),this.type="Path",this.currentPoint=new xe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Zr(this.currentPoint.clone(),new xe(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new Jr(this.currentPoint.clone(),new xe(e,t),new xe(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,o){let a=new Kr(this.currentPoint.clone(),new xe(e,t),new xe(n,s),new xe(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new jr(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,o){let a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+a,t+l,n,s,r,o),this}absarc(e,t,n,s,r,o){return this.absellipse(e,t,n,n,s,r,o),this}ellipse(e,t,n,s,r,o,a,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,s,r,o,a,l),this}absellipse(e,t,n,s,r,o,a,l){let c=new nr(e,t,n,s,r,o,a,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},ir=class extends Qr{constructor(e){super(e),this.uuid=On(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(new Qr().fromJSON(s))}return this}};function rg(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=pf(i,0,s,t,!0),o=[];if(!r||r.next===r.prev)return o;let a,l,c;if(n&&(r=hg(i,e,r,t)),i.length>80*t){a=i[0],l=i[1];let h=a,u=l;for(let d=t;d<s;d+=t){let f=i[d],m=i[d+1];f<a&&(a=f),m<l&&(l=m),f>h&&(h=f),m>u&&(u=m)}c=Math.max(h-a,u-l),c=c!==0?32767/c:0}return eo(r,o,t,a,l,c,0),o}function pf(i,e,t,n,s){let r;if(s===bg(i,e,t,n)>0)for(let o=e;o<t;o+=n)r=md(o/n|0,i[o],i[o+1],r);else for(let o=t-n;o>=e;o-=n)r=md(o/n|0,i[o],i[o+1],r);return r&&sr(r,r.next)&&(no(r),r=r.next),r}function cs(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(sr(t,t.next)||Bt(t.prev,t,t.next)===0)){if(no(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function eo(i,e,t,n,s,r,o){if(!i)return;!o&&r&&mg(i,n,s,r);let a=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?ag(i,n,s,r):og(i)){e.push(l.i,i.i,c.i),no(i),i=c.next,a=c.next;continue}if(i=c,i===a){o?o===1?(i=lg(cs(i),e),eo(i,e,t,n,s,r,2)):o===2&&cg(i,e,t,n,s,r):eo(cs(i),e,t,n,s,r,1);break}}}function og(i){let e=i.prev,t=i,n=i.next;if(Bt(e,t,n)>=0)return!1;let s=e.x,r=t.x,o=n.x,a=e.y,l=t.y,c=n.y,h=Math.min(s,r,o),u=Math.min(a,l,c),d=Math.max(s,r,o),f=Math.max(a,l,c),m=n.next;for(;m!==e;){if(m.x>=h&&m.x<=d&&m.y>=u&&m.y<=f&&Ir(s,a,r,l,o,c,m.x,m.y)&&Bt(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function ag(i,e,t,n){let s=i.prev,r=i,o=i.next;if(Bt(s,r,o)>=0)return!1;let a=s.x,l=r.x,c=o.x,h=s.y,u=r.y,d=o.y,f=Math.min(a,l,c),m=Math.min(h,u,d),y=Math.max(a,l,c),p=Math.max(h,u,d),g=Yc(f,m,e,t,n),b=Yc(y,p,e,t,n),A=i.prevZ,x=i.nextZ;for(;A&&A.z>=g&&x&&x.z<=b;){if(A.x>=f&&A.x<=y&&A.y>=m&&A.y<=p&&A!==s&&A!==o&&Ir(a,h,l,u,c,d,A.x,A.y)&&Bt(A.prev,A,A.next)>=0||(A=A.prevZ,x.x>=f&&x.x<=y&&x.y>=m&&x.y<=p&&x!==s&&x!==o&&Ir(a,h,l,u,c,d,x.x,x.y)&&Bt(x.prev,x,x.next)>=0))return!1;x=x.nextZ}for(;A&&A.z>=g;){if(A.x>=f&&A.x<=y&&A.y>=m&&A.y<=p&&A!==s&&A!==o&&Ir(a,h,l,u,c,d,A.x,A.y)&&Bt(A.prev,A,A.next)>=0)return!1;A=A.prevZ}for(;x&&x.z<=b;){if(x.x>=f&&x.x<=y&&x.y>=m&&x.y<=p&&x!==s&&x!==o&&Ir(a,h,l,u,c,d,x.x,x.y)&&Bt(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function lg(i,e){let t=i;do{let n=t.prev,s=t.next.next;!sr(n,s)&&gf(n,t,t.next,s)&&to(n,s)&&to(s,n)&&(e.push(n.i,t.i,s.i),no(t),no(t.next),t=i=s),t=t.next}while(t!==i);return cs(t)}function cg(i,e,t,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&xg(o,a)){let l=_f(o,a);o=cs(o,o.next),l=cs(l,l.next),eo(o,e,t,n,s,r,0),eo(l,e,t,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function hg(i,e,t,n){let s=[];for(let r=0,o=e.length;r<o;r++){let a=e[r]*n,l=r<o-1?e[r+1]*n:i.length,c=pf(i,a,l,n,!1);c===c.next&&(c.steiner=!0),s.push(_g(c))}s.sort(ug);for(let r=0;r<s.length;r++)t=dg(s[r],t);return t}function ug(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=n-s}return t}function dg(i,e){let t=fg(i,e);if(!t)return e;let n=_f(t,i);return cs(n,n.next),cs(t,t.next)}function fg(i,e){let t=e,n=i.x,s=i.y,r=-1/0,o;if(sr(i,t))return t;do{if(sr(i,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>r&&(r=u,o=t.x<t.next.x?t:t.next,u===n))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,l=o.x,c=o.y,h=1/0;t=o;do{if(n>=t.x&&t.x>=l&&n!==t.x&&mf(s<c?n:r,s,l,c,s<c?r:n,s,t.x,t.y)){let u=Math.abs(s-t.y)/(n-t.x);to(t,i)&&(u<h||u===h&&(t.x>o.x||t.x===o.x&&pg(o,t)))&&(o=t,h=u)}t=t.next}while(t!==a);return o}function pg(i,e){return Bt(i.prev,i,e.prev)<0&&Bt(e.next,i,i.next)<0}function mg(i,e,t,n){let s=i;do s.z===0&&(s.z=Yc(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,gg(s)}function gg(i){let e,t=1;do{let n=i,s;i=null;let r=null;for(e=0;n;){e++;let o=n,a=0;for(let c=0;c<t&&(a++,o=o.nextZ,!!o);c++);let l=t;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,t*=2}while(e>1);return i}function Yc(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function _g(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function mf(i,e,t,n,s,r,o,a){return(s-o)*(e-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(s-o)*(n-a)}function Ir(i,e,t,n,s,r,o,a){return!(i===o&&e===a)&&mf(i,e,t,n,s,r,o,a)}function xg(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!yg(i,e)&&(to(i,e)&&to(e,i)&&vg(i,e)&&(Bt(i.prev,i,e.prev)||Bt(i,e.prev,e))||sr(i,e)&&Bt(i.prev,i,i.next)>0&&Bt(e.prev,e,e.next)>0)}function Bt(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function sr(i,e){return i.x===e.x&&i.y===e.y}function gf(i,e,t,n){let s=ca(Bt(i,e,t)),r=ca(Bt(i,e,n)),o=ca(Bt(t,n,i)),a=ca(Bt(t,n,e));return!!(s!==r&&o!==a||s===0&&la(i,t,e)||r===0&&la(i,n,e)||o===0&&la(t,i,n)||a===0&&la(t,e,n))}function la(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function ca(i){return i>0?1:i<0?-1:0}function yg(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&gf(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function to(i,e){return Bt(i.prev,i,i.next)<0?Bt(i,e,i.next)>=0&&Bt(i,i.prev,e)>=0:Bt(i,e,i.prev)<0||Bt(i,i.next,e)<0}function vg(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function _f(i,e){let t=$c(i.i,i.x,i.y),n=$c(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function md(i,e,t,n){let s=$c(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function no(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function $c(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function bg(i,e,t,n){let s=0;for(let r=e,o=t-n;r<t;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var Kc=class{static triangulate(e,t,n=2){return rg(e,t,n)}},is=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];gd(e),_d(n,e);let o=e.length;t.forEach(gd);for(let l=0;l<t.length;l++)s.push(o),o+=t[l].length,_d(n,t[l]);let a=Kc.triangulate(n,s);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}};function gd(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function _d(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var io=class i extends Et{constructor(e=new ir([new xe(.5,.5),new xe(-.5,.5),new xe(-.5,-.5),new xe(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,s=[],r=[];for(let a=0,l=e.length;a<l;a++){let c=e[a];o(c)}this.setAttribute("position",new ht(s,3)),this.setAttribute("uv",new ht(r,2)),this.computeVertexNormals();function o(a){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1,d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,m=t.bevelSize!==void 0?t.bevelSize:f-.1,y=t.bevelOffset!==void 0?t.bevelOffset:0,p=t.bevelSegments!==void 0?t.bevelSegments:3,g=t.extrudePath,b=t.UVGenerator!==void 0?t.UVGenerator:Mg,A,x=!1,S,M,E,_;if(g){A=g.getSpacedPoints(h),x=!0,d=!1;let D=g.isCatmullRomCurve3?g.closed:!1;S=g.computeFrenetFrames(h,D),M=new B,E=new B,_=new B}d||(p=0,f=0,m=0,y=0);let w=a.extractPoints(c),N=w.shape,R=w.holes;if(!is.isClockWise(N)){N=N.reverse();for(let D=0,z=R.length;D<z;D++){let J=R[D];is.isClockWise(J)&&(R[D]=J.reverse())}}function O(D){let J=10000000000000001e-36,te=D[0];for(let ce=1;ce<=D.length;ce++){let oe=ce%D.length,fe=D[oe],pe=fe.x-te.x,Ie=fe.y-te.y,k=pe*pe+Ie*Ie,Me=Math.max(Math.abs(fe.x),Math.abs(fe.y),Math.abs(te.x),Math.abs(te.y)),Ve=J*Me*Me;if(k<=Ve){D.splice(oe,1),ce--;continue}te=fe}}O(N),R.forEach(O);let P=R.length,U=N;for(let D=0;D<P;D++){let z=R[D];N=N.concat(z)}function X(D,z,J){return z||je("ExtrudeGeometry: vec does not exist"),D.clone().addScaledVector(z,J)}let G=N.length;function Z(D,z,J){let te,ce,oe,fe=D.x-z.x,pe=D.y-z.y,Ie=J.x-D.x,k=J.y-D.y,Me=fe*fe+pe*pe,Ve=fe*k-pe*Ie;if(Math.abs(Ve)>Number.EPSILON){let I=Math.sqrt(Me),v=Math.sqrt(Ie*Ie+k*k),K=z.x-pe/I,j=z.y+fe/I,se=J.x-k/v,_e=J.y+Ie/v,ye=((se-K)*k-(_e-j)*Ie)/(fe*k-pe*Ie);te=K+fe*ye-D.x,ce=j+pe*ye-D.y;let q=te*te+ce*ce;if(q<=2)return new xe(te,ce);oe=Math.sqrt(q/2)}else{let I=!1;fe>Number.EPSILON?Ie>Number.EPSILON&&(I=!0):fe<-Number.EPSILON?Ie<-Number.EPSILON&&(I=!0):Math.sign(pe)===Math.sign(k)&&(I=!0),I?(te=-pe,ce=fe,oe=Math.sqrt(Me)):(te=fe,ce=pe,oe=Math.sqrt(Me/2))}return new xe(te/oe,ce/oe)}let W=[];for(let D=0,z=U.length,J=z-1,te=D+1;D<z;D++,J++,te++)J===z&&(J=0),te===z&&(te=0),W[D]=Z(U[D],U[J],U[te]);let V=[],ee,ge=W.concat();for(let D=0,z=P;D<z;D++){let J=R[D];ee=[];for(let te=0,ce=J.length,oe=ce-1,fe=te+1;te<ce;te++,oe++,fe++)oe===ce&&(oe=0),fe===ce&&(fe=0),ee[te]=Z(J[te],J[oe],J[fe]);V.push(ee),ge=ge.concat(ee)}let ve;if(p===0)ve=is.triangulateShape(U,R);else{let D=[],z=[];for(let J=0;J<p;J++){let te=J/p,ce=f*Math.cos(te*Math.PI/2),oe=m*Math.sin(te*Math.PI/2)+y;for(let fe=0,pe=U.length;fe<pe;fe++){let Ie=X(U[fe],W[fe],oe);le(Ie.x,Ie.y,-ce),te===0&&D.push(Ie)}for(let fe=0,pe=P;fe<pe;fe++){let Ie=R[fe];ee=V[fe];let k=[];for(let Me=0,Ve=Ie.length;Me<Ve;Me++){let I=X(Ie[Me],ee[Me],oe);le(I.x,I.y,-ce),te===0&&k.push(I)}te===0&&z.push(k)}}ve=is.triangulateShape(D,z)}let Re=ve.length,Le=m+y;for(let D=0;D<G;D++){let z=d?X(N[D],ge[D],Le):N[D];x?(E.copy(S.normals[0]).multiplyScalar(z.x),M.copy(S.binormals[0]).multiplyScalar(z.y),_.copy(A[0]).add(E).add(M),le(_.x,_.y,_.z)):le(z.x,z.y,0)}for(let D=1;D<=h;D++)for(let z=0;z<G;z++){let J=d?X(N[z],ge[z],Le):N[z];x?(E.copy(S.normals[D]).multiplyScalar(J.x),M.copy(S.binormals[D]).multiplyScalar(J.y),_.copy(A[D]).add(E).add(M),le(_.x,_.y,_.z)):le(J.x,J.y,u/h*D)}for(let D=p-1;D>=0;D--){let z=D/p,J=f*Math.cos(z*Math.PI/2),te=m*Math.sin(z*Math.PI/2)+y;for(let ce=0,oe=U.length;ce<oe;ce++){let fe=X(U[ce],W[ce],te);le(fe.x,fe.y,u+J)}for(let ce=0,oe=R.length;ce<oe;ce++){let fe=R[ce];ee=V[ce];for(let pe=0,Ie=fe.length;pe<Ie;pe++){let k=X(fe[pe],ee[pe],te);x?le(k.x,k.y+A[h-1].y,A[h-1].x+J):le(k.x,k.y,u+J)}}}Fe(),re();function Fe(){let D=s.length/3;if(d){let z=0,J=G*z;for(let te=0;te<Re;te++){let ce=ve[te];F(ce[2]+J,ce[1]+J,ce[0]+J)}z=h+p*2,J=G*z;for(let te=0;te<Re;te++){let ce=ve[te];F(ce[0]+J,ce[1]+J,ce[2]+J)}}else{for(let z=0;z<Re;z++){let J=ve[z];F(J[2],J[1],J[0])}for(let z=0;z<Re;z++){let J=ve[z];F(J[0]+G*h,J[1]+G*h,J[2]+G*h)}}n.addGroup(D,s.length/3-D,0)}function re(){let D=s.length/3,z=0;L(U,z),z+=U.length;for(let J=0,te=R.length;J<te;J++){let ce=R[J];L(ce,z),z+=ce.length}n.addGroup(D,s.length/3-D,1)}function L(D,z){let J=D.length;for(;--J>=0;){let te=J,ce=J-1;ce<0&&(ce=D.length-1);for(let oe=0,fe=h+p*2;oe<fe;oe++){let pe=G*oe,Ie=G*(oe+1),k=z+te+pe,Me=z+ce+pe,Ve=z+ce+Ie,I=z+te+Ie;H(k,Me,Ve,I)}}}function le(D,z,J){l.push(D),l.push(z),l.push(J)}function F(D,z,J){Q(D),Q(z),Q(J);let te=s.length/3,ce=b.generateTopUV(n,s,te-3,te-2,te-1);ue(ce[0]),ue(ce[1]),ue(ce[2])}function H(D,z,J,te){Q(D),Q(z),Q(te),Q(z),Q(J),Q(te);let ce=s.length/3,oe=b.generateSideWallUV(n,s,ce-6,ce-3,ce-2,ce-1);ue(oe[0]),ue(oe[1]),ue(oe[3]),ue(oe[1]),ue(oe[2]),ue(oe[3])}function Q(D){s.push(l[D*3+0]),s.push(l[D*3+1]),s.push(l[D*3+2])}function ue(D){r.push(D.x),r.push(D.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return Sg(t,n,e)}static fromJSON(e,t){let n=[];for(let r=0,o=e.shapes.length;r<o;r++){let a=t[e.shapes[r]];n.push(a)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new qc[s.type]().fromJSON(s)),new i(n,e.options)}},Mg={generateTopUV:function(i,e,t,n,s){let r=e[t*3],o=e[t*3+1],a=e[n*3],l=e[n*3+1],c=e[s*3],h=e[s*3+1];return[new xe(r,o),new xe(a,l),new xe(c,h)]},generateSideWallUV:function(i,e,t,n,s,r){let o=e[t*3],a=e[t*3+1],l=e[t*3+2],c=e[n*3],h=e[n*3+1],u=e[n*3+2],d=e[s*3],f=e[s*3+1],m=e[s*3+2],y=e[r*3],p=e[r*3+1],g=e[r*3+2];return Math.abs(a-h)<Math.abs(o-c)?[new xe(o,1-l),new xe(c,1-u),new xe(d,1-m),new xe(y,1-g)]:[new xe(a,1-l),new xe(h,1-u),new xe(f,1-m),new xe(p,1-g)]}};function Sg(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var so=class i extends Ca{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},bi=class i extends Et{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,u=e/a,d=t/l,f=[],m=[],y=[],p=[];for(let g=0;g<h;g++){let b=g*d-o;for(let A=0;A<c;A++){let x=A*u-r;m.push(x,-b,0),y.push(0,0,1),p.push(A/a),p.push(1-g/l)}}for(let g=0;g<l;g++)for(let b=0;b<a;b++){let A=b+c*g,x=b+c*(g+1),S=b+1+c*(g+1),M=b+1+c*g;f.push(A,x,M),f.push(x,S,M)}this.setIndex(f),this.setAttribute("position",new ht(m,3)),this.setAttribute("normal",new ht(y,3)),this.setAttribute("uv",new ht(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},rr=class i extends Et{constructor(e=.5,t=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);let a=[],l=[],c=[],h=[],u=e,d=(t-e)/s,f=new B,m=new xe;for(let y=0;y<=s;y++){for(let p=0;p<=n;p++){let g=r+p/n*o;f.x=u*Math.cos(g),f.y=u*Math.sin(g),l.push(f.x,f.y,f.z),c.push(0,0,1),m.x=(f.x/t+1)/2,m.y=(f.y/t+1)/2,h.push(m.x,m.y)}u+=d}for(let y=0;y<s;y++){let p=y*(n+1);for(let g=0;g<n;g++){let b=g+p,A=b,x=b+n+1,S=b+n+2,M=b+1;a.push(A,x,M),a.push(x,S,M)}}this.setIndex(a),this.setAttribute("position",new ht(l,3)),this.setAttribute("normal",new ht(c,3)),this.setAttribute("uv",new ht(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var ro=class i extends Et{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new B,d=new B,f=[],m=[],y=[],p=[];for(let g=0;g<=n;g++){let b=[],A=g/n,x=o+A*a,S=e*Math.cos(x),M=Math.sqrt(e*e-S*S),E=0;g===0&&o===0?E=.5/t:g===n&&l===Math.PI&&(E=-.5/t);for(let _=0;_<=t;_++){let w=_/t,N=s+w*r;u.x=-M*Math.cos(N),u.y=S,u.z=M*Math.sin(N),m.push(u.x,u.y,u.z),d.copy(u).normalize(),y.push(d.x,d.y,d.z),p.push(w+E,1-A),b.push(c++)}h.push(b)}for(let g=0;g<n;g++)for(let b=0;b<t;b++){let A=h[g][b+1],x=h[g][b],S=h[g+1][b],M=h[g+1][b+1];(g!==0||o>0)&&f.push(A,x,M),(g!==n-1||l<Math.PI)&&f.push(x,S,M)}this.setIndex(f),this.setAttribute("position",new ht(m,3)),this.setAttribute("normal",new ht(y,3)),this.setAttribute("uv",new ht(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};function _s(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(xd(s))s.isRenderTargetTexture?($e("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(xd(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function pn(i){let e={};for(let t=0;t<i.length;t++){let n=_s(i[t]);for(let s in n)e[s]=n[s]}return e}function xd(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function wg(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Ah(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:at.workingColorSpace}var Ul={clone:_s,merge:pn},Tg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Eg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Zt=class extends yn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Tg,this.fragmentShader=Eg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=_s(e.uniforms),this.uniformsGroups=wg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new qe().setHex(s.value);break;case"v2":this.uniforms[n].value=new xe().fromArray(s.value);break;case"v3":this.uniforms[n].value=new B().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Mt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new tt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new et().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Ua=class extends Zt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},hs=class extends yn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new qe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new qe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ao,this.normalScale=new xe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ii,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Mn=class extends hs{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new xe(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return st(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new qe(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new qe(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new qe(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Mi=class extends yn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new qe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new qe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ao,this.normalScale=new xe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ii,this.combine=Ya,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Fa=class extends yn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Qd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Oa=class extends yn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Oi(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function pa(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function Ag(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function yd(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let l=0;l!==e;++l)s[o++]=i[a+l]}return s}function Cg(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=i[s++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=i[s++];while(r!==void 0)}var oi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Ba=class extends oi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Vc,endingEnd:Vc}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Gc:r=e,a=2*t-n;break;case Wc:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Gc:o=e,l=2*n-t;break;case Wc:o=1,l=n+s[1]-s[0];break;default:o=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,m=(n-t)/(s-t),y=m*m,p=y*m,g=-d*p+2*d*y-d*m,b=(1+d)*p+(-1.5-2*d)*y+(-.5+d)*m+1,A=(-1-f)*p+(1.5+f)*y+.5*m,x=f*p-f*y;for(let S=0;S!==a;++S)r[S]=g*o[h+S]+b*o[c+S]+A*o[l+S]+x*o[u+S];return r}},ka=class extends oi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(n-t)/(s-t),u=1-h;for(let d=0;d!==a;++d)r[d]=o[c+d]*u+o[l+d]*h;return r}},za=class extends oi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Ha=class extends oi{interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let m=(n-t)/(s-t),y=1-m;for(let p=0;p!==a;++p)r[p]=o[c+p]*y+o[l+p]*m;return r}let d=a*2,f=e-1;for(let m=0;m!==a;++m){let y=o[c+m],p=o[l+m],g=f*d+m*2,b=u[g],A=u[g+1],x=e*d+m*2,S=h[x],M=h[x+1],E=Ig(n,t,b,S,s);r[m]=xf(E,y,A,M,p)}return r}};function xf(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function Rg(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function Ig(i,e,t,n,s){let r=(i-e)/(s-e);for(let o=0;o<8;o++){let a=xf(r,e,t,n,s)-i;if(Math.abs(a)<1e-10)break;let l=Rg(r,e,t,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var Sn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Oi(t,this.TimeBufferType),this.values=Oi(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Oi(e.times,Array),values:Oi(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),pa(e.settings)&&(n.settings={inTangents:Oi(e.settings.inTangents,Array),outTangents:Oi(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new za(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ka(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ba(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Ha(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case rs:t=this.InterpolantFactoryMethodDiscrete;break;case os:t=this.InterpolantFactoryMethodLinear;break;case da:t=this.InterpolantFactoryMethodSmooth;break;case Hc:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return $e("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return rs;case this.InterpolantFactoryMethodLinear:return os;case this.InterpolantFactoryMethodSmooth:return da;case this.InterpolantFactoryMethodBezier:return Hc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;pa(this.settings)&&(vd(this.settings.inTangents,e),vd(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(je("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(je("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){je("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){je("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&pm(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){je("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===da,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let u=a*n,d=u-n,f=u+n;for(let m=0;m!==n;++m){let y=t[u+m];if(y!==t[d+m]||y!==t[f+m]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let u=a*n,d=o*n;for(let f=0;f!==n;++f)t[d+f]=t[u+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,pa(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function vd(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}Sn.prototype.ValueTypeName="";Sn.prototype.TimeBufferType=Float32Array;Sn.prototype.ValueBufferType=Float32Array;Sn.prototype.DefaultInterpolation=os;var Si=class extends Sn{constructor(e,t,n){super(e,t,n)}};Si.prototype.ValueTypeName="bool";Si.prototype.ValueBufferType=Array;Si.prototype.DefaultInterpolation=rs;Si.prototype.InterpolantFactoryMethodLinear=void 0;Si.prototype.InterpolantFactoryMethodSmooth=void 0;var oo=class extends Sn{constructor(e,t,n,s){super(e,t,n,s)}};oo.prototype.ValueTypeName="color";var wi=class extends Sn{constructor(e,t,n,s){super(e,t,n,s)}};wi.prototype.ValueTypeName="number";var Va=class extends oi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)dn.slerpFlat(r,0,o,c-a,o,c,l);return r}},Ti=class extends Sn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Va(this.times,this.values,this.getValueSize(),e)}};Ti.prototype.ValueTypeName="quaternion";Ti.prototype.InterpolantFactoryMethodSmooth=void 0;var Ei=class extends Sn{constructor(e,t,n){super(e,t,n)}};Ei.prototype.ValueTypeName="string";Ei.prototype.ValueBufferType=Array;Ei.prototype.DefaultInterpolation=rs;Ei.prototype.InterpolantFactoryMethodLinear=void 0;Ei.prototype.InterpolantFactoryMethodSmooth=void 0;var Gi=class extends Sn{constructor(e,t,n,s){super(e,t,n,s)}};Gi.prototype.ValueTypeName="vector";var ao=class{constructor(e="",t=-1,n=[],s=jd){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=On(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(Lg(n[o]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,o=n.length;r!==o;++r)t.push(Sn.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,o=[];for(let a=0;a<r;a++){let l=[],c=[];l.push((a+r-1)%r,a,(a+1)%r),c.push(0,1,0);let h=Ag(l);l=yd(l,1,h),c=yd(c,1,h),!s&&l[0]===0&&(l.push(r),c.push(c[0])),o.push(new wi(".morphTargetInfluences["+t[a].name+"]",l,c).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,l=e.length;a<l;a++){let c=e[a],h=c.name.match(r);if(h&&h.length>1){let u=h[1],d=s[u];d||(s[u]=d=[]),d.push(c)}}let o=[];for(let a in s)o.push(this.CreateFromMorphTargetSequence(a,s[a],t,n));return o}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Pg(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return wi;case"vector":case"vector2":case"vector3":case"vector4":return Gi;case"color":return oo;case"quaternion":return Ti;case"bool":case"boolean":return Si;case"string":return Ei}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function Lg(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Pg(i.type);if(i.times===void 0){let n=[],s=[];Cg(i.keys,n,s,"value"),i.times=n,i.values=s}let t;return e.parse!==void 0?t=e.parse(i):t=new e(i.name,i.times,i.values,i.interpolation),pa(i.settings)&&(t.settings={inTangents:Oi(i.settings.inTangents,Float32Array),outTangents:Oi(i.settings.outTangents,Float32Array)}),t}var ti={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(bd(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!bd(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function bd(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Ga=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],m=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},yf=new Ga,ai=class{constructor(e){this.manager=e!==void 0?e:yf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};ai.DEFAULT_MATERIAL_NAME="__DEFAULT";var yi={},Zc=class extends Error{constructor(e,t){super(e),this.response=t}},or=class extends ai{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=ti.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(yi[e]!==void 0){yi[e].push({onLoad:t,onProgress:n,onError:s});return}yi[e]=[],yi[e].push({onLoad:t,onProgress:n,onError:s});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,l=this.responseType;fetch(o).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&$e("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=yi[e],u=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,m=f!==0,y=0,p=new ReadableStream({start(g){b();function b(){u.read().then(({done:A,value:x})=>{if(A)g.close();else{y+=x.byteLength;let S=new ProgressEvent("progress",{lengthComputable:m,loaded:y,total:f});for(let M=0,E=h.length;M<E;M++){let _=h[M];_.onProgress&&_.onProgress(S)}g.enqueue(x),b()}},A=>{g.error(A)})}}});return new Response(p)}else throw new Zc(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,a));case"json":return c.json();default:if(a==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(a),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(m=>f.decode(m))}}}).then(c=>{ti.add(`file:${e}`,c);let h=yi[e];delete yi[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onLoad&&f.onLoad(c)}}).catch(c=>{let h=yi[e];if(h===void 0)throw this.manager.itemError(e),c;delete yi[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Bs=new WeakMap,Wa=class extends ai{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=ti.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let u=Bs.get(o);u===void 0&&(u=[],Bs.set(o,u)),u.push({onLoad:t,onError:s})}return o}let a=Ws("img");function l(){h(),t&&t(this);let u=Bs.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];f.onLoad&&f.onLoad(this)}Bs.delete(this),r.manager.itemEnd(e)}function c(u){h(),s&&s(u),ti.remove(`image:${e}`);let d=Bs.get(this)||[];for(let f=0;f<d.length;f++){let m=d[f];m.onError&&m.onError(u)}Bs.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),ti.add(`image:${e}`,a),r.manager.itemStart(e),a.src=e,a}};var lo=class extends ai{constructor(e){super(e)}load(e,t,n,s){let r=new nn,o=new Wa(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},us=class extends Dt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new qe(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},co=class extends us{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Dt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new qe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Bc=new et,Md=new B,Sd=new B,ar=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new xe(512,512),this.mapType=on,this.map=null,this.mapPass=null,this.matrix=new et,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new js,this._frameExtents=new xe(1,1),this._viewportCount=1,this._viewports=[new Mt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Md.setFromMatrixPosition(e.matrixWorld),t.position.copy(Md),Sd.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Sd),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Bc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Bc,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Gs||e.reversedDepth?t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),t.multiply(Bc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},ha=new B,ua=new dn,ei=new B,ho=class extends Dt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new et,this.projectionMatrix=new et,this.projectionMatrixInverse=new et,this.coordinateSystem=Wn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ha,ua,ei),ei.x===1&&ei.y===1&&ei.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ha,ua,ei.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(ha,ua,ei),ei.x===1&&ei.y===1&&ei.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ha,ua,ei.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Fi=new B,wd=new xe,Td=new xe,tn=class extends ho{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=as*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Pr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return as*2*Math.atan(Math.tan(Pr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Fi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Fi.x,Fi.y).multiplyScalar(-e/Fi.z),Fi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Fi.x,Fi.y).multiplyScalar(-e/Fi.z)}getViewSize(e,t){return this.getViewBounds(e,wd,Td),t.subVectors(Td,wd)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Pr*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Jc=class extends ar{constructor(){super(new tn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=as*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},uo=class extends us{constructor(e,t,n=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Dt.DEFAULT_UP),this.updateMatrix(),this.target=new Dt,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new Jc}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},jc=class extends ar{constructor(){super(new tn(90,1,.5,500)),this.isPointLightShadow=!0}},fo=class extends us{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new jc}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},li=class extends ho{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Qc=class extends ar{constructor(){super(new li(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ds=class extends us{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Dt.DEFAULT_UP),this.updateMatrix(),this.target=new Dt,this.shadow=new Qc}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Ai=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}},po=class extends Et{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}};var kc=new WeakMap,mo=class extends ai{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&$e("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&$e("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=ti.get(`image-bitmap:${e}`);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(c=>{kc.has(o)===!0?(s&&s(kc.get(o)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);return}let a={};a.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",a.headers=this.requestHeader,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,a).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return ti.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),kc.set(l,c),ti.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});ti.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var ks=-90,zs=1,Xa=class extends Dt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new tn(ks,zs,e,t);s.layers=this.layers,this.add(s);let r=new tn(ks,zs,e,t);r.layers=this.layers,this.add(r);let o=new tn(ks,zs,e,t);o.layers=this.layers,this.add(o);let a=new tn(ks,zs,e,t);a.layers=this.layers,this.add(a);let l=new tn(ks,zs,e,t);l.layers=this.layers,this.add(l);let c=new tn(ks,zs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===Wn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Gs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let y=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let p=!1;e.isWebGLRenderer===!0?p=e.state.buffers.depth.getReversed():p=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,2,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,3,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.generateMipmaps=y,e.setRenderTarget(n,5,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},qa=class extends tn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Ch="\\[\\]\\.:\\/",Ng=new RegExp("["+Ch+"]","g"),Rh="[^"+Ch+"]",Dg="[^"+Ch.replace("\\.","")+"]",Ug=/((?:WC+[\/:])*)/.source.replace("WC",Rh),Fg=/(WCOD+)?/.source.replace("WCOD",Dg),Og=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Rh),Bg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Rh),kg=new RegExp("^"+Ug+Fg+Og+Bg+"$"),zg=["material","materials","bones","map"],eh=class{constructor(e,t,n){let s=n||It.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},It=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Ng,"")}static parseTrackName(e){let t=kg.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);zg.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){$e("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){je("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){je("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){je("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){je("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){je("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){je("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){je("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;je("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){je("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){je("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};It.Composite=eh;It.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};It.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};It.prototype.GetterByBindingType=[It.prototype._getValue_direct,It.prototype._getValue_array,It.prototype._getValue_arrayElement,It.prototype._getValue_toArray];It.prototype.SetterByBindingTypeAndVersioning=[[It.prototype._setValue_direct,It.prototype._setValue_direct_setNeedsUpdate,It.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[It.prototype._setValue_array,It.prototype._setValue_array_setNeedsUpdate,It.prototype._setValue_array_setMatrixWorldNeedsUpdate],[It.prototype._setValue_arrayElement,It.prototype._setValue_arrayElement_setNeedsUpdate,It.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[It.prototype._setValue_fromArray,It.prototype._setValue_fromArray_setNeedsUpdate,It.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var qb=new Float32Array(1);var Ed=new et,go=class{constructor(e,t,n=0,s=1/0){this.ray=new si(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new Ys,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):je("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Ed.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Ed),this}intersectObject(e,t=!0,n=[]){return th(e,this,n,t),n.sort(Ad),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)th(e[s],this,n,t);return n.sort(Ad),n}};function Ad(i,e){return i.distance-e.distance}function th(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)th(r[o],e,t,!0)}}var lr=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=st(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(st(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var nh=class i{static{i.prototype.isMatrix2=!0}constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};var _o=class extends Xn{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function Ih(i,e,t,n){let s=Hg(n);switch(t){case vh:return i*e;case pr:return i*e/s.components*s.byteLength;case el:return i*e/s.components*s.byteLength;case qi:return i*e*2/s.components*s.byteLength;case tl:return i*e*2/s.components*s.byteLength;case bh:return i*e*3/s.components*s.byteLength;case fn:return i*e*4/s.components*s.byteLength;case nl:return i*e*4/s.components*s.byteLength;case vo:case bo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Mo:case So:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case sl:case ol:return Math.max(i,16)*Math.max(e,8)/4;case il:case rl:return Math.max(i,8)*Math.max(e,8)/2;case al:case ll:case hl:case ul:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case cl:case wo:case dl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case fl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case pl:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case ml:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case gl:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case _l:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case xl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case yl:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case vl:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case bl:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Ml:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Sl:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case wl:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Tl:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case El:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Al:case Cl:case Rl:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Il:case Pl:return Math.ceil(i/4)*Math.ceil(e/4)*8;case To:case Ll:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Hg(i){switch(i){case on:case gh:return{byteLength:1,components:1};case dr:case _h:case Zn:return{byteLength:2,components:1};case ja:case Qa:return{byteLength:2,components:4};case Kn:case Ja:case Ln:return{byteLength:4,components:1};case xh:case yh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?$e("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");function Hf(){let i=null,e=!1,t=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Gg(i){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,u=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){let h=l.array,u=l.updateRanges;if(i.bindBuffer(c,a),u.length===0)i.bufferSubData(c,0,h);else{u.sort((f,m)=>f.start-m.start);let d=0;for(let f=1;f<u.length;f++){let m=u[d],y=u[f];y.start<=m.start+m.count+1?m.count=Math.max(m.count,y.start+y.count-m.start):(++d,u[d]=y)}u.length=d+1;for(let f=0,m=u.length;f<m;f++){let y=u[f];i.bufferSubData(c,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(i.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var Wg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Xg=`#ifdef USE_ALPHAHASH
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
#endif`,qg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Yg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,$g=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Kg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Zg=`#ifdef USE_AOMAP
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
#endif`,Jg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,jg=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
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
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Qg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,e0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,t0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,n0=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,i0=`#ifdef USE_IRIDESCENCE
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
#endif`,s0=`#ifdef USE_BUMPMAP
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
#endif`,r0=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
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
	#endif
#endif`,o0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,a0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,l0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,c0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,h0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,u0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,d0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,f0=`#define PI 3.141592653589793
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
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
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
} // validated`,p0=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,m0=`vec3 transformedNormal = objectNormal;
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
#endif`,g0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,_0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,x0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,y0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,v0="gl_FragColor = linearToOutputTexel( gl_FragColor );",b0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,M0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,S0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,w0=`#ifdef USE_ENVMAP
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
#endif`,T0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,E0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,A0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,C0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,R0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,I0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,P0=`#ifdef USE_GRADIENTMAP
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
}`,L0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,N0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,D0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,U0=`uniform bool receiveShadow;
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
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
#endif
#include <lightprobes_pars_fragment>`,F0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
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
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,O0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,B0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,k0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,z0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,H0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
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
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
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
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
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
#endif`,V0=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
		return 0.5 / max( gv + gl, EPSILON );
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
	vec3 f0 = material.specularColorBlended;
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
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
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
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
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
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,G0=`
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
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
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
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
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,W0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,X0=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,q0=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Y0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,$0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,K0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Z0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,J0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,j0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Q0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,e_=`#if defined( USE_POINTS_UV )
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
#endif`,t_=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,n_=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,i_=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,s_=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,r_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,o_=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,a_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,l_=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#ifdef DOUBLE_SIDED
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
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,c_=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,h_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,u_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,d_=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,f_=`#ifdef USE_NORMALMAP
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
#endif`,p_=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,m_=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,g_=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,__=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,x_=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,y_=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,v_=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,b_=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,M_=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,S_=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,w_=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,T_=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,E_=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,A_=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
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
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,C_=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,R_=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,I_=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,P_=`#ifdef USE_SKINNING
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
#endif`,L_=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,N_=`#ifdef USE_SKINNING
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
#endif`,D_=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,U_=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,F_=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,O_=`#ifndef saturate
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
vec3 CineonToneMapping( vec3 color ) {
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
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,B_=`#ifdef USE_TRANSMISSION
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
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,k_=`#ifdef USE_TRANSMISSION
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
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,z_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,H_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,V_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,G_=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,W_=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,X_=`uniform sampler2D t2D;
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
}`,q_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Y_=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,K_=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Z_=`#include <common>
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
	#include <morphinstance_vertex>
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
}`,J_=`#if DEPTH_PACKING == 3200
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
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,j_=`#define DISTANCE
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
	#include <morphinstance_vertex>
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
}`,Q_=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,ex=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,tx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,nx=`uniform float scale;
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
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ix=`uniform vec3 diffuse;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sx=`#include <common>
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
	#include <morphinstance_vertex>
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
}`,rx=`uniform vec3 diffuse;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,ox=`#define LAMBERT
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
	#include <morphinstance_vertex>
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
}`,ax=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,lx=`#define MATCAP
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
	#include <morphinstance_vertex>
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
}`,cx=`#define MATCAP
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,hx=`#define NORMAL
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
	#include <morphinstance_vertex>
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
}`,ux=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,dx=`#define PHONG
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
	#include <morphinstance_vertex>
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
}`,fx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,px=`#define STANDARD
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
	#include <morphinstance_vertex>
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
}`,mx=`#define STANDARD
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
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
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
}`,gx=`#define TOON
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
	#include <morphinstance_vertex>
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
}`,_x=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,xx=`uniform float size;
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
	#include <morphinstance_vertex>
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
}`,yx=`uniform vec3 diffuse;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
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
}`,vx=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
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
}`,bx=`uniform vec3 color;
uniform float opacity;
#include <common>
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
	#include <premultiplied_alpha_fragment>
}`,Mx=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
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
}`,Sx=`uniform vec3 diffuse;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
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
}`,ot={alphahash_fragment:Wg,alphahash_pars_fragment:Xg,alphamap_fragment:qg,alphamap_pars_fragment:Yg,alphatest_fragment:$g,alphatest_pars_fragment:Kg,aomap_fragment:Zg,aomap_pars_fragment:Jg,batching_pars_vertex:jg,batching_vertex:Qg,begin_vertex:e0,beginnormal_vertex:t0,bsdfs:n0,iridescence_fragment:i0,bumpmap_pars_fragment:s0,clipping_planes_fragment:r0,clipping_planes_pars_fragment:o0,clipping_planes_pars_vertex:a0,clipping_planes_vertex:l0,color_fragment:c0,color_pars_fragment:h0,color_pars_vertex:u0,color_vertex:d0,common:f0,cube_uv_reflection_fragment:p0,defaultnormal_vertex:m0,displacementmap_pars_vertex:g0,displacementmap_vertex:_0,emissivemap_fragment:x0,emissivemap_pars_fragment:y0,colorspace_fragment:v0,colorspace_pars_fragment:b0,envmap_fragment:M0,envmap_common_pars_fragment:S0,envmap_pars_fragment:w0,envmap_pars_vertex:T0,envmap_physical_pars_fragment:F0,envmap_vertex:E0,fog_vertex:A0,fog_pars_vertex:C0,fog_fragment:R0,fog_pars_fragment:I0,gradientmap_pars_fragment:P0,lightmap_pars_fragment:L0,lights_lambert_fragment:N0,lights_lambert_pars_fragment:D0,lights_pars_begin:U0,lights_toon_fragment:O0,lights_toon_pars_fragment:B0,lights_phong_fragment:k0,lights_phong_pars_fragment:z0,lights_physical_fragment:H0,lights_physical_pars_fragment:V0,lights_fragment_begin:G0,lights_fragment_maps:W0,lights_fragment_end:X0,lightprobes_pars_fragment:q0,logdepthbuf_fragment:Y0,logdepthbuf_pars_fragment:$0,logdepthbuf_pars_vertex:K0,logdepthbuf_vertex:Z0,map_fragment:J0,map_pars_fragment:j0,map_particle_fragment:Q0,map_particle_pars_fragment:e_,metalnessmap_fragment:t_,metalnessmap_pars_fragment:n_,morphinstance_vertex:i_,morphcolor_vertex:s_,morphnormal_vertex:r_,morphtarget_pars_vertex:o_,morphtarget_vertex:a_,normal_fragment_begin:l_,normal_fragment_maps:c_,normal_pars_fragment:h_,normal_pars_vertex:u_,normal_vertex:d_,normalmap_pars_fragment:f_,clearcoat_normal_fragment_begin:p_,clearcoat_normal_fragment_maps:m_,clearcoat_pars_fragment:g_,iridescence_pars_fragment:__,opaque_fragment:x_,packing:y_,premultiplied_alpha_fragment:v_,project_vertex:b_,dithering_fragment:M_,dithering_pars_fragment:S_,roughnessmap_fragment:w_,roughnessmap_pars_fragment:T_,shadowmap_pars_fragment:E_,shadowmap_pars_vertex:A_,shadowmap_vertex:C_,shadowmask_pars_fragment:R_,skinbase_vertex:I_,skinning_pars_vertex:P_,skinning_vertex:L_,skinnormal_vertex:N_,specularmap_fragment:D_,specularmap_pars_fragment:U_,tonemapping_fragment:F_,tonemapping_pars_fragment:O_,transmission_fragment:B_,transmission_pars_fragment:k_,uv_pars_fragment:z_,uv_pars_vertex:H_,uv_vertex:V_,worldpos_vertex:G_,background_vert:W_,background_frag:X_,backgroundCube_vert:q_,backgroundCube_frag:Y_,cube_vert:$_,cube_frag:K_,depth_vert:Z_,depth_frag:J_,distance_vert:j_,distance_frag:Q_,equirect_vert:ex,equirect_frag:tx,linedashed_vert:nx,linedashed_frag:ix,meshbasic_vert:sx,meshbasic_frag:rx,meshlambert_vert:ox,meshlambert_frag:ax,meshmatcap_vert:lx,meshmatcap_frag:cx,meshnormal_vert:hx,meshnormal_frag:ux,meshphong_vert:dx,meshphong_frag:fx,meshphysical_vert:px,meshphysical_frag:mx,meshtoon_vert:gx,meshtoon_frag:_x,points_vert:xx,points_frag:yx,shadow_vert:vx,shadow_frag:bx,sprite_vert:Mx,sprite_frag:Sx},Pe={common:{diffuse:{value:new qe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new tt},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new tt}},envmap:{envMap:{value:null},envMapRotation:{value:new tt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new tt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new tt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new tt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new tt},normalScale:{value:new xe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new tt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new tt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new tt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new tt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new qe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new B},probesMax:{value:new B},probesResolution:{value:new B}},points:{diffuse:{value:new qe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0},uvTransform:{value:new tt}},sprite:{diffuse:{value:new qe(16777215)},opacity:{value:1},center:{value:new xe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new tt},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0}}},di={basic:{uniforms:pn([Pe.common,Pe.specularmap,Pe.envmap,Pe.aomap,Pe.lightmap,Pe.fog]),vertexShader:ot.meshbasic_vert,fragmentShader:ot.meshbasic_frag},lambert:{uniforms:pn([Pe.common,Pe.specularmap,Pe.envmap,Pe.aomap,Pe.lightmap,Pe.emissivemap,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,Pe.fog,Pe.lights,{emissive:{value:new qe(0)},envMapIntensity:{value:1}}]),vertexShader:ot.meshlambert_vert,fragmentShader:ot.meshlambert_frag},phong:{uniforms:pn([Pe.common,Pe.specularmap,Pe.envmap,Pe.aomap,Pe.lightmap,Pe.emissivemap,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,Pe.fog,Pe.lights,{emissive:{value:new qe(0)},specular:{value:new qe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ot.meshphong_vert,fragmentShader:ot.meshphong_frag},standard:{uniforms:pn([Pe.common,Pe.envmap,Pe.aomap,Pe.lightmap,Pe.emissivemap,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,Pe.roughnessmap,Pe.metalnessmap,Pe.fog,Pe.lights,{emissive:{value:new qe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ot.meshphysical_vert,fragmentShader:ot.meshphysical_frag},toon:{uniforms:pn([Pe.common,Pe.aomap,Pe.lightmap,Pe.emissivemap,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,Pe.gradientmap,Pe.fog,Pe.lights,{emissive:{value:new qe(0)}}]),vertexShader:ot.meshtoon_vert,fragmentShader:ot.meshtoon_frag},matcap:{uniforms:pn([Pe.common,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,Pe.fog,{matcap:{value:null}}]),vertexShader:ot.meshmatcap_vert,fragmentShader:ot.meshmatcap_frag},points:{uniforms:pn([Pe.points,Pe.fog]),vertexShader:ot.points_vert,fragmentShader:ot.points_frag},dashed:{uniforms:pn([Pe.common,Pe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ot.linedashed_vert,fragmentShader:ot.linedashed_frag},depth:{uniforms:pn([Pe.common,Pe.displacementmap]),vertexShader:ot.depth_vert,fragmentShader:ot.depth_frag},normal:{uniforms:pn([Pe.common,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,{opacity:{value:1}}]),vertexShader:ot.meshnormal_vert,fragmentShader:ot.meshnormal_frag},sprite:{uniforms:pn([Pe.sprite,Pe.fog]),vertexShader:ot.sprite_vert,fragmentShader:ot.sprite_frag},background:{uniforms:{uvTransform:{value:new tt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ot.background_vert,fragmentShader:ot.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new tt}},vertexShader:ot.backgroundCube_vert,fragmentShader:ot.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ot.cube_vert,fragmentShader:ot.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ot.equirect_vert,fragmentShader:ot.equirect_frag},distance:{uniforms:pn([Pe.common,Pe.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ot.distance_vert,fragmentShader:ot.distance_frag},shadow:{uniforms:pn([Pe.lights,Pe.fog,{color:{value:new qe(0)},opacity:{value:1}}]),vertexShader:ot.shadow_vert,fragmentShader:ot.shadow_frag}};di.physical={uniforms:pn([di.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new tt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new tt},clearcoatNormalScale:{value:new xe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new tt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new tt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new tt},sheen:{value:0},sheenColor:{value:new qe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new tt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new tt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new tt},transmissionSamplerSize:{value:new xe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new tt},attenuationDistance:{value:0},attenuationColor:{value:new qe(0)},specularColor:{value:new qe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new tt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new tt},anisotropyVector:{value:new xe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new tt}}]),vertexShader:ot.meshphysical_vert,fragmentShader:ot.meshphysical_frag};var Fl={r:0,b:0,g:0},wx=new et,Vf=new tt;Vf.set(-1,0,0,0,1,0,0,0,1);function Tx(i,e,t,n,s,r){let o=new qe(0),a=s===!0?0:1,l,c,h=null,u=0,d=null;function f(b){let A=b.isScene===!0?b.background:null;if(A&&A.isTexture){let x=b.backgroundBlurriness>0;A=e.get(A,x)}return A}function m(b){let A=!1,x=f(b);x===null?p(o,a):x&&x.isColor&&(p(x,1),A=!0);let S=i.xr.getEnvironmentBlendMode();S==="additive"?t.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||A)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function y(b,A){let x=f(A);x&&(x.isCubeTexture||x.mapping===yo)?(c===void 0&&(c=new Ht(new Vi(1,1,1),new Zt({name:"BackgroundCubeMaterial",uniforms:_s(di.backgroundCube.uniforms),vertexShader:di.backgroundCube.vertexShader,fragmentShader:di.backgroundCube.fragmentShader,side:ln,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(S,M,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=x,c.material.uniforms.backgroundBlurriness.value=A.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=A.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(wx.makeRotationFromEuler(A.backgroundRotation)).transpose(),x.isCubeTexture&&x.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Vf),c.material.toneMapped=at.getTransfer(x.colorSpace)!==yt,(h!==x||u!==x.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=x,u=x.version,d=i.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new Ht(new bi(2,2),new Zt({name:"BackgroundMaterial",uniforms:_s(di.background.uniforms),vertexShader:di.background.vertexShader,fragmentShader:di.background.fragmentShader,side:ci,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=A.backgroundIntensity,l.material.toneMapped=at.getTransfer(x.colorSpace)!==yt,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||u!==x.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=x,u=x.version,d=i.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null))}function p(b,A){b.getRGB(Fl,Ah(i)),t.buffers.color.setClear(Fl.r,Fl.g,Fl.b,A,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(b,A=1){o.set(b),a=A,p(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(b){a=b,p(o,a)},render:m,addToRenderList:y,dispose:g}}function Ex(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,o=!1;function a(R,C,O,P,U){let X=!1,G=u(R,P,O,C);r!==G&&(r=G,c(r.object)),X=f(R,P,O,U),X&&m(R,P,O,U),U!==null&&e.update(U,i.ELEMENT_ARRAY_BUFFER),(X||o)&&(o=!1,x(R,C,O,P),U!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(U).buffer))}function l(){return i.createVertexArray()}function c(R){return i.bindVertexArray(R)}function h(R){return i.deleteVertexArray(R)}function u(R,C,O,P){let U=P.wireframe===!0,X=n[C.id];X===void 0&&(X={},n[C.id]=X);let G=R.isInstancedMesh===!0?R.id:0,Z=X[G];Z===void 0&&(Z={},X[G]=Z);let W=Z[O.id];W===void 0&&(W={},Z[O.id]=W);let V=W[U];return V===void 0&&(V=d(l()),W[U]=V),V}function d(R){let C=[],O=[],P=[];for(let U=0;U<t;U++)C[U]=0,O[U]=0,P[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:O,attributeDivisors:P,object:R,attributes:{},index:null}}function f(R,C,O,P){let U=r.attributes,X=C.attributes,G=0,Z=O.getAttributes();for(let W in Z)if(Z[W].location>=0){let ee=U[W],ge=X[W];if(ge===void 0&&(W==="instanceMatrix"&&R.instanceMatrix&&(ge=R.instanceMatrix),W==="instanceColor"&&R.instanceColor&&(ge=R.instanceColor)),ee===void 0||ee.attribute!==ge||ge&&ee.data!==ge.data)return!0;G++}return r.attributesNum!==G||r.index!==P}function m(R,C,O,P){let U={},X=C.attributes,G=0,Z=O.getAttributes();for(let W in Z)if(Z[W].location>=0){let ee=X[W];ee===void 0&&(W==="instanceMatrix"&&R.instanceMatrix&&(ee=R.instanceMatrix),W==="instanceColor"&&R.instanceColor&&(ee=R.instanceColor));let ge={};ge.attribute=ee,ee&&ee.data&&(ge.data=ee.data),U[W]=ge,G++}r.attributes=U,r.attributesNum=G,r.index=P}function y(){let R=r.newAttributes;for(let C=0,O=R.length;C<O;C++)R[C]=0}function p(R){g(R,0)}function g(R,C){let O=r.newAttributes,P=r.enabledAttributes,U=r.attributeDivisors;O[R]=1,P[R]===0&&(i.enableVertexAttribArray(R),P[R]=1),U[R]!==C&&(i.vertexAttribDivisor(R,C),U[R]=C)}function b(){let R=r.newAttributes,C=r.enabledAttributes;for(let O=0,P=C.length;O<P;O++)C[O]!==R[O]&&(i.disableVertexAttribArray(O),C[O]=0)}function A(R,C,O,P,U,X,G){G===!0?i.vertexAttribIPointer(R,C,O,U,X):i.vertexAttribPointer(R,C,O,P,U,X)}function x(R,C,O,P){y();let U=P.attributes,X=O.getAttributes(),G=C.defaultAttributeValues;for(let Z in X){let W=X[Z];if(W.location>=0){let V=U[Z];if(V===void 0&&(Z==="instanceMatrix"&&R.instanceMatrix&&(V=R.instanceMatrix),Z==="instanceColor"&&R.instanceColor&&(V=R.instanceColor)),V!==void 0){let ee=V.normalized,ge=V.itemSize,ve=e.get(V);if(ve===void 0)continue;let Re=ve.buffer,Le=ve.type,Fe=ve.bytesPerElement,re=Le===i.INT||Le===i.UNSIGNED_INT||V.gpuType===Ja;if(V.isInterleavedBufferAttribute){let L=V.data,le=L.stride,F=V.offset;if(L.isInstancedInterleavedBuffer){for(let H=0;H<W.locationSize;H++)g(W.location+H,L.meshPerAttribute);R.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=L.meshPerAttribute*L.count)}else for(let H=0;H<W.locationSize;H++)p(W.location+H);i.bindBuffer(i.ARRAY_BUFFER,Re);for(let H=0;H<W.locationSize;H++)A(W.location+H,ge/W.locationSize,Le,ee,le*Fe,(F+ge/W.locationSize*H)*Fe,re)}else{if(V.isInstancedBufferAttribute){for(let L=0;L<W.locationSize;L++)g(W.location+L,V.meshPerAttribute);R.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=V.meshPerAttribute*V.count)}else for(let L=0;L<W.locationSize;L++)p(W.location+L);i.bindBuffer(i.ARRAY_BUFFER,Re);for(let L=0;L<W.locationSize;L++)A(W.location+L,ge/W.locationSize,Le,ee,ge*Fe,ge/W.locationSize*L*Fe,re)}}else if(G!==void 0){let ee=G[Z];if(ee!==void 0)switch(ee.length){case 2:i.vertexAttrib2fv(W.location,ee);break;case 3:i.vertexAttrib3fv(W.location,ee);break;case 4:i.vertexAttrib4fv(W.location,ee);break;default:i.vertexAttrib1fv(W.location,ee)}}}}b()}function S(){w();for(let R in n){let C=n[R];for(let O in C){let P=C[O];for(let U in P){let X=P[U];for(let G in X)h(X[G].object),delete X[G];delete P[U]}}delete n[R]}}function M(R){if(n[R.id]===void 0)return;let C=n[R.id];for(let O in C){let P=C[O];for(let U in P){let X=P[U];for(let G in X)h(X[G].object),delete X[G];delete P[U]}}delete n[R.id]}function E(R){for(let C in n){let O=n[C];for(let P in O){let U=O[P];if(U[R.id]===void 0)continue;let X=U[R.id];for(let G in X)h(X[G].object),delete X[G];delete U[R.id]}}}function _(R){for(let C in n){let O=n[C],P=R.isInstancedMesh===!0?R.id:0,U=O[P];if(U!==void 0){for(let X in U){let G=U[X];for(let Z in G)h(G[Z].object),delete G[Z];delete U[X]}delete O[P],Object.keys(O).length===0&&delete n[C]}}}function w(){N(),o=!0,r!==s&&(r=s,c(r.object))}function N(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:w,resetDefaultState:N,dispose:S,releaseStatesOfGeometry:M,releaseStatesOfObject:_,releaseStatesOfProgram:E,initAttributes:y,enableAttribute:p,disableUnusedAttributes:b}}function Ax(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function o(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function a(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];t.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function Cx(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let E=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(E){return!(E!==fn&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(E){let _=E===Zn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(E!==on&&E!==Ln&&!_&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(E){if(E==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&($e("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control");t.reversedDepthBuffer===!0&&d===!1&&$e("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),b=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),A=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),S=i.getParameter(i.MAX_SAMPLES),M=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:m,maxTextureSize:y,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:b,maxVaryings:A,maxFragmentUniforms:x,maxSamples:S,samples:M}}function Rx(i){let e=this,t=null,n=0,s=!1,r=!1,o=new Cn,a=new tt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let m=u.clippingPlanes,y=u.clipIntersection,p=u.clipShadows,g=i.get(u);if(!s||m===null||m.length===0||r&&!p)r?h(null):c();else{let b=r?0:n,A=b*4,x=g.clippingState||null;l.value=x,x=h(m,d,A,f);for(let S=0;S!==A;++S)x[S]=t[S];g.clippingState=x,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,m){let y=u!==null?u.length:0,p=null;if(y!==0){if(p=l.value,m!==!0||p===null){let g=f+y*4,b=d.matrixWorldInverse;a.getNormalMatrix(b),(p===null||p.length<g)&&(p=new Float32Array(g));for(let A=0,x=f;A!==y;++A,x+=4)o.copy(u[A]).applyMatrix4(b,a),o.normal.toArray(p,x),p[x+3]=o.constant}l.value=p,l.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,p}}var _r=4,Ix=6,Px=20,Lx=256,Ro=new li,vf=new qe,Ph=null,Lh=0,Nh=0,Dh=!1,Nx=new B,xs=new B,Bl=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=Nx}=r;Ph=this._renderer.getRenderTarget(),Lh=this._renderer.getActiveCubeFace(),Nh=this._renderer.getActiveMipmapLevel(),Dh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,s,l,a),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Sf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Mf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Ph,Lh,Nh),this._renderer.xr.enabled=Dh,e.scissorTest=!1,gr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Wi||e.mapping===ms?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ph=this._renderer.getRenderTarget(),Lh=this._renderer.getActiveCubeFace(),Nh=this._renderer.getActiveMipmapLevel(),Dh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Pt,minFilter:Pt,generateMipmaps:!1,type:Zn,format:fn,colorSpace:xn,depthBuffer:!1},s=bf(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=bf(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=Dx(r)),this._blurMaterial=Fx(r,e,t),this._ggxMaterial=Ux(r,e,t)}return s}_compileMaterial(e){let t=new Ht(new Et,e);this._renderer.compile(t,Ro)}_sceneToCubeUV(e,t,n,s,r){let l=new tn(90,1,t,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(vf),u.toneMapping=$n,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Ht(new Vi,new Kt({name:"PMREM.Background",side:ln,depthWrite:!1,depthTest:!1})));let y=this._backgroundBox,p=y.material,g=!1,b=e.background;b?b.isColor&&(p.color.copy(b),e.background=null,g=!0):(p.color.copy(vf),g=!0);for(let A=0;A<6;A++){let x=A%3;x===0?(l.up.set(0,c[A],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[A],r.y,r.z)):x===1?(l.up.set(0,0,c[A]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[A],r.z)):(l.up.set(0,c[A],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[A]));let S=this._cubeSize;gr(s,x*S,A>2?S:0,S,S),u.setRenderTarget(s),g&&u.render(y,l),u.render(e,l)}u.toneMapping=f,u.autoClear=d,e.background=b}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===Wi||e.mapping===ms;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Sf()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Mf());let r=s?this._cubemapMaterial:this._equirectMaterial,o=this._lodMeshes[0];o.material=r;let a=r.uniforms;a.envMap.value=e;let l=this._cubeSize;gr(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(o,Ro)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=n}_applyGGXFilter(e,t,n){let s=this._renderer,r=this._pingPongRenderTarget,o=this._ggxMaterial,a=this._lodMeshes[n];a.material=o;let l=o.uniforms,c=n/(this._lodMeshes.length-1),h=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-h*h),d=c*1.25,f=u*d,{_lodMax:m}=this,y=this._sizeLods[n],p=3*y*(n>m-_r?n-m+_r:0),g=4*(this._cubeSize-y);l.envMap.value=e.texture,l.roughness.value=f,l.mipInt.value=m-t,gr(r,p,g,3*y,2*y),s.setRenderTarget(r),s.render(a,Ro),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=m-n,gr(e,p,g,3*y,2*y),s.setRenderTarget(e),s.render(a,Ro)}_blur(e,t,n,s){let r=this._pingPongRenderTarget,o=Math.min(s,Math.PI)/Math.SQRT2;this._blurPass(e,r,t,n,o),this._blurPass(r,e,n,n,o)}_blurPass(e,t,n,s,r){let o=this._renderer,a=this._blurMaterial,l=this._lodMeshes[s];l.material=a;let c=a.uniforms;c.envMap.value=e.texture,c.sigma.value=r,c.mipInt.value=this._lodMax-n;let h=this._sizeLods[s],u=3*h*(s>this._lodMax-_r?s-this._lodMax+_r:0),d=4*(this._cubeSize-h);gr(t,u,d,3*h,2*h),o.setRenderTarget(t),o.render(l,Ro)}};function Dx(i){let e=[],t=[],n=i,s=i-_r+1+Ix;for(let r=0;r<s;r++){let o=Math.pow(2,n);e.push(o);let a=1/(o-2),l=-a,c=1+a,h=[l,l,c,l,c,c,l,l,c,c,l,c],u=6,d=6,f=3,m=new Float32Array(f*d*u),y=new Float32Array(f*d*u);for(let g=0;g<u;g++){let b=g%3*2/3-1,A=g>2?0:-1,x=[b,A,0,b+2/3,A,0,b+2/3,A+1,0,b,A,0,b+2/3,A+1,0,b,A+1,0];m.set(x,f*d*g);for(let S=0;S<d;S++){let M=h[S*2]*2-1,E=h[S*2+1]*2-1;g===0?xs.set(1,E,M):g===1?xs.set(-M,1,-E):g===2?xs.set(-M,E,1):g===3?xs.set(-1,E,-M):g===4?xs.set(-M,-1,E):xs.set(M,E,-1),xs.toArray(y,(g*d+S)*f)}}let p=new Et;p.setAttribute("position",new Nt(m,f)),p.setAttribute("outputDirection",new Nt(y,f)),t.push(new Ht(p,null)),n>_r&&n--}return{lodMeshes:t,sizeLods:e}}function bf(i,e,t){let n=new bn(i,e,t);return n.texture.mapping=yo,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function gr(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function Ux(i,e,t){return new Zt({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Lx,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Hl(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:hi,depthTest:!1,depthWrite:!1})}function Fx(i,e,t){return new Zt({name:"SphericalGaussianBlur",defines:{SAMPLES:Px,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:Hl(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:hi,depthTest:!1,depthWrite:!1})}function Mf(){return new Zt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Hl(),fragmentShader:`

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
		`,blending:hi,depthTest:!1,depthWrite:!1})}function Sf(){return new Zt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Hl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:hi,depthTest:!1,depthWrite:!1})}function Hl(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var kl=class extends bn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new qr(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Vi(5,5,5),r=new Zt({name:"CubemapFromEquirect",uniforms:_s(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:ln,blending:hi});r.uniforms.tEquirect.value=t;let o=new Ht(s,r),a=t.minFilter;return t.minFilter===Pn&&(t.minFilter=Pt),new Xa(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}};function Ox(i){let e=new WeakMap,t=new WeakMap,n=null;function s(d,f=!1){return d==null?null:f?o(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===$a||f===Ka)if(e.has(d)){let m=e.get(d).texture;return a(m,d.mapping)}else{let m=d.image;if(m&&m.height>0){let y=new kl(m.height);return y.fromEquirectangularTexture(i,d),e.set(d,y),d.addEventListener("dispose",c),a(y.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture){let f=d.mapping,m=f===$a||f===Ka,y=f===Wi||f===ms;if(m||y){let p=t.get(d),g=p!==void 0?p.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return n===null&&(n=new Bl(i)),p=m?n.fromEquirectangular(d,p):n.fromCubemap(d,p),p.texture.pmremVersion=d.pmremVersion,t.set(d,p),p.texture;if(p!==void 0)return p.texture;{let b=d.image;return m&&b&&b.height>0||y&&b&&l(b)?(n===null&&(n=new Bl(i)),p=m?n.fromEquirectangular(d):n.fromCubemap(d),p.texture.pmremVersion=d.pmremVersion,t.set(d,p),d.addEventListener("dispose",h),p.texture):null}}}return d}function a(d,f){return f===$a?d.mapping=Wi:f===Ka&&(d.mapping=ms),d}function l(d){let f=0,m=6;for(let y=0;y<m;y++)d[y]!==void 0&&f++;return f===m}function c(d){let f=d.target;f.removeEventListener("dispose",c);let m=e.get(f);m!==void 0&&(e.delete(f),m.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let m=t.get(f);m!==void 0&&(t.delete(f),m.dispose())}function u(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function Bx(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&ss("WebGLRenderer: "+n+" extension not supported."),s}}}function kx(i,e,t,n){let s={},r=new WeakMap;function o(u){let d=u.target;d.index!==null&&e.remove(d.index);for(let m in d.attributes)e.remove(d.attributes[m]);d.removeEventListener("dispose",o),delete s[d.id];let f=r.get(d);f&&(e.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function a(u,d){return s[d.id]===!0||(d.addEventListener("dispose",o),s[d.id]=!0,t.memory.geometries++),d}function l(u){let d=u.attributes;for(let f in d)e.update(d[f],i.ARRAY_BUFFER)}function c(u){let d=[],f=u.index,m=u.attributes.position,y=0;if(m===void 0)return;if(f!==null){let b=f.array;y=f.version;for(let A=0,x=b.length;A<x;A+=3){let S=b[A+0],M=b[A+1],E=b[A+2];d.push(S,M,M,E,E,S)}}else{let b=m.array;y=m.version;for(let A=0,x=b.length/3-1;A<x;A+=3){let S=A+0,M=A+1,E=A+2;d.push(S,M,M,E,E,S)}}let p=new(m.count>=65535?zr:kr)(d,1);p.version=y;let g=r.get(u);g&&e.remove(g),r.set(u,p)}function h(u){let d=r.get(u);if(d){let f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function zx(i,e,t){let n;function s(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,d){i.drawElements(n,d,r,u*o),t.update(d,n,1)}function c(u,d,f){f!==0&&(i.drawElementsInstanced(n,d,r,u*o,f),t.update(d,n,f))}function h(u,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,f);let y=0;for(let p=0;p<f;p++)y+=d[p];t.update(y,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Hx(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:je("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Vx(i,e,t){let n=new WeakMap,s=new Mt;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(a);if(d===void 0||d.count!==u){let w=function(){E.dispose(),n.delete(a),a.removeEventListener("dispose",w)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,y=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],b=a.morphAttributes.color||[],A=0;f===!0&&(A=1),m===!0&&(A=2),y===!0&&(A=3);let x=a.attributes.position.count*A,S=1;x>e.maxTextureSize&&(S=Math.ceil(x/e.maxTextureSize),x=e.maxTextureSize);let M=new Float32Array(x*S*4*u),E=new Or(M,x,S,u);E.type=Ln,E.needsUpdate=!0;let _=A*4;for(let N=0;N<u;N++){let R=p[N],C=g[N],O=b[N],P=x*S*4*N;for(let U=0;U<R.count;U++){let X=U*_;f===!0&&(s.fromBufferAttribute(R,U),M[P+X+0]=s.x,M[P+X+1]=s.y,M[P+X+2]=s.z,M[P+X+3]=0),m===!0&&(s.fromBufferAttribute(C,U),M[P+X+4]=s.x,M[P+X+5]=s.y,M[P+X+6]=s.z,M[P+X+7]=0),y===!0&&(s.fromBufferAttribute(O,U),M[P+X+8]=s.x,M[P+X+9]=s.y,M[P+X+10]=s.z,M[P+X+11]=O.itemSize===4?s.w:1)}}d={count:u,texture:E,size:new xe(x,S)},n.set(a,d),a.addEventListener("dispose",w)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let f=0;for(let y=0;y<c.length;y++)f+=c[y];let m=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",m),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function Gx(i,e,t,n,s){let r=new WeakMap;function o(c){let h=s.render.frame,u=c.geometry,d=e.get(c,u);if(r.get(d)!==h&&(e.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var Wx={[lh]:"LINEAR_TONE_MAPPING",[ch]:"REINHARD_TONE_MAPPING",[hh]:"CINEON_TONE_MAPPING",[uh]:"ACES_FILMIC_TONE_MAPPING",[fh]:"AGX_TONE_MAPPING",[ph]:"NEUTRAL_TONE_MAPPING",[dh]:"CUSTOM_TONE_MAPPING"};function Xx(i,e,t,n,s,r){let o=new bn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=new Et;c.setAttribute("position",new ht([-1,3,0,-1,-1,0,3,-1,0],3)),c.setAttribute("uv",new ht([0,2,0,0,2,0],2));let h=new Ua({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new Ht(c,h),d=new li(-1,1,1,-1,0,1),f=null,m=null,y=!1,p,g=null,b=[],A=!1;this.setSize=function(x,S){o.setSize(x,S),a!==null&&a.setSize(x,S),l!==null&&l.setSize(x,S);for(let M=0;M<b.length;M++){let E=b[M];E.setSize&&E.setSize(x,S)}},this.setEffects=function(x){b=x,A=b.length>0&&b[0].isRenderPass===!0;let S=o.width,M=o.height;b.length>0&&a===null&&(a=new bn(S,M,{type:Zn,depthBuffer:!1,stencilBuffer:!1}),l=new bn(S,M,{type:Zn,depthBuffer:!1,stencilBuffer:!1}));for(let E=0;E<b.length;E++){let _=b[E];_.setSize&&_.setSize(S,M)}},this.begin=function(x,S){if(y||x.toneMapping===$n&&b.length===0)return!1;if(g=S,S!==null){let M=S.width,E=S.height;(o.width!==M||o.height!==E)&&this.setSize(M,E)}return A===!1&&x.setRenderTarget(o),p=x.toneMapping,x.toneMapping=$n,!0},this.hasRenderPass=function(){return A},this.end=function(x,S){x.toneMapping=p,y=!0;let M=o,E=a;for(let _=0;_<b.length;_++){let w=b[_];w.enabled!==!1&&(w.render(x,E,M,S),w.needsSwap!==!1&&(M=E,E=E===a?l:a))}if(f!==x.outputColorSpace||m!==x.toneMapping){f=x.outputColorSpace,m=x.toneMapping,h.defines={},at.getTransfer(f)===yt&&(h.defines.SRGB_TRANSFER="");let _=Wx[m];_&&(h.defines[_]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=M.texture,x.setRenderTarget(g),x.render(u,d),g=null,y=!1},this.isCompositing=function(){return y},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),c.dispose(),h.dispose()}}var Gf=new nn,Oh=new Hi(1,1),Wf=new Or,Xf=new wa,qf=new qr,wf=[],Tf=[],Ef=new Float32Array(16),Af=new Float32Array(9),Cf=new Float32Array(4);function yr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=wf[s];if(r===void 0&&(r=new Float32Array(s),wf[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function Jt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function jt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Vl(i,e){let t=Tf[e];t===void 0&&(t=new Int32Array(e),Tf[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function qx(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Yx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Jt(t,e))return;i.uniform2fv(this.addr,e),jt(t,e)}}function $x(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Jt(t,e))return;i.uniform3fv(this.addr,e),jt(t,e)}}function Kx(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Jt(t,e))return;i.uniform4fv(this.addr,e),jt(t,e)}}function Zx(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Jt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),jt(t,e)}else{if(Jt(t,n))return;Cf.set(n),i.uniformMatrix2fv(this.addr,!1,Cf),jt(t,n)}}function Jx(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Jt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),jt(t,e)}else{if(Jt(t,n))return;Af.set(n),i.uniformMatrix3fv(this.addr,!1,Af),jt(t,n)}}function jx(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Jt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),jt(t,e)}else{if(Jt(t,n))return;Ef.set(n),i.uniformMatrix4fv(this.addr,!1,Ef),jt(t,n)}}function Qx(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function ey(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Jt(t,e))return;i.uniform2iv(this.addr,e),jt(t,e)}}function ty(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Jt(t,e))return;i.uniform3iv(this.addr,e),jt(t,e)}}function ny(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Jt(t,e))return;i.uniform4iv(this.addr,e),jt(t,e)}}function iy(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function sy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Jt(t,e))return;i.uniform2uiv(this.addr,e),jt(t,e)}}function ry(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Jt(t,e))return;i.uniform3uiv(this.addr,e),jt(t,e)}}function oy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Jt(t,e))return;i.uniform4uiv(this.addr,e),jt(t,e)}}function ay(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Oh.compareFunction=t.isReversedDepthBuffer()?Dl:Nl,r=Oh):r=Gf,t.setTexture2D(e||r,s)}function ly(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Xf,s)}function cy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||qf,s)}function hy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Wf,s)}function uy(i){switch(i){case 5126:return qx;case 35664:return Yx;case 35665:return $x;case 35666:return Kx;case 35674:return Zx;case 35675:return Jx;case 35676:return jx;case 5124:case 35670:return Qx;case 35667:case 35671:return ey;case 35668:case 35672:return ty;case 35669:case 35673:return ny;case 5125:return iy;case 36294:return sy;case 36295:return ry;case 36296:return oy;case 35678:case 36198:case 36298:case 36306:case 35682:return ay;case 35679:case 36299:case 36307:return ly;case 35680:case 36300:case 36308:case 36293:return cy;case 36289:case 36303:case 36311:case 36292:return hy}}function dy(i,e){i.uniform1fv(this.addr,e)}function fy(i,e){let t=yr(e,this.size,2);i.uniform2fv(this.addr,t)}function py(i,e){let t=yr(e,this.size,3);i.uniform3fv(this.addr,t)}function my(i,e){let t=yr(e,this.size,4);i.uniform4fv(this.addr,t)}function gy(i,e){let t=yr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function _y(i,e){let t=yr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function xy(i,e){let t=yr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function yy(i,e){i.uniform1iv(this.addr,e)}function vy(i,e){i.uniform2iv(this.addr,e)}function by(i,e){i.uniform3iv(this.addr,e)}function My(i,e){i.uniform4iv(this.addr,e)}function Sy(i,e){i.uniform1uiv(this.addr,e)}function wy(i,e){i.uniform2uiv(this.addr,e)}function Ty(i,e){i.uniform3uiv(this.addr,e)}function Ey(i,e){i.uniform4uiv(this.addr,e)}function Ay(i,e,t){let n=this.cache,s=e.length,r=Vl(t,s);Jt(n,r)||(i.uniform1iv(this.addr,r),jt(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=Oh:o=Gf;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function Cy(i,e,t){let n=this.cache,s=e.length,r=Vl(t,s);Jt(n,r)||(i.uniform1iv(this.addr,r),jt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Xf,r[o])}function Ry(i,e,t){let n=this.cache,s=e.length,r=Vl(t,s);Jt(n,r)||(i.uniform1iv(this.addr,r),jt(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||qf,r[o])}function Iy(i,e,t){let n=this.cache,s=e.length,r=Vl(t,s);Jt(n,r)||(i.uniform1iv(this.addr,r),jt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Wf,r[o])}function Py(i){switch(i){case 5126:return dy;case 35664:return fy;case 35665:return py;case 35666:return my;case 35674:return gy;case 35675:return _y;case 35676:return xy;case 5124:case 35670:return yy;case 35667:case 35671:return vy;case 35668:case 35672:return by;case 35669:case 35673:return My;case 5125:return Sy;case 36294:return wy;case 36295:return Ty;case 36296:return Ey;case 35678:case 36198:case 36298:case 36306:case 35682:return Ay;case 35679:case 36299:case 36307:return Cy;case 35680:case 36300:case 36308:case 36293:return Ry;case 36289:case 36303:case 36311:case 36292:return Iy}}var Bh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=uy(t.type)}},kh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Py(t.type)}},zh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},Uh=/(\w+)(\])?(\[|\.)?/g;function Rf(i,e){i.seq.push(e),i.map[e.id]=e}function Ly(i,e,t){let n=i.name,s=n.length;for(Uh.lastIndex=0;;){let r=Uh.exec(n),o=Uh.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Rf(t,c===void 0?new Bh(a,i,e):new kh(a,i,e));break}else{let u=t.map[a];u===void 0&&(u=new zh(a),Rf(t,u)),t=u}}}var xr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);Ly(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function If(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Ny=37297,Dy=0;function Uy(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var Pf=new tt;function Fy(i){at._getMatrix(Pf,at.workingColorSpace,i);let e=`mat3( ${Pf.elements.map(t=>t.toFixed(4))} )`;switch(at.getTransfer(i)){case Ur:return[e,"LinearTransferOETF"];case yt:return[e,"sRGBTransferOETF"];default:return $e("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Lf(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+Uy(i.getShaderSource(e),a)}else return r}function Oy(i,e){let t=Fy(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}var By={[lh]:"Linear",[ch]:"Reinhard",[hh]:"Cineon",[uh]:"ACESFilmic",[fh]:"AgX",[ph]:"Neutral",[dh]:"Custom"};function ky(i,e){let t=By[e];return t===void 0?($e("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Ol=new B;function zy(){at.getLuminanceCoefficients(Ol);let i=Ol.x.toFixed(4),e=Ol.y.toFixed(4),t=Ol.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Hy(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Po).join(`
`)}function Vy(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Gy(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function Po(i){return i!==""}function Nf(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Df(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Wy=/^[ \t]*#include +<([\w\d./]+)>/gm;function Hh(i){return i.replace(Wy,qy)}var Xy=new Map;function qy(i,e){let t=ot[e];if(t===void 0){let n=Xy.get(e);if(n!==void 0)t=ot[n],$e('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">")}return Hh(t)}var Yy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Uf(i){return i.replace(Yy,$y)}function $y(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Ff(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var Ky={[fs]:"SHADOWMAP_TYPE_PCF",[cr]:"SHADOWMAP_TYPE_VSM"};function Zy(i){return Ky[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Jy={[Wi]:"ENVMAP_TYPE_CUBE",[ms]:"ENVMAP_TYPE_CUBE",[yo]:"ENVMAP_TYPE_CUBE_UV"};function jy(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":Jy[i.envMapMode]||"ENVMAP_TYPE_CUBE"}var Qy={[ms]:"ENVMAP_MODE_REFRACTION"};function ev(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Qy[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var tv={[Ya]:"ENVMAP_BLENDING_MULTIPLY",[Kd]:"ENVMAP_BLENDING_MIX",[Zd]:"ENVMAP_BLENDING_ADD"};function nv(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":tv[i.combine]||"ENVMAP_BLENDING_NONE"}function iv(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function sv(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=Zy(t),c=jy(t),h=ev(t),u=nv(t),d=iv(t),f=Hy(t),m=Vy(r),y=s.createProgram(),p,g,b=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(Po).join(`
`),p.length>0&&(p+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(Po).join(`
`),g.length>0&&(g+=`
`)):(p=[Ff(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Po).join(`
`),g=[Ff(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==$n?"#define TONE_MAPPING":"",t.toneMapping!==$n?ot.tonemapping_pars_fragment:"",t.toneMapping!==$n?ky("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ot.colorspace_pars_fragment,Oy("linearToOutputTexel",t.outputColorSpace),zy(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Po).join(`
`)),o=Hh(o),o=Nf(o,t),o=Df(o,t),a=Hh(a),a=Nf(a,t),a=Df(a,t),o=Uf(o),a=Uf(a),t.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,p=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,g=["#define varying in",t.glslVersion===wh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===wh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let A=b+p+o,x=b+g+a,S=If(s,s.VERTEX_SHADER,A),M=If(s,s.FRAGMENT_SHADER,x);s.attachShader(y,S),s.attachShader(y,M),t.index0AttributeName!==void 0?s.bindAttribLocation(y,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(y,0,"position"),s.linkProgram(y);function E(R){if(i.debug.checkShaderErrors){let C=s.getProgramInfoLog(y)||"",O=s.getShaderInfoLog(S)||"",P=s.getShaderInfoLog(M)||"",U=C.trim(),X=O.trim(),G=P.trim(),Z=!0,W=!0;if(s.getProgramParameter(y,s.LINK_STATUS)===!1)if(Z=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,y,S,M);else{let V=Lf(s,S,"vertex"),ee=Lf(s,M,"fragment");je("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(y,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+U+`
`+V+`
`+ee)}else U!==""?$e("WebGLProgram: Program Info Log:",U):(X===""||G==="")&&(W=!1);W&&(R.diagnostics={runnable:Z,programLog:U,vertexShader:{log:X,prefix:p},fragmentShader:{log:G,prefix:g}})}s.deleteShader(S),s.deleteShader(M),_=new xr(s,y),w=Gy(s,y)}let _;this.getUniforms=function(){return _===void 0&&E(this),_};let w;this.getAttributes=function(){return w===void 0&&E(this),w};let N=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return N===!1&&(N=s.getProgramParameter(y,Ny)),N},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(y),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Dy++,this.cacheKey=e,this.usedTimes=1,this.program=y,this.vertexShader=S,this.fragmentShader=M,this}var rv=0,Vh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Gh(e),t.set(e,n)),n}},Gh=class{constructor(e){this.id=rv++,this.code=e,this.usedTimes=0}};function ov(i){return i===qi||i===wo||i===To}function av(i,e,t,n,s,r){let o=new Ys,a=new Vh,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d=n.precision,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(_){return l.add(_),_===0?"uv":`uv${_}`}function y(_,w,N,R,C,O){let P=R.fog,U=C.geometry,X=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?R.environment:null,G=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,Z=e.get(_.envMap||X,G),W=Z&&Z.mapping===yo?Z.image.height:null,V=f[_.type];_.precision!==null&&(d=n.getMaxPrecision(_.precision),d!==_.precision&&$e("WebGLProgram.getParameters:",_.precision,"not supported, using",d,"instead."));let ee=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,ge=ee!==void 0?ee.length:0,ve=0;U.morphAttributes.position!==void 0&&(ve=1),U.morphAttributes.normal!==void 0&&(ve=2),U.morphAttributes.color!==void 0&&(ve=3);let Re,Le,Fe,re;if(V){let vt=di[V];Re=vt.vertexShader,Le=vt.fragmentShader}else{Re=_.vertexShader,Le=_.fragmentShader;let vt=a.getVertexShaderStage(_),gt=a.getFragmentShaderStage(_);a.update(_,vt,gt),Fe=vt.id,re=gt.id}let L=i.getRenderTarget(),le=i.state.buffers.depth.getReversed(),F=C.isInstancedMesh===!0,H=C.isBatchedMesh===!0,Q=!!_.map,ue=!!_.matcap,D=!!Z,z=!!_.aoMap,J=!!_.lightMap,te=!!_.bumpMap&&_.wireframe===!1,ce=!!_.normalMap,oe=!!_.displacementMap,fe=!!_.emissiveMap,pe=!!_.metalnessMap,Ie=!!_.roughnessMap,k=_.anisotropy>0,Me=_.clearcoat>0,Ve=_.dispersion>0,I=_.retroreflectivity>0,v=_.iridescence>0,K=_.sheen>0,j=_.transmission>0,se=k&&!!_.anisotropyMap,_e=Me&&!!_.clearcoatMap,ye=Me&&!!_.clearcoatNormalMap,q=Me&&!!_.clearcoatRoughnessMap,he=v&&!!_.iridescenceMap,be=v&&!!_.iridescenceThicknessMap,Ee=K&&!!_.sheenColorMap,we=K&&!!_.sheenRoughnessMap,Ae=!!_.specularMap,ze=!!_.specularColorMap,Ke=!!_.specularIntensityMap,Je=j&&!!_.transmissionMap,$=j&&!!_.thicknessMap,Se=!!_.gradientMap,de=!!_.alphaMap,Ce=_.alphaTest>0,Te=!!_.alphaHash,me=!!_.extensions,Xe=$n;_.toneMapped&&(L===null||L.isXRRenderTarget===!0)&&(Xe=i.toneMapping);let He={shaderID:V,shaderType:_.type,shaderName:_.name,vertexShader:Re,fragmentShader:Le,defines:_.defines,customVertexShaderID:Fe,customFragmentShaderID:re,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:d,batching:H,batchingColor:H&&C._colorsTexture!==null,instancing:F,instancingColor:F&&C.instanceColor!==null,instancingMorph:F&&C.morphTexture!==null,outputColorSpace:L===null?i.outputColorSpace:L.isXRRenderTarget===!0?L.texture.colorSpace:at.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Q,matcap:ue,envMap:D,envMapMode:D&&Z.mapping,envMapCubeUVHeight:W,aoMap:z,lightMap:J,bumpMap:te,normalMap:ce,displacementMap:oe,emissiveMap:fe,normalMapObjectSpace:ce&&_.normalMapType===ef,normalMapTangentSpace:ce&&_.normalMapType===Ao,packedNormalMap:ce&&_.normalMapType===Ao&&ov(_.normalMap.format),metalnessMap:pe,roughnessMap:Ie,anisotropy:k,anisotropyMap:se,clearcoat:Me,clearcoatMap:_e,clearcoatNormalMap:ye,clearcoatRoughnessMap:q,dispersion:Ve,retroreflection:I,iridescence:v,iridescenceMap:he,iridescenceThicknessMap:be,sheen:K,sheenColorMap:Ee,sheenRoughnessMap:we,specularMap:Ae,specularColorMap:ze,specularIntensityMap:Ke,transmission:j,transmissionMap:Je,thicknessMap:$,gradientMap:Se,opaque:_.transparent===!1&&_.blending===hr&&_.alphaToCoverage===!1,alphaMap:de,alphaTest:Ce,alphaHash:Te,combine:_.combine,mapUv:Q&&m(_.map.channel),aoMapUv:z&&m(_.aoMap.channel),lightMapUv:J&&m(_.lightMap.channel),bumpMapUv:te&&m(_.bumpMap.channel),normalMapUv:ce&&m(_.normalMap.channel),displacementMapUv:oe&&m(_.displacementMap.channel),emissiveMapUv:fe&&m(_.emissiveMap.channel),metalnessMapUv:pe&&m(_.metalnessMap.channel),roughnessMapUv:Ie&&m(_.roughnessMap.channel),anisotropyMapUv:se&&m(_.anisotropyMap.channel),clearcoatMapUv:_e&&m(_.clearcoatMap.channel),clearcoatNormalMapUv:ye&&m(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:q&&m(_.clearcoatRoughnessMap.channel),iridescenceMapUv:he&&m(_.iridescenceMap.channel),iridescenceThicknessMapUv:be&&m(_.iridescenceThicknessMap.channel),sheenColorMapUv:Ee&&m(_.sheenColorMap.channel),sheenRoughnessMapUv:we&&m(_.sheenRoughnessMap.channel),specularMapUv:Ae&&m(_.specularMap.channel),specularColorMapUv:ze&&m(_.specularColorMap.channel),specularIntensityMapUv:Ke&&m(_.specularIntensityMap.channel),transmissionMapUv:Je&&m(_.transmissionMap.channel),thicknessMapUv:$&&m(_.thicknessMap.channel),alphaMapUv:de&&m(_.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(ce||k),vertexNormals:!!U.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!U.attributes.uv&&(Q||de),fog:!!P,useFog:_.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||U.attributes.normal===void 0&&ce===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:le,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:ge,morphTextureStride:ve,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numLightProbeGrids:O.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&N.length>0,shadowMapType:i.shadowMap.type,toneMapping:Xe,decodeVideoTexture:Q&&_.map.isVideoTexture===!0&&at.getTransfer(_.map.colorSpace)===yt,decodeVideoTextureEmissive:fe&&_.emissiveMap.isVideoTexture===!0&&at.getTransfer(_.emissiveMap.colorSpace)===yt,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===qt,flipSided:_.side===ln,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:me&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(me&&_.extensions.multiDraw===!0||H)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return He.vertexUv1s=l.has(1),He.vertexUv2s=l.has(2),He.vertexUv3s=l.has(3),l.clear(),He}function p(_){let w=[];if(_.shaderID?w.push(_.shaderID):(w.push(_.customVertexShaderID),w.push(_.customFragmentShaderID)),_.defines!==void 0)for(let N in _.defines)w.push(N),w.push(_.defines[N]);return _.isRawShaderMaterial===!1&&(g(w,_),b(w,_),w.push(i.outputColorSpace)),w.push(_.customProgramCacheKey),w.join()}function g(_,w){_.push(w.precision),_.push(w.outputColorSpace),_.push(w.envMapMode),_.push(w.envMapCubeUVHeight),_.push(w.mapUv),_.push(w.alphaMapUv),_.push(w.lightMapUv),_.push(w.aoMapUv),_.push(w.bumpMapUv),_.push(w.normalMapUv),_.push(w.displacementMapUv),_.push(w.emissiveMapUv),_.push(w.metalnessMapUv),_.push(w.roughnessMapUv),_.push(w.anisotropyMapUv),_.push(w.clearcoatMapUv),_.push(w.clearcoatNormalMapUv),_.push(w.clearcoatRoughnessMapUv),_.push(w.iridescenceMapUv),_.push(w.iridescenceThicknessMapUv),_.push(w.sheenColorMapUv),_.push(w.sheenRoughnessMapUv),_.push(w.specularMapUv),_.push(w.specularColorMapUv),_.push(w.specularIntensityMapUv),_.push(w.transmissionMapUv),_.push(w.thicknessMapUv),_.push(w.combine),_.push(w.fogExp2),_.push(w.sizeAttenuation),_.push(w.morphTargetsCount),_.push(w.morphAttributeCount),_.push(w.numSunLights),_.push(w.numDirLights),_.push(w.numPointLights),_.push(w.numSpotLights),_.push(w.numSpotLightMaps),_.push(w.numHemiLights),_.push(w.numRectAreaLights),_.push(w.numSunLightShadows),_.push(w.numDirLightShadows),_.push(w.numPointLightShadows),_.push(w.numSpotLightShadows),_.push(w.numSpotLightShadowsWithMaps),_.push(w.numLightProbes),_.push(w.shadowMapType),_.push(w.toneMapping),_.push(w.numClippingPlanes),_.push(w.numClipIntersection),_.push(w.depthPacking)}function b(_,w){o.disableAll(),w.instancing&&o.enable(0),w.instancingColor&&o.enable(1),w.instancingMorph&&o.enable(2),w.matcap&&o.enable(3),w.envMap&&o.enable(4),w.normalMapObjectSpace&&o.enable(5),w.normalMapTangentSpace&&o.enable(6),w.clearcoat&&o.enable(7),w.iridescence&&o.enable(8),w.alphaTest&&o.enable(9),w.vertexColors&&o.enable(10),w.vertexAlphas&&o.enable(11),w.vertexUv1s&&o.enable(12),w.vertexUv2s&&o.enable(13),w.vertexUv3s&&o.enable(14),w.vertexTangents&&o.enable(15),w.anisotropy&&o.enable(16),w.alphaHash&&o.enable(17),w.batching&&o.enable(18),w.dispersion&&o.enable(19),w.retroreflection&&o.enable(24),w.batchingColor&&o.enable(20),w.gradientMap&&o.enable(21),w.packedNormalMap&&o.enable(22),w.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),w.fog&&o.enable(0),w.useFog&&o.enable(1),w.flatShading&&o.enable(2),w.logarithmicDepthBuffer&&o.enable(3),w.reversedDepthBuffer&&o.enable(4),w.skinning&&o.enable(5),w.morphTargets&&o.enable(6),w.morphNormals&&o.enable(7),w.morphColors&&o.enable(8),w.premultipliedAlpha&&o.enable(9),w.shadowMapEnabled&&o.enable(10),w.doubleSided&&o.enable(11),w.flipSided&&o.enable(12),w.useDepthPacking&&o.enable(13),w.dithering&&o.enable(14),w.transmission&&o.enable(15),w.sheen&&o.enable(16),w.opaque&&o.enable(17),w.pointsUvs&&o.enable(18),w.decodeVideoTexture&&o.enable(19),w.decodeVideoTextureEmissive&&o.enable(20),w.alphaToCoverage&&o.enable(21),w.numLightProbeGrids>0&&o.enable(22),w.hasPositionAttribute&&o.enable(23),_.push(o.mask)}function A(_){let w=f[_.type],N;if(w){let R=di[w];N=Ul.clone(R.uniforms)}else N=_.uniforms;return N}function x(_,w){let N=h.get(w);return N!==void 0?++N.usedTimes:(N=new sv(i,w,_,s),c.push(N),h.set(w,N)),N}function S(_){if(--_.usedTimes===0){let w=c.indexOf(_);c[w]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function M(_){a.remove(_)}function E(){a.dispose()}return{getParameters:y,getProgramCacheKey:p,getUniforms:A,acquireProgram:x,releaseProgram:S,releaseShaderCache:M,programs:c,dispose:E}}function lv(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function cv(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Of(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Bf(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function a(d,f,m,y,p,g){let b=i[e];return b===void 0?(b={id:d.id,object:d,geometry:f,material:m,materialVariant:o(d),groupOrder:y,renderOrder:d.renderOrder,z:p,group:g},i[e]=b):(b.id=d.id,b.object=d,b.geometry=f,b.material=m,b.materialVariant=o(d),b.groupOrder=y,b.renderOrder=d.renderOrder,b.z=p,b.group=g),e++,b}function l(d,f,m,y,p,g,b){b.reversedDepth===!0&&(p=-p);let A=a(d,f,m,y,p,g);m.transmission>0?n.push(A):m.transparent===!0?s.push(A):t.push(A)}function c(d,f,m,y,p,g){let b=a(d,f,m,y,p,g);m.transmission>0?n.unshift(b):m.transparent===!0?s.unshift(b):t.unshift(b)}function h(d,f){t.length>1&&t.sort(d||cv),n.length>1&&n.sort(f||Of),s.length>1&&s.sort(f||Of)}function u(){for(let d=e,f=i.length;d<f;d++){let m=i[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function hv(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new Bf,i.set(n,[o])):s>=r.length?(o=new Bf,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function uv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new B,color:new qe};break;case"SpotLight":t={position:new B,direction:new B,color:new qe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new B,color:new qe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new B,skyColor:new qe,groundColor:new qe};break;case"RectAreaLight":t={color:new qe,position:new B,halfWidth:new B,halfHeight:new B};break}return i[e.id]=t,t}}}function dv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var fv=0;function pv(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function mv(i){let e=new uv,t=dv(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new B);let s=new B,r=new et,o=new et;function a(c){let h=0,u=0,d=0;for(let C=0;C<9;C++)n.probe[C].set(0,0,0);let f=0,m=0,y=0,p=0,g=0,b=0,A=0,x=0,S=0,M=0,E=0,_=0,w=0,N=0;c.sort(pv);for(let C=0,O=c.length;C<O;C++){let P=c[C],U=P.color,X=P.intensity,G=P.distance,Z=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===qi?Z=P.shadow.map.texture:Z=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)h+=U.r*X,u+=U.g*X,d+=U.b*X;else if(P.isLightProbe){for(let W=0;W<9;W++)n.probe[W].addScaledVector(P.sh.coefficients[W],X);N++}else if(P.isSunLight){let W=e.get(P);if(W.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let V=P.shadow,ee=t.get(P);ee.shadowIntensity=V.intensity,ee.shadowBias=V.bias,ee.shadowNormalBias=V.normalBias,ee.shadowRadius=V.radius,ee.shadowMapSize.copy(V.mapSize).multiply(V.getFrameExtents()),n.sunShadow[m]=ee,n.sunShadowMap[m]=Z;let ge=V.getViewportCount();for(let ve=0;ve<ge;ve++)n.sunShadowMatrix[y+ve]=V.getMatrix(ve),n.sunShadowCascade[y+ve]=V._cascadeData[ve];y+=ge,m++}n.sun[f]=W,f++}else if(P.isDirectionalLight){let W=e.get(P);if(W.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let V=P.shadow,ee=t.get(P);ee.shadowIntensity=V.intensity,ee.shadowBias=V.bias,ee.shadowNormalBias=V.normalBias,ee.shadowRadius=V.radius,ee.shadowMapSize=V.mapSize,n.directionalShadow[p]=ee,n.directionalShadowMap[p]=Z,n.directionalShadowMatrix[p]=P.shadow.matrix,S++}n.directional[p]=W,p++}else if(P.isSpotLight){let W=e.get(P);W.position.setFromMatrixPosition(P.matrixWorld),W.color.copy(U).multiplyScalar(X),W.distance=G,W.coneCos=Math.cos(P.angle),W.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),W.decay=P.decay,n.spot[b]=W;let V=P.shadow;if(P.map&&(n.spotLightMap[_]=P.map,_++,V.updateMatrices(P),P.castShadow&&w++),n.spotLightMatrix[b]=V.matrix,P.castShadow){let ee=t.get(P);ee.shadowIntensity=V.intensity,ee.shadowBias=V.bias,ee.shadowNormalBias=V.normalBias,ee.shadowRadius=V.radius,ee.shadowMapSize=V.mapSize,n.spotShadow[b]=ee,n.spotShadowMap[b]=Z,E++}b++}else if(P.isRectAreaLight){let W=e.get(P);W.color.copy(U).multiplyScalar(X),W.halfWidth.set(P.width*.5,0,0),W.halfHeight.set(0,P.height*.5,0),n.rectArea[A]=W,A++}else if(P.isPointLight){let W=e.get(P);if(W.color.copy(P.color).multiplyScalar(P.intensity),W.distance=P.distance,W.decay=P.decay,P.castShadow){let V=P.shadow,ee=t.get(P);ee.shadowIntensity=V.intensity,ee.shadowBias=V.bias,ee.shadowNormalBias=V.normalBias,ee.shadowRadius=V.radius,ee.shadowMapSize=V.mapSize,ee.shadowCameraNear=V.camera.near,ee.shadowCameraFar=V.camera.far,n.pointShadow[g]=ee,n.pointShadowMap[g]=Z,n.pointShadowMatrix[g]=P.shadow.matrix,M++}n.point[g]=W,g++}else if(P.isHemisphereLight){let W=e.get(P);W.skyColor.copy(P.color).multiplyScalar(X),W.groundColor.copy(P.groundColor).multiplyScalar(X),n.hemi[x]=W,x++}}A>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Pe.LTC_FLOAT_1,n.rectAreaLTC2=Pe.LTC_FLOAT_2):(n.rectAreaLTC1=Pe.LTC_HALF_1,n.rectAreaLTC2=Pe.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let R=n.hash;(R.sunLength!==f||R.directionalLength!==p||R.pointLength!==g||R.spotLength!==b||R.rectAreaLength!==A||R.hemiLength!==x||R.numSunShadows!==m||R.numDirectionalShadows!==S||R.numPointShadows!==M||R.numSpotShadows!==E||R.numSpotMaps!==_||R.numLightProbes!==N)&&(n.sun.length=f,n.directional.length=p,n.spot.length=b,n.rectArea.length=A,n.point.length=g,n.hemi.length=x,n.sunShadow.length=m,n.sunShadowMap.length=m,n.sunShadowMatrix.length=y,n.sunShadowCascade.length=y,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.directionalShadowMatrix.length=S,n.pointShadow.length=M,n.pointShadowMap.length=M,n.pointShadowMatrix.length=M,n.spotShadow.length=E,n.spotShadowMap.length=E,n.spotLightMatrix.length=E+_-w,n.spotLightMap.length=_,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=N,R.sunLength=f,R.directionalLength=p,R.pointLength=g,R.spotLength=b,R.rectAreaLength=A,R.hemiLength=x,R.numSunShadows=m,R.numDirectionalShadows=S,R.numPointShadows=M,R.numSpotShadows=E,R.numSpotMaps=_,R.numLightProbes=N,n.version=fv++)}function l(c,h){let u=0,d=0,f=0,m=0,y=0,p=0,g=h.matrixWorldInverse;for(let b=0,A=c.length;b<A;b++){let x=c[b];if(x.isSunLight){let S=n.sun[u];S.direction.setFromMatrixPosition(x.matrixWorld),S.direction.transformDirection(g),u++}else if(x.isDirectionalLight){let S=n.directional[d];S.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(g),d++}else if(x.isSpotLight){let S=n.spot[m];S.position.setFromMatrixPosition(x.matrixWorld),S.position.applyMatrix4(g),S.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(g),m++}else if(x.isRectAreaLight){let S=n.rectArea[y];S.position.setFromMatrixPosition(x.matrixWorld),S.position.applyMatrix4(g),o.identity(),r.copy(x.matrixWorld),r.premultiply(g),o.extractRotation(r),S.halfWidth.set(x.width*.5,0,0),S.halfHeight.set(0,x.height*.5,0),S.halfWidth.applyMatrix4(o),S.halfHeight.applyMatrix4(o),y++}else if(x.isPointLight){let S=n.point[f];S.position.setFromMatrixPosition(x.matrixWorld),S.position.applyMatrix4(g),f++}else if(x.isHemisphereLight){let S=n.hemi[p];S.direction.setFromMatrixPosition(x.matrixWorld),S.direction.transformDirection(g),p++}}}return{setup:a,setupView:l,state:n}}function kf(i){let e=new mv(i),t=[],n=[],s=[];function r(d){u.camera=d,t.length=0,n.length=0,s.length=0}function o(d){t.push(d)}function a(d){n.push(d)}function l(d){s.push(d)}function c(){e.setup(t)}function h(d){e.setupView(t,d)}let u={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:c,setupLightsView:h,pushLight:o,pushShadow:a,pushLightProbeGrid:l}}function gv(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new kf(i),e.set(s,[a])):r>=o.length?(a=new kf(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var _v=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,xv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,yv=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],vv=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],zf=new et,Io=new B,Fh=new B;function bv(i,e,t){let n=new js,s=new xe,r=new xe,o=new Mt,a=new Fa,l=new Oa,c={},h=t.maxTextureSize,u={[ci]:ln,[ln]:ci,[qt]:qt},d=new Zt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new xe},radius:{value:4}},vertexShader:_v,fragmentShader:xv}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let m=new Et;m.setAttribute("position",new Nt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Ht(m,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=fs;let g=this.type;this.render=function(M,E,_){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||M.length===0)return;this.type===Id&&($e("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=fs);let w=i.getRenderTarget(),N=i.getActiveCubeFace(),R=i.getActiveMipmapLevel(),C=i.state;C.setBlending(hi),C.buffers.depth.getReversed()===!0?C.buffers.color.setClear(0,0,0,0):C.buffers.color.setClear(1,1,1,1),C.buffers.depth.setTest(!0),C.setScissorTest(!1);let O=g!==this.type;O&&E.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(U=>U.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,U=M.length;P<U;P++){let X=M[P],G=X.shadow;if(G===void 0){$e("WebGLShadowMap:",X,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);let Z=G.getFrameExtents();s.multiply(Z),r.copy(G.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/Z.x),s.x=r.x*Z.x,G.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/Z.y),s.y=r.y*Z.y,G.mapSize.y=r.y));let W=i.state.buffers.depth.getReversed();if(G.camera._reversedDepth=W,G.map===null||O===!0){if(G.map!==null&&(G.map.depthTexture!==null&&(G.map.depthTexture.dispose(),G.map.depthTexture=null),G.map.dispose()),this.type===cr){if(X.isPointLight){$e("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}G.map=new bn(s.x,s.y,{format:qi,type:Zn,minFilter:Pt,magFilter:Pt,generateMipmaps:!1}),G.map.texture.name=X.name+".shadowMap",G.map.depthTexture=new Hi(s.x,s.y,Ln),G.map.depthTexture.name=X.name+".shadowMapDepth",G.map.depthTexture.format=ni,G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=kt,G.map.depthTexture.magFilter=kt}else X.isPointLight?(G.map=new kl(s.x),G.map.depthTexture=new Aa(s.x,Kn)):(G.map=new bn(s.x,s.y),G.map.depthTexture=new Hi(s.x,s.y,Kn)),G.map.depthTexture.name=X.name+".shadowMap",G.map.depthTexture.format=ni,this.type===fs?(G.map.depthTexture.compareFunction=W?Dl:Nl,G.map.depthTexture.minFilter=Pt,G.map.depthTexture.magFilter=Pt):(G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=kt,G.map.depthTexture.magFilter=kt);G.camera.updateProjectionMatrix()}G.map.isWebGLCubeRenderTarget!==!0&&(G.map.width!==s.x||G.map.height!==s.y)&&G.map.setSize(s.x,s.y);let V=G.map.isWebGLCubeRenderTarget?6:G.getViewportCount();X.isPointLight!==!0&&G.updateMatrices(X,_);for(let ee=0;ee<V;ee++){let ge=G.getCamera(ee);if(X.isPointLight){let ve=G.camera,Re=G.matrix,Le=X.distance||ve.far;Le!==ve.far&&(ve.far=Le,ve.updateProjectionMatrix()),Io.setFromMatrixPosition(X.matrixWorld),ve.position.copy(Io),Fh.copy(ve.position),Fh.add(yv[ee]),ve.up.copy(vv[ee]),ve.lookAt(Fh),ve.updateMatrixWorld(),Re.makeTranslation(-Io.x,-Io.y,-Io.z),zf.multiplyMatrices(ve.projectionMatrix,ve.matrixWorldInverse),G._frustum.setFromProjectionMatrix(zf,ve.coordinateSystem,ve.reversedDepth)}if(G.map.isWebGLCubeRenderTarget)i.setRenderTarget(G.map,ee),i.clear();else{ee===0&&(i.setRenderTarget(G.map),i.clear());let ve=G.getViewport(ee);o.set(r.x*ve.x,r.y*ve.y,r.x*ve.z,r.y*ve.w),C.viewport(o)}n=G.getFrustum(ee),x(E,_,ge,X,this.type)}G.isPointLightShadow!==!0&&this.type===cr&&b(G,_),G.needsUpdate=!1}g=this.type,p.needsUpdate=!1,i.setRenderTarget(w,N,R)};function b(M,E){let _=e.update(y);d.defines.VSM_SAMPLES!==M.blurSamples&&(d.defines.VSM_SAMPLES=M.blurSamples,f.defines.VSM_SAMPLES=M.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),M.mapPass===null?M.mapPass=new bn(s.x,s.y,{format:qi,type:Zn}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),d.uniforms.shadow_pass.value=M.map.depthTexture,d.uniforms.resolution.value.set(M.map.width,M.map.height),d.uniforms.radius.value=M.radius,i.setRenderTarget(M.mapPass),i.clear(),i.renderBufferDirect(E,null,_,d,y,null),f.uniforms.shadow_pass.value=M.mapPass.texture,f.uniforms.resolution.value.set(M.map.width,M.map.height),f.uniforms.radius.value=M.radius,i.setRenderTarget(M.map),i.clear(),i.renderBufferDirect(E,null,_,f,y,null)}function A(M,E,_,w){let N=null,R=_.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(R!==void 0)N=R;else if(N=_.isPointLight===!0?l:a,i.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){let C=N.uuid,O=E.uuid,P=c[C];P===void 0&&(P={},c[C]=P);let U=P[O];U===void 0&&(U=N.clone(),P[O]=U,E.addEventListener("dispose",S)),N=U}if(N.visible=E.visible,N.wireframe=E.wireframe,w===cr?N.side=E.shadowSide!==null?E.shadowSide:E.side:N.side=E.shadowSide!==null?E.shadowSide:u[E.side],N.alphaMap=E.alphaMap,N.alphaTest=E.alphaToCoverage===!0?.5:E.alphaTest,N.map=E.map,N.clipShadows=E.clipShadows,N.clippingPlanes=E.clippingPlanes,N.clipIntersection=E.clipIntersection,N.displacementMap=E.displacementMap,N.displacementScale=E.displacementScale,N.displacementBias=E.displacementBias,N.wireframeLinewidth=E.wireframeLinewidth,N.linewidth=E.linewidth,_.isPointLight===!0&&N.isMeshDistanceMaterial===!0){let C=i.properties.get(N);C.light=_}return N}function x(M,E,_,w,N){if(M.visible===!1)return;if(M.layers.test(E.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&N===cr)&&(!M.frustumCulled||M.intersectsFrustum(n))){M.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,M.matrixWorld);let O=e.update(M),P=M.material;if(Array.isArray(P)){let U=O.groups;for(let X=0,G=U.length;X<G;X++){let Z=U[X],W=P[Z.materialIndex];if(W&&W.visible){let V=A(M,W,w,N);M.onBeforeShadow(i,M,E,_,O,V,Z),i.renderBufferDirect(_,null,O,V,M,Z),M.onAfterShadow(i,M,E,_,O,V,Z)}}}else if(P.visible){let U=A(M,P,w,N);M.onBeforeShadow(i,M,E,_,O,U,null),i.renderBufferDirect(_,null,O,U,M,null),M.onAfterShadow(i,M,E,_,O,U,null)}}let C=M.children;for(let O=0,P=C.length;O<P;O++)x(C[O],E,_,w,N)}function S(M){M.target.removeEventListener("dispose",S);for(let _ in c){let w=c[_],N=M.target.uuid;N in w&&(w[N].dispose(),delete w[N])}}}function Mv(i,e){function t(){let $=!1,Se=new Mt,de=null,Ce=new Mt(0,0,0,0);return{setMask:function(Te){de!==Te&&!$&&(i.colorMask(Te,Te,Te,Te),de=Te)},setLocked:function(Te){$=Te},setClear:function(Te,me,Xe,He,vt){vt===!0&&(Te*=He,me*=He,Xe*=He),Se.set(Te,me,Xe,He),Ce.equals(Se)===!1&&(i.clearColor(Te,me,Xe,He),Ce.copy(Se))},reset:function(){$=!1,de=null,Ce.set(-1,0,0,0)}}}function n(){let $=!1,Se=!1,de=null,Ce=null,Te=null;return{setReversed:function(me){if(Se!==me){let Xe=e.get("EXT_clip_control");me?Xe.clipControlEXT(Xe.LOWER_LEFT_EXT,Xe.ZERO_TO_ONE_EXT):Xe.clipControlEXT(Xe.LOWER_LEFT_EXT,Xe.NEGATIVE_ONE_TO_ONE_EXT),Se=me;let He=Te;Te=null,this.setClear(He)}},getReversed:function(){return Se},setTest:function(me){me?L(i.DEPTH_TEST):le(i.DEPTH_TEST)},setMask:function(me){de!==me&&!$&&(i.depthMask(me),de=me)},setFunc:function(me){if(Se&&(me=df[me]),Ce!==me){switch(me){case ma:i.depthFunc(i.NEVER);break;case ga:i.depthFunc(i.ALWAYS);break;case _a:i.depthFunc(i.LESS);break;case Vs:i.depthFunc(i.LEQUAL);break;case xa:i.depthFunc(i.EQUAL);break;case ya:i.depthFunc(i.GEQUAL);break;case va:i.depthFunc(i.GREATER);break;case ba:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Ce=me}},setLocked:function(me){$=me},setClear:function(me){Te!==me&&(Te=me,Se&&(me=1-me),i.clearDepth(me))},reset:function(){$=!1,de=null,Ce=null,Te=null,Se=!1}}}function s(){let $=!1,Se=null,de=null,Ce=null,Te=null,me=null,Xe=null,He=null,vt=null;return{setTest:function(gt){$||(gt?L(i.STENCIL_TEST):le(i.STENCIL_TEST))},setMask:function(gt){Se!==gt&&!$&&(i.stencilMask(gt),Se=gt)},setFunc:function(gt,an,Nn){(de!==gt||Ce!==an||Te!==Nn)&&(i.stencilFunc(gt,an,Nn),de=gt,Ce=an,Te=Nn)},setOp:function(gt,an,Nn){(me!==gt||Xe!==an||He!==Nn)&&(i.stencilOp(gt,an,Nn),me=gt,Xe=an,He=Nn)},setLocked:function(gt){$=gt},setClear:function(gt){vt!==gt&&(i.clearStencil(gt),vt=gt)},reset:function(){$=!1,Se=null,de=null,Ce=null,Te=null,me=null,Xe=null,He=null,vt=null}}}let r=new t,o=new n,a=new s,l=new WeakMap,c=new WeakMap,h={},u={},d={},f=new WeakMap,m=[],y=null,p=!1,g=null,b=null,A=null,x=null,S=null,M=null,E=null,_=new qe(0,0,0),w=0,N=!1,R=null,C=null,O=null,P=null,U=null,X=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,Z=0,W=i.getParameter(i.VERSION);W.indexOf("WebGL")!==-1?(Z=parseFloat(/^WebGL (\d)/.exec(W)[1]),G=Z>=1):W.indexOf("OpenGL ES")!==-1&&(Z=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),G=Z>=2);let V=null,ee={},ge=i.getParameter(i.SCISSOR_BOX),ve=i.getParameter(i.VIEWPORT),Re=new Mt().fromArray(ge),Le=new Mt().fromArray(ve);function Fe($,Se,de,Ce){let Te=new Uint8Array(4),me=i.createTexture();i.bindTexture($,me),i.texParameteri($,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri($,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Xe=0;Xe<de;Xe++)$===i.TEXTURE_3D||$===i.TEXTURE_2D_ARRAY?i.texImage3D(Se,0,i.RGBA,1,1,Ce,0,i.RGBA,i.UNSIGNED_BYTE,Te):i.texImage2D(Se+Xe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Te);return me}let re={};re[i.TEXTURE_2D]=Fe(i.TEXTURE_2D,i.TEXTURE_2D,1),re[i.TEXTURE_CUBE_MAP]=Fe(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),re[i.TEXTURE_2D_ARRAY]=Fe(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),re[i.TEXTURE_3D]=Fe(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),L(i.DEPTH_TEST),o.setFunc(Vs),te(!1),ce(ih),L(i.CULL_FACE),z(hi);function L($){h[$]!==!0&&(i.enable($),h[$]=!0)}function le($){h[$]!==!1&&(i.disable($),h[$]=!1)}function F($,Se){return d[$]!==Se?(i.bindFramebuffer($,Se),d[$]=Se,$===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=Se),$===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=Se),!0):!1}function H($,Se){let de=m,Ce=!1;if($){de=f.get(Se),de===void 0&&(de=[],f.set(Se,de));let Te=$.textures;if(de.length!==Te.length||de[0]!==i.COLOR_ATTACHMENT0){for(let me=0,Xe=Te.length;me<Xe;me++)de[me]=i.COLOR_ATTACHMENT0+me;de.length=Te.length,Ce=!0}}else de[0]!==i.BACK&&(de[0]=i.BACK,Ce=!0);Ce&&i.drawBuffers(de)}function Q($){return y!==$?(i.useProgram($),y=$,!0):!1}let ue={[ps]:i.FUNC_ADD,[Ld]:i.FUNC_SUBTRACT,[Nd]:i.FUNC_REVERSE_SUBTRACT};ue[Dd]=i.MIN,ue[Ud]=i.MAX;let D={[Fd]:i.ZERO,[Od]:i.ONE,[Bd]:i.SRC_COLOR,[oh]:i.SRC_ALPHA,[Wd]:i.SRC_ALPHA_SATURATE,[Vd]:i.DST_COLOR,[zd]:i.DST_ALPHA,[kd]:i.ONE_MINUS_SRC_COLOR,[ah]:i.ONE_MINUS_SRC_ALPHA,[Gd]:i.ONE_MINUS_DST_COLOR,[Hd]:i.ONE_MINUS_DST_ALPHA,[Xd]:i.CONSTANT_COLOR,[qd]:i.ONE_MINUS_CONSTANT_COLOR,[Yd]:i.CONSTANT_ALPHA,[$d]:i.ONE_MINUS_CONSTANT_ALPHA};function z($,Se,de,Ce,Te,me,Xe,He,vt,gt){if($===hi){p===!0&&(le(i.BLEND),p=!1);return}if(p===!1&&(L(i.BLEND),p=!0),$!==Pd){if($!==g||gt!==N){if((b!==ps||S!==ps)&&(i.blendEquation(i.FUNC_ADD),b=ps,S=ps),gt)switch($){case hr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case xo:i.blendFunc(i.ONE,i.ONE);break;case sh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case rh:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:je("WebGLState: Invalid blending: ",$);break}else switch($){case hr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case xo:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case sh:je("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case rh:je("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:je("WebGLState: Invalid blending: ",$);break}A=null,x=null,M=null,E=null,_.set(0,0,0),w=0,g=$,N=gt}return}Te=Te||Se,me=me||de,Xe=Xe||Ce,(Se!==b||Te!==S)&&(i.blendEquationSeparate(ue[Se],ue[Te]),b=Se,S=Te),(de!==A||Ce!==x||me!==M||Xe!==E)&&(i.blendFuncSeparate(D[de],D[Ce],D[me],D[Xe]),A=de,x=Ce,M=me,E=Xe),(He.equals(_)===!1||vt!==w)&&(i.blendColor(He.r,He.g,He.b,vt),_.copy(He),w=vt),g=$,N=!1}function J($,Se){$.side===qt?le(i.CULL_FACE):L(i.CULL_FACE);let de=$.side===ln;Se&&(de=!de),te(de),$.blending===hr&&$.transparent===!1?z(hi):z($.blending,$.blendEquation,$.blendSrc,$.blendDst,$.blendEquationAlpha,$.blendSrcAlpha,$.blendDstAlpha,$.blendColor,$.blendAlpha,$.premultipliedAlpha),o.setFunc($.depthFunc),o.setTest($.depthTest),o.setMask($.depthWrite),r.setMask($.colorWrite);let Ce=$.stencilWrite;a.setTest(Ce),Ce&&(a.setMask($.stencilWriteMask),a.setFunc($.stencilFunc,$.stencilRef,$.stencilFuncMask),a.setOp($.stencilFail,$.stencilZFail,$.stencilZPass)),fe($.polygonOffset,$.polygonOffsetFactor,$.polygonOffsetUnits),$.alphaToCoverage===!0?L(i.SAMPLE_ALPHA_TO_COVERAGE):le(i.SAMPLE_ALPHA_TO_COVERAGE)}function te($){R!==$&&($?i.frontFace(i.CW):i.frontFace(i.CCW),R=$)}function ce($){$!==Cd?(L(i.CULL_FACE),$!==C&&($===ih?i.cullFace(i.BACK):$===Rd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):le(i.CULL_FACE),C=$}function oe($){$!==O&&(G&&i.lineWidth($),O=$)}function fe($,Se,de){$?(L(i.POLYGON_OFFSET_FILL),(P!==Se||U!==de)&&(P=Se,U=de,o.getReversed()&&(Se=-Se),i.polygonOffset(Se,de))):le(i.POLYGON_OFFSET_FILL)}function pe($){$?L(i.SCISSOR_TEST):le(i.SCISSOR_TEST)}function Ie($){$===void 0&&($=i.TEXTURE0+X-1),V!==$&&(i.activeTexture($),V=$)}function k($,Se,de){de===void 0&&(V===null?de=i.TEXTURE0+X-1:de=V);let Ce=ee[de];Ce===void 0&&(Ce={type:void 0,texture:void 0},ee[de]=Ce),(Ce.type!==$||Ce.texture!==Se)&&(V!==de&&(i.activeTexture(de),V=de),i.bindTexture($,Se||re[$]),Ce.type=$,Ce.texture=Se)}function Me(){let $=ee[V];$!==void 0&&$.type!==void 0&&(i.bindTexture($.type,null),$.type=void 0,$.texture=void 0)}function Ve(){try{i.compressedTexImage2D(...arguments)}catch($){je("WebGLState:",$)}}function I(){try{i.compressedTexImage3D(...arguments)}catch($){je("WebGLState:",$)}}function v(){try{i.texSubImage2D(...arguments)}catch($){je("WebGLState:",$)}}function K(){try{i.texSubImage3D(...arguments)}catch($){je("WebGLState:",$)}}function j(){try{i.compressedTexSubImage2D(...arguments)}catch($){je("WebGLState:",$)}}function se(){try{i.compressedTexSubImage3D(...arguments)}catch($){je("WebGLState:",$)}}function _e(){try{i.texStorage2D(...arguments)}catch($){je("WebGLState:",$)}}function ye(){try{i.texStorage3D(...arguments)}catch($){je("WebGLState:",$)}}function q(){try{i.texImage2D(...arguments)}catch($){je("WebGLState:",$)}}function he(){try{i.texImage3D(...arguments)}catch($){je("WebGLState:",$)}}function be($){return u[$]!==void 0?u[$]:i.getParameter($)}function Ee($,Se){u[$]!==Se&&(i.pixelStorei($,Se),u[$]=Se)}function we($){Re.equals($)===!1&&(i.scissor($.x,$.y,$.z,$.w),Re.copy($))}function Ae($){Le.equals($)===!1&&(i.viewport($.x,$.y,$.z,$.w),Le.copy($))}function ze($,Se){let de=c.get(Se);de===void 0&&(de=new WeakMap,c.set(Se,de));let Ce=de.get($);Ce===void 0&&(Ce=i.getUniformBlockIndex(Se,$.name),de.set($,Ce))}function Ke($,Se){let Ce=c.get(Se).get($);l.get(Se)!==Ce&&(i.uniformBlockBinding(Se,Ce,$.__bindingPointIndex),l.set(Se,Ce))}function Je(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},V=null,ee={},d={},f=new WeakMap,m=[],y=null,p=!1,g=null,b=null,A=null,x=null,S=null,M=null,E=null,_=new qe(0,0,0),w=0,N=!1,R=null,C=null,O=null,P=null,U=null,Re.set(0,0,i.canvas.width,i.canvas.height),Le.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:L,disable:le,bindFramebuffer:F,drawBuffers:H,useProgram:Q,setBlending:z,setMaterial:J,setFlipSided:te,setCullFace:ce,setLineWidth:oe,setPolygonOffset:fe,setScissorTest:pe,activeTexture:Ie,bindTexture:k,unbindTexture:Me,compressedTexImage2D:Ve,compressedTexImage3D:I,texImage2D:q,texImage3D:he,pixelStorei:Ee,getParameter:be,updateUBOMapping:ze,uniformBlockBinding:Ke,texStorage2D:_e,texStorage3D:ye,texSubImage2D:v,texSubImage3D:K,compressedTexSubImage2D:j,compressedTexSubImage3D:se,scissor:we,viewport:Ae,reset:Je}}function Sv(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new xe,h=new WeakMap,u=new Set,d,f=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(I,v){return m?new OffscreenCanvas(I,v):Ws("canvas")}function p(I,v,K){let j=1,se=Ve(I);if((se.width>K||se.height>K)&&(j=K/Math.max(se.width,se.height)),j<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let _e=Math.floor(j*se.width),ye=Math.floor(j*se.height);d===void 0&&(d=y(_e,ye));let q=v?y(_e,ye):d;return q.width=_e,q.height=ye,q.getContext("2d").drawImage(I,0,0,_e,ye),$e("WebGLRenderer: Texture has been resized from ("+se.width+"x"+se.height+") to ("+_e+"x"+ye+")."),q}else return"data"in I&&$e("WebGLRenderer: Image in DataTexture is too big ("+se.width+"x"+se.height+")."),I;return I}function g(I){return I.generateMipmaps}function b(I){i.generateMipmap(I)}function A(I){return I.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?i.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function x(I,v,K,j,se,_e=!1){if(I!==null){if(i[I]!==void 0)return i[I];$e("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let ye;j&&(ye=e.get("EXT_texture_norm16"),ye||$e("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let q=v;if(v===i.RED&&(K===i.FLOAT&&(q=i.R32F),K===i.HALF_FLOAT&&(q=i.R16F),K===i.UNSIGNED_BYTE&&(q=i.R8),K===i.UNSIGNED_SHORT&&ye&&(q=ye.R16_EXT),K===i.SHORT&&ye&&(q=ye.R16_SNORM_EXT)),v===i.RED_INTEGER&&(K===i.UNSIGNED_BYTE&&(q=i.R8UI),K===i.UNSIGNED_SHORT&&(q=i.R16UI),K===i.UNSIGNED_INT&&(q=i.R32UI),K===i.BYTE&&(q=i.R8I),K===i.SHORT&&(q=i.R16I),K===i.INT&&(q=i.R32I)),v===i.RG&&(K===i.FLOAT&&(q=i.RG32F),K===i.HALF_FLOAT&&(q=i.RG16F),K===i.UNSIGNED_BYTE&&(q=i.RG8),K===i.UNSIGNED_SHORT&&ye&&(q=ye.RG16_EXT),K===i.SHORT&&ye&&(q=ye.RG16_SNORM_EXT)),v===i.RG_INTEGER&&(K===i.UNSIGNED_BYTE&&(q=i.RG8UI),K===i.UNSIGNED_SHORT&&(q=i.RG16UI),K===i.UNSIGNED_INT&&(q=i.RG32UI),K===i.BYTE&&(q=i.RG8I),K===i.SHORT&&(q=i.RG16I),K===i.INT&&(q=i.RG32I)),v===i.RGB_INTEGER&&(K===i.UNSIGNED_BYTE&&(q=i.RGB8UI),K===i.UNSIGNED_SHORT&&(q=i.RGB16UI),K===i.UNSIGNED_INT&&(q=i.RGB32UI),K===i.BYTE&&(q=i.RGB8I),K===i.SHORT&&(q=i.RGB16I),K===i.INT&&(q=i.RGB32I)),v===i.RGBA_INTEGER&&(K===i.UNSIGNED_BYTE&&(q=i.RGBA8UI),K===i.UNSIGNED_SHORT&&(q=i.RGBA16UI),K===i.UNSIGNED_INT&&(q=i.RGBA32UI),K===i.BYTE&&(q=i.RGBA8I),K===i.SHORT&&(q=i.RGBA16I),K===i.INT&&(q=i.RGBA32I)),v===i.RGB&&(K===i.UNSIGNED_SHORT&&ye&&(q=ye.RGB16_EXT),K===i.SHORT&&ye&&(q=ye.RGB16_SNORM_EXT),K===i.UNSIGNED_INT_5_9_9_9_REV&&(q=i.RGB9_E5),K===i.UNSIGNED_INT_10F_11F_11F_REV&&(q=i.R11F_G11F_B10F)),v===i.RGBA){let he=_e?Ur:at.getTransfer(se);K===i.FLOAT&&(q=i.RGBA32F),K===i.HALF_FLOAT&&(q=i.RGBA16F),K===i.UNSIGNED_BYTE&&(q=he===yt?i.SRGB8_ALPHA8:i.RGBA8),K===i.UNSIGNED_SHORT&&ye&&(q=ye.RGBA16_EXT),K===i.SHORT&&ye&&(q=ye.RGBA16_SNORM_EXT),K===i.UNSIGNED_SHORT_4_4_4_4&&(q=i.RGBA4),K===i.UNSIGNED_SHORT_5_5_5_1&&(q=i.RGB5_A1)}return(q===i.R16F||q===i.R32F||q===i.RG16F||q===i.RG32F||q===i.RGBA16F||q===i.RGBA32F)&&e.get("EXT_color_buffer_float"),q}function S(I,v){let K;return I?v===null||v===Kn||v===fr?K=i.DEPTH24_STENCIL8:v===Ln?K=i.DEPTH32F_STENCIL8:v===dr&&(K=i.DEPTH24_STENCIL8,$e("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===Kn||v===fr?K=i.DEPTH_COMPONENT24:v===Ln?K=i.DEPTH_COMPONENT32F:v===dr&&(K=i.DEPTH_COMPONENT16),K}function M(I,v){return g(I)===!0||I.isFramebufferTexture&&I.minFilter!==kt&&I.minFilter!==Pt?Math.log2(Math.max(v.width,v.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?v.mipmaps.length:1}function E(I){let v=I.target;v.removeEventListener("dispose",E),w(v),v.isVideoTexture&&h.delete(v),v.isHTMLTexture&&u.delete(v)}function _(I){let v=I.target;v.removeEventListener("dispose",_),R(v)}function w(I){let v=n.get(I);if(v.__webglInit===void 0)return;let K=I.source,j=f.get(K);if(j){let se=j[v.__cacheKey];se.usedTimes--,se.usedTimes===0&&N(I),Object.keys(j).length===0&&f.delete(K)}n.remove(I)}function N(I){let v=n.get(I);i.deleteTexture(v.__webglTexture);let K=I.source,j=f.get(K);delete j[v.__cacheKey],o.memory.textures--}function R(I){let v=n.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),n.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(v.__webglFramebuffer[j]))for(let se=0;se<v.__webglFramebuffer[j].length;se++)i.deleteFramebuffer(v.__webglFramebuffer[j][se]);else i.deleteFramebuffer(v.__webglFramebuffer[j]);v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer[j])}else{if(Array.isArray(v.__webglFramebuffer))for(let j=0;j<v.__webglFramebuffer.length;j++)i.deleteFramebuffer(v.__webglFramebuffer[j]);else i.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&i.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let j=0;j<v.__webglColorRenderbuffer.length;j++)v.__webglColorRenderbuffer[j]&&i.deleteRenderbuffer(v.__webglColorRenderbuffer[j]);v.__webglDepthRenderbuffer&&i.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let K=I.textures;for(let j=0,se=K.length;j<se;j++){let _e=n.get(K[j]);_e.__webglTexture&&(i.deleteTexture(_e.__webglTexture),o.memory.textures--),n.remove(K[j])}n.remove(I)}let C=0;function O(){C=0}function P(){return C}function U(I){C=I}function X(){let I=C;return I>=s.maxTextures&&$e("WebGLTextures: Trying to use "+(I+1)+" texture units while this GPU supports only "+s.maxTextures),C+=1,I}function G(I){let v=[];return v.push(I.wrapS),v.push(I.wrapT),v.push(I.wrapR||0),v.push(I.magFilter),v.push(I.minFilter),v.push(I.anisotropy),v.push(I.internalFormat),v.push(I.format),v.push(I.type),v.push(I.generateMipmaps),v.push(I.premultiplyAlpha),v.push(I.flipY),v.push(I.unpackAlignment),v.push(I.colorSpace),v.join()}function Z(I,v){let K=n.get(I);if(I.isVideoTexture&&k(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&K.__version!==I.version){let j=I.image;if(j===null)$e("WebGLRenderer: Texture marked for update but no image data found.");else if(j.complete===!1)$e("WebGLRenderer: Texture marked for update but image is incomplete");else{le(K,I,v);return}}else I.isExternalTexture&&(K.__webglTexture=I.sourceTexture?I.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,K.__webglTexture,i.TEXTURE0+v)}function W(I,v){let K=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&K.__version!==I.version){le(K,I,v);return}else I.isExternalTexture&&(K.__webglTexture=I.sourceTexture?I.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,K.__webglTexture,i.TEXTURE0+v)}function V(I,v){let K=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&K.__version!==I.version){le(K,I,v);return}t.bindTexture(i.TEXTURE_3D,K.__webglTexture,i.TEXTURE0+v)}function ee(I,v){let K=n.get(I);if(I.isCubeDepthTexture!==!0&&I.version>0&&K.__version!==I.version){F(K,I,v);return}t.bindTexture(i.TEXTURE_CUBE_MAP,K.__webglTexture,i.TEXTURE0+v)}let ge={[ki]:i.REPEAT,[Fn]:i.CLAMP_TO_EDGE,[zi]:i.MIRRORED_REPEAT},ve={[kt]:i.NEAREST,[Za]:i.NEAREST_MIPMAP_NEAREST,[gs]:i.NEAREST_MIPMAP_LINEAR,[Pt]:i.LINEAR,[ur]:i.LINEAR_MIPMAP_NEAREST,[Pn]:i.LINEAR_MIPMAP_LINEAR},Re={[nf]:i.NEVER,[lf]:i.ALWAYS,[sf]:i.LESS,[Nl]:i.LEQUAL,[rf]:i.EQUAL,[Dl]:i.GEQUAL,[of]:i.GREATER,[af]:i.NOTEQUAL};function Le(I,v){if(v.type===Ln&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===Pt||v.magFilter===ur||v.magFilter===gs||v.magFilter===Pn||v.minFilter===Pt||v.minFilter===ur||v.minFilter===gs||v.minFilter===Pn)&&$e("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(I,i.TEXTURE_WRAP_S,ge[v.wrapS]),i.texParameteri(I,i.TEXTURE_WRAP_T,ge[v.wrapT]),(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)&&i.texParameteri(I,i.TEXTURE_WRAP_R,ge[v.wrapR]),i.texParameteri(I,i.TEXTURE_MAG_FILTER,ve[v.magFilter]),i.texParameteri(I,i.TEXTURE_MIN_FILTER,ve[v.minFilter]),v.compareFunction&&(i.texParameteri(I,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(I,i.TEXTURE_COMPARE_FUNC,Re[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===kt||v.minFilter!==gs&&v.minFilter!==Pn||v.type===Ln&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){let K=e.get("EXT_texture_filter_anisotropic");i.texParameterf(I,K.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function Fe(I,v){let K=!1;I.__webglInit===void 0&&(I.__webglInit=!0,v.addEventListener("dispose",E));let j=v.source,se=f.get(j);se===void 0&&(se={},f.set(j,se));let _e=G(v);if(_e!==I.__cacheKey){se[_e]===void 0&&(se[_e]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,K=!0),se[_e].usedTimes++;let ye=se[I.__cacheKey];ye!==void 0&&(se[I.__cacheKey].usedTimes--,ye.usedTimes===0&&N(v)),I.__cacheKey=_e,I.__webglTexture=se[_e].texture}return K}function re(I,v,K){return Math.floor(Math.floor(I/K)/v)}function L(I,v,K,j){let _e=I.updateRanges;if(_e.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,v.width,v.height,K,j,v.data);else{_e.sort((Ee,we)=>Ee.start-we.start);let ye=0;for(let Ee=1;Ee<_e.length;Ee++){let we=_e[ye],Ae=_e[Ee],ze=we.start+we.count,Ke=re(Ae.start,v.width,4),Je=re(we.start,v.width,4);Ae.start<=ze+1&&Ke===Je&&re(Ae.start+Ae.count-1,v.width,4)===Ke?we.count=Math.max(we.count,Ae.start+Ae.count-we.start):(++ye,_e[ye]=Ae)}_e.length=ye+1;let q=t.getParameter(i.UNPACK_ROW_LENGTH),he=t.getParameter(i.UNPACK_SKIP_PIXELS),be=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,v.width);for(let Ee=0,we=_e.length;Ee<we;Ee++){let Ae=_e[Ee],ze=Math.floor(Ae.start/4),Ke=Math.ceil(Ae.count/4),Je=ze%v.width,$=Math.floor(ze/v.width),Se=Ke,de=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,Je),t.pixelStorei(i.UNPACK_SKIP_ROWS,$),t.texSubImage2D(i.TEXTURE_2D,0,Je,$,Se,de,K,j,v.data)}I.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,q),t.pixelStorei(i.UNPACK_SKIP_PIXELS,he),t.pixelStorei(i.UNPACK_SKIP_ROWS,be)}}function le(I,v,K){let j=i.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(j=i.TEXTURE_2D_ARRAY),v.isData3DTexture&&(j=i.TEXTURE_3D);let se=Fe(I,v),_e=v.source;t.bindTexture(j,I.__webglTexture,i.TEXTURE0+K);let ye=n.get(_e);if(_e.version!==ye.__version||se===!0){if(t.activeTexture(i.TEXTURE0+K),(typeof ImageBitmap<"u"&&v.image instanceof ImageBitmap)===!1){let de=at.getPrimaries(at.workingColorSpace),Ce=v.colorSpace===Ci?null:at.getPrimaries(v.colorSpace),Te=v.colorSpace===Ci||de===Ce?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Te)}t.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment);let he=p(v.image,!1,s.maxTextureSize);he=Me(v,he);let be=r.convert(v.format,v.colorSpace),Ee=r.convert(v.type),we=x(v.internalFormat,be,Ee,v.normalized,v.colorSpace,v.isVideoTexture);Le(j,v);let Ae,ze=v.mipmaps,Ke=v.isVideoTexture!==!0,Je=ye.__version===void 0||se===!0,$=_e.dataReady,Se=M(v,he);if(v.isDepthTexture)we=S(v.format===Xi,v.type),Je&&(Ke?t.texStorage2D(i.TEXTURE_2D,1,we,he.width,he.height):t.texImage2D(i.TEXTURE_2D,0,we,he.width,he.height,0,be,Ee,null));else if(v.isDataTexture)if(ze.length>0){Ke&&Je&&t.texStorage2D(i.TEXTURE_2D,Se,we,ze[0].width,ze[0].height);for(let de=0,Ce=ze.length;de<Ce;de++)Ae=ze[de],Ke?$&&t.texSubImage2D(i.TEXTURE_2D,de,0,0,Ae.width,Ae.height,be,Ee,Ae.data):t.texImage2D(i.TEXTURE_2D,de,we,Ae.width,Ae.height,0,be,Ee,Ae.data);v.generateMipmaps=!1}else Ke?(Je&&t.texStorage2D(i.TEXTURE_2D,Se,we,he.width,he.height),$&&L(v,he,be,Ee)):t.texImage2D(i.TEXTURE_2D,0,we,he.width,he.height,0,be,Ee,he.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){Ke&&Je&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Se,we,ze[0].width,ze[0].height,he.depth);for(let de=0,Ce=ze.length;de<Ce;de++)if(Ae=ze[de],v.format!==fn)if(be!==null)if(Ke){if($)if(v.layerUpdates.size>0){let Te=Ih(Ae.width,Ae.height,v.format,v.type);for(let me of v.layerUpdates){let Xe=Ae.data.subarray(me*Te/Ae.data.BYTES_PER_ELEMENT,(me+1)*Te/Ae.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,de,0,0,me,Ae.width,Ae.height,1,be,Xe)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,de,0,0,0,Ae.width,Ae.height,he.depth,be,Ae.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,de,we,Ae.width,Ae.height,he.depth,0,Ae.data,0,0);else $e("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ke?$&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,de,0,0,0,Ae.width,Ae.height,he.depth,be,Ee,Ae.data):t.texImage3D(i.TEXTURE_2D_ARRAY,de,we,Ae.width,Ae.height,he.depth,0,be,Ee,Ae.data);v.layerUpdates.size>0&&v.clearLayerUpdates()}else{Ke&&Je&&t.texStorage2D(i.TEXTURE_2D,Se,we,ze[0].width,ze[0].height);for(let de=0,Ce=ze.length;de<Ce;de++)Ae=ze[de],v.format!==fn?be!==null?Ke?$&&t.compressedTexSubImage2D(i.TEXTURE_2D,de,0,0,Ae.width,Ae.height,be,Ae.data):t.compressedTexImage2D(i.TEXTURE_2D,de,we,Ae.width,Ae.height,0,Ae.data):$e("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ke?$&&t.texSubImage2D(i.TEXTURE_2D,de,0,0,Ae.width,Ae.height,be,Ee,Ae.data):t.texImage2D(i.TEXTURE_2D,de,we,Ae.width,Ae.height,0,be,Ee,Ae.data)}else if(v.isDataArrayTexture)if(Ke){if(Je&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Se,we,he.width,he.height,he.depth),$)if(v.layerUpdates.size>0){let de=Ih(he.width,he.height,v.format,v.type);for(let Ce of v.layerUpdates){let Te=he.data.subarray(Ce*de/he.data.BYTES_PER_ELEMENT,(Ce+1)*de/he.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Ce,he.width,he.height,1,be,Ee,Te)}v.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,he.width,he.height,he.depth,be,Ee,he.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,we,he.width,he.height,he.depth,0,be,Ee,he.data);else if(v.isData3DTexture)Ke?(Je&&t.texStorage3D(i.TEXTURE_3D,Se,we,he.width,he.height,he.depth),$&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,he.width,he.height,he.depth,be,Ee,he.data)):t.texImage3D(i.TEXTURE_3D,0,we,he.width,he.height,he.depth,0,be,Ee,he.data);else if(v.isFramebufferTexture){if(Je)if(Ke)t.texStorage2D(i.TEXTURE_2D,Se,we,he.width,he.height);else{let de=he.width,Ce=he.height;for(let Te=0;Te<Se;Te++)t.texImage2D(i.TEXTURE_2D,Te,we,de,Ce,0,be,Ee,null),de>>=1,Ce>>=1}}else if(v.isHTMLTexture){if("texElementImage2D"in i){let de=i.canvas;if(de.hasAttribute("layoutsubtree")||de.setAttribute("layoutsubtree","true"),he.parentNode!==de){de.appendChild(he),u.add(v),de.onpaint=Ce=>{let Te=Ce.changedElements;for(let me of u)Te.includes(me.image)&&(me.needsUpdate=!0)},de.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,he);else{let Te=i.RGBA,me=i.RGBA,Xe=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,Te,me,Xe,he)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ze.length>0){if(Ke&&Je){let de=Ve(ze[0]);t.texStorage2D(i.TEXTURE_2D,Se,we,de.width,de.height)}for(let de=0,Ce=ze.length;de<Ce;de++)Ae=ze[de],Ke?$&&t.texSubImage2D(i.TEXTURE_2D,de,0,0,be,Ee,Ae):t.texImage2D(i.TEXTURE_2D,de,we,be,Ee,Ae);v.generateMipmaps=!1}else if(Ke){if(Je){let de=Ve(he);t.texStorage2D(i.TEXTURE_2D,Se,we,de.width,de.height)}$&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,be,Ee,he)}else t.texImage2D(i.TEXTURE_2D,0,we,be,Ee,he);g(v)&&b(j),ye.__version=_e.version,v.onUpdate&&v.onUpdate(v)}I.__version=v.version}function F(I,v,K){if(v.image.length!==6)return;let j=Fe(I,v),se=v.source;t.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+K);let _e=n.get(se);if(se.version!==_e.__version||j===!0){t.activeTexture(i.TEXTURE0+K);let ye=at.getPrimaries(at.workingColorSpace),q=v.colorSpace===Ci?null:at.getPrimaries(v.colorSpace),he=v.colorSpace===Ci||ye===q?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,he);let be=v.isCompressedTexture||v.image[0].isCompressedTexture,Ee=v.image[0]&&v.image[0].isDataTexture,we=[];for(let me=0;me<6;me++)!be&&!Ee?we[me]=p(v.image[me],!0,s.maxCubemapSize):we[me]=Ee?v.image[me].image:v.image[me],we[me]=Me(v,we[me]);let Ae=we[0],ze=r.convert(v.format,v.colorSpace),Ke=r.convert(v.type),Je=x(v.internalFormat,ze,Ke,v.normalized,v.colorSpace),$=v.isVideoTexture!==!0,Se=_e.__version===void 0||j===!0,de=se.dataReady,Ce=M(v,Ae);Le(i.TEXTURE_CUBE_MAP,v);let Te;if(be){$&&Se&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ce,Je,Ae.width,Ae.height);for(let me=0;me<6;me++){Te=we[me].mipmaps;for(let Xe=0;Xe<Te.length;Xe++){let He=Te[Xe];v.format!==fn?ze!==null?$?de&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+me,Xe,0,0,He.width,He.height,ze,He.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+me,Xe,Je,He.width,He.height,0,He.data):$e("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):$?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+me,Xe,0,0,He.width,He.height,ze,Ke,He.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+me,Xe,Je,He.width,He.height,0,ze,Ke,He.data)}}}else{if(Te=v.mipmaps,$&&Se){Te.length>0&&Ce++;let me=Ve(we[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ce,Je,me.width,me.height)}for(let me=0;me<6;me++)if(Ee){$?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+me,0,0,0,we[me].width,we[me].height,ze,Ke,we[me].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+me,0,Je,we[me].width,we[me].height,0,ze,Ke,we[me].data);for(let Xe=0;Xe<Te.length;Xe++){let vt=Te[Xe].image[me].image;$?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+me,Xe+1,0,0,vt.width,vt.height,ze,Ke,vt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+me,Xe+1,Je,vt.width,vt.height,0,ze,Ke,vt.data)}}else{$?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+me,0,0,0,ze,Ke,we[me]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+me,0,Je,ze,Ke,we[me]);for(let Xe=0;Xe<Te.length;Xe++){let He=Te[Xe];$?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+me,Xe+1,0,0,ze,Ke,He.image[me]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+me,Xe+1,Je,ze,Ke,He.image[me])}}}g(v)&&b(i.TEXTURE_CUBE_MAP),_e.__version=se.version,v.onUpdate&&v.onUpdate(v)}I.__version=v.version}function H(I,v,K,j,se,_e){let ye=r.convert(K.format,K.colorSpace),q=r.convert(K.type),he=x(K.internalFormat,ye,q,K.normalized,K.colorSpace),be=n.get(v),Ee=n.get(K);if(Ee.__renderTarget=v,!be.__hasExternalTextures){let we=Math.max(1,v.width>>_e),Ae=Math.max(1,v.height>>_e);se===i.TEXTURE_3D||se===i.TEXTURE_2D_ARRAY?t.texImage3D(se,_e,he,we,Ae,v.depth,0,ye,q,null):t.texImage2D(se,_e,he,we,Ae,0,ye,q,null)}t.bindFramebuffer(i.FRAMEBUFFER,I),Ie(v)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,j,se,Ee.__webglTexture,0,pe(v)):(se===i.TEXTURE_2D||se>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&se<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,j,se,Ee.__webglTexture,_e),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Q(I,v,K){if(i.bindRenderbuffer(i.RENDERBUFFER,I),v.depthBuffer){let j=v.depthTexture,se=j&&j.isDepthTexture?j.type:null,_e=S(v.stencilBuffer,se),ye=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Ie(v)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,pe(v),_e,v.width,v.height):K?i.renderbufferStorageMultisample(i.RENDERBUFFER,pe(v),_e,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,_e,v.width,v.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ye,i.RENDERBUFFER,I)}else{let j=v.textures;for(let se=0;se<j.length;se++){let _e=j[se],ye=r.convert(_e.format,_e.colorSpace),q=r.convert(_e.type),he=x(_e.internalFormat,ye,q,_e.normalized,_e.colorSpace);Ie(v)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,pe(v),he,v.width,v.height):K?i.renderbufferStorageMultisample(i.RENDERBUFFER,pe(v),he,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,he,v.width,v.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ue(I,v,K){let j=v.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,I),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let se=n.get(v.depthTexture);if(se.__renderTarget=v,(!se.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),j){if(se.__webglInit===void 0&&(se.__webglInit=!0,v.depthTexture.addEventListener("dispose",E)),se.__webglTexture===void 0){se.__webglTexture=i.createTexture(),t.bindTexture(i.TEXTURE_CUBE_MAP,se.__webglTexture),Le(i.TEXTURE_CUBE_MAP,v.depthTexture);let be=r.convert(v.depthTexture.format),Ee=r.convert(v.depthTexture.type),we;v.depthTexture.format===ni?we=i.DEPTH_COMPONENT24:v.depthTexture.format===Xi&&(we=i.DEPTH24_STENCIL8);for(let Ae=0;Ae<6;Ae++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,we,v.width,v.height,0,be,Ee,null)}}else Z(v.depthTexture,0);let _e=se.__webglTexture,ye=pe(v),q=j?i.TEXTURE_CUBE_MAP_POSITIVE_X+K:i.TEXTURE_2D,he=v.depthTexture.format===Xi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(v.depthTexture.format===ni)Ie(v)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,he,q,_e,0,ye):i.framebufferTexture2D(i.FRAMEBUFFER,he,q,_e,0);else if(v.depthTexture.format===Xi)Ie(v)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,he,q,_e,0,ye):i.framebufferTexture2D(i.FRAMEBUFFER,he,q,_e,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function D(I){let v=n.get(I),K=I.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==I.depthTexture){let j=I.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),j){let se=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,j.removeEventListener("dispose",se)};j.addEventListener("dispose",se),v.__depthDisposeCallback=se}v.__boundDepthTexture=j}if(I.depthTexture&&!v.__autoAllocateDepthBuffer)if(K)for(let j=0;j<6;j++)ue(v.__webglFramebuffer[j],I,j);else{let j=I.texture.mipmaps;j&&j.length>0?ue(v.__webglFramebuffer[0],I,0):ue(v.__webglFramebuffer,I,0)}else if(K){v.__webglDepthbuffer=[];for(let j=0;j<6;j++)if(t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[j]),v.__webglDepthbuffer[j]===void 0)v.__webglDepthbuffer[j]=i.createRenderbuffer(),Q(v.__webglDepthbuffer[j],I,!1);else{let se=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_e=v.__webglDepthbuffer[j];i.bindRenderbuffer(i.RENDERBUFFER,_e),i.framebufferRenderbuffer(i.FRAMEBUFFER,se,i.RENDERBUFFER,_e)}}else{let j=I.texture.mipmaps;if(j&&j.length>0?t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=i.createRenderbuffer(),Q(v.__webglDepthbuffer,I,!1);else{let se=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_e=v.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,_e),i.framebufferRenderbuffer(i.FRAMEBUFFER,se,i.RENDERBUFFER,_e)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function z(I,v,K){let j=n.get(I);v!==void 0&&H(j.__webglFramebuffer,I,I.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),K!==void 0&&D(I)}function J(I){let v=I.texture,K=n.get(I),j=n.get(v);I.addEventListener("dispose",_);let se=I.textures,_e=I.isWebGLCubeRenderTarget===!0,ye=se.length>1;if(ye||(j.__webglTexture===void 0&&(j.__webglTexture=i.createTexture()),j.__version=v.version,o.memory.textures++),_e){K.__webglFramebuffer=[];for(let q=0;q<6;q++)if(v.mipmaps&&v.mipmaps.length>0){K.__webglFramebuffer[q]=[];for(let he=0;he<v.mipmaps.length;he++)K.__webglFramebuffer[q][he]=i.createFramebuffer()}else K.__webglFramebuffer[q]=i.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){K.__webglFramebuffer=[];for(let q=0;q<v.mipmaps.length;q++)K.__webglFramebuffer[q]=i.createFramebuffer()}else K.__webglFramebuffer=i.createFramebuffer();if(ye)for(let q=0,he=se.length;q<he;q++){let be=n.get(se[q]);be.__webglTexture===void 0&&(be.__webglTexture=i.createTexture(),o.memory.textures++)}if(I.samples>0&&Ie(I)===!1){K.__webglMultisampledFramebuffer=i.createFramebuffer(),K.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,K.__webglMultisampledFramebuffer);for(let q=0;q<se.length;q++){let he=se[q];K.__webglColorRenderbuffer[q]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,K.__webglColorRenderbuffer[q]);let be=r.convert(he.format,he.colorSpace),Ee=r.convert(he.type),we=x(he.internalFormat,be,Ee,he.normalized,he.colorSpace,I.isXRRenderTarget===!0),Ae=pe(I);i.renderbufferStorageMultisample(i.RENDERBUFFER,Ae,we,I.width,I.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+q,i.RENDERBUFFER,K.__webglColorRenderbuffer[q])}i.bindRenderbuffer(i.RENDERBUFFER,null),I.depthBuffer&&(K.__webglDepthRenderbuffer=i.createRenderbuffer(),Q(K.__webglDepthRenderbuffer,I,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(_e){t.bindTexture(i.TEXTURE_CUBE_MAP,j.__webglTexture),Le(i.TEXTURE_CUBE_MAP,v);for(let q=0;q<6;q++)if(v.mipmaps&&v.mipmaps.length>0)for(let he=0;he<v.mipmaps.length;he++)H(K.__webglFramebuffer[q][he],I,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+q,he);else H(K.__webglFramebuffer[q],I,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+q,0);g(v)&&b(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ye){for(let q=0,he=se.length;q<he;q++){let be=se[q],Ee=n.get(be),we=i.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(we=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(we,Ee.__webglTexture),Le(we,be),H(K.__webglFramebuffer,I,be,i.COLOR_ATTACHMENT0+q,we,0),g(be)&&b(we)}t.unbindTexture()}else{let q=i.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(q=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(q,j.__webglTexture),Le(q,v),v.mipmaps&&v.mipmaps.length>0)for(let he=0;he<v.mipmaps.length;he++)H(K.__webglFramebuffer[he],I,v,i.COLOR_ATTACHMENT0,q,he);else H(K.__webglFramebuffer,I,v,i.COLOR_ATTACHMENT0,q,0);g(v)&&b(q),t.unbindTexture()}I.depthBuffer&&D(I)}function te(I){let v=I.textures;for(let K=0,j=v.length;K<j;K++){let se=v[K];if(g(se)){let _e=A(I),ye=n.get(se).__webglTexture;t.bindTexture(_e,ye),b(_e),t.unbindTexture()}}}let ce=[],oe=[];function fe(I){if(I.samples>0){if(Ie(I)===!1){let v=I.textures,K=I.width,j=I.height,se=i.COLOR_BUFFER_BIT,_e=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ye=n.get(I),q=v.length>1;if(q)for(let be=0;be<v.length;be++)t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+be,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+be,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ye.__webglMultisampledFramebuffer);let he=I.texture.mipmaps;he&&he.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglFramebuffer);for(let be=0;be<v.length;be++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(se|=i.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(se|=i.STENCIL_BUFFER_BIT)),q){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ye.__webglColorRenderbuffer[be]);let Ee=n.get(v[be]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Ee,0)}i.blitFramebuffer(0,0,K,j,0,0,K,j,se,i.NEAREST),l===!0&&(ce.length=0,oe.length=0,ce.push(i.COLOR_ATTACHMENT0+be),I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&(ce.push(_e),oe.push(_e),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,oe)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ce))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),q)for(let be=0;be<v.length;be++){t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+be,i.RENDERBUFFER,ye.__webglColorRenderbuffer[be]);let Ee=n.get(v[be]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+be,i.TEXTURE_2D,Ee,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&l){let v=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[v])}}}function pe(I){return Math.min(s.maxSamples,I.samples)}function Ie(I){let v=n.get(I);return I.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function k(I){let v=o.render.frame;h.get(I)!==v&&(h.set(I,v),I.update())}function Me(I,v){let K=I.colorSpace,j=I.format,se=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||K!==xn&&K!==Ci&&(at.getTransfer(K)===yt?(j!==fn||se!==on)&&$e("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):je("WebGLTextures: Unsupported texture color space:",K)),v}function Ve(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=X,this.resetTextureUnits=O,this.getTextureUnits=P,this.setTextureUnits=U,this.setTexture2D=Z,this.setTexture2DArray=W,this.setTexture3D=V,this.setTextureCube=ee,this.rebindTextures=z,this.setupRenderTarget=J,this.updateRenderTargetMipmap=te,this.updateMultisampleRenderTarget=fe,this.setupDepthRenderbuffer=D,this.setupFrameBufferTexture=H,this.useMultisampledRTT=Ie,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function wv(i,e){function t(n,s=Ci){let r,o=at.getTransfer(s);if(n===on)return i.UNSIGNED_BYTE;if(n===ja)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Qa)return i.UNSIGNED_SHORT_5_5_5_1;if(n===xh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===yh)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===gh)return i.BYTE;if(n===_h)return i.SHORT;if(n===dr)return i.UNSIGNED_SHORT;if(n===Ja)return i.INT;if(n===Kn)return i.UNSIGNED_INT;if(n===Ln)return i.FLOAT;if(n===Zn)return i.HALF_FLOAT;if(n===vh)return i.ALPHA;if(n===bh)return i.RGB;if(n===fn)return i.RGBA;if(n===ni)return i.DEPTH_COMPONENT;if(n===Xi)return i.DEPTH_STENCIL;if(n===pr)return i.RED;if(n===el)return i.RED_INTEGER;if(n===qi)return i.RG;if(n===tl)return i.RG_INTEGER;if(n===nl)return i.RGBA_INTEGER;if(n===vo||n===bo||n===Mo||n===So)if(o===yt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===vo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===bo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Mo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===So)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===vo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===bo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Mo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===So)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===il||n===sl||n===rl||n===ol)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===il)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===sl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===rl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ol)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===al||n===ll||n===cl||n===hl||n===ul||n===wo||n===dl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===al||n===ll)return o===yt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===cl)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===hl)return r.COMPRESSED_R11_EAC;if(n===ul)return r.COMPRESSED_SIGNED_R11_EAC;if(n===wo)return r.COMPRESSED_RG11_EAC;if(n===dl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===fl||n===pl||n===ml||n===gl||n===_l||n===xl||n===yl||n===vl||n===bl||n===Ml||n===Sl||n===wl||n===Tl||n===El)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===fl)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===pl)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ml)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===gl)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===_l)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===xl)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===yl)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===vl)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===bl)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ml)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Sl)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===wl)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Tl)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===El)return o===yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Al||n===Cl||n===Rl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Al)return o===yt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Cl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Rl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Il||n===Pl||n===To||n===Ll)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Il)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Pl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===To)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ll)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===fr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Tv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ev=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Wh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Yr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Zt({vertexShader:Tv,fragmentShader:Ev,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ht(new bi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Xh=class extends Xn{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,m=null,y=typeof XRWebGLBinding<"u",p=new Wh,g={},b=t.getContextAttributes(),A=null,x=null,S=[],M=[],E=new xe,_=null,w=null,N=new tn;N.viewport=new Mt;let R=new tn;R.viewport=new Mt;let C=[N,R],O=new qa,P=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(re){let L=S[re];return L===void 0&&(L=new $s,S[re]=L),L.getTargetRaySpace()},this.getControllerGrip=function(re){let L=S[re];return L===void 0&&(L=new $s,S[re]=L),L.getGripSpace()},this.getHand=function(re){let L=S[re];return L===void 0&&(L=new $s,S[re]=L),L.getHandSpace()};function X(re){let L=M.indexOf(re.inputSource);if(L===-1)return;let le=S[L];le!==void 0&&(le.update(re.inputSource,re.frame,c||o),le.dispatchEvent({type:re.type,data:re.inputSource}))}function G(){s.removeEventListener("select",X),s.removeEventListener("selectstart",X),s.removeEventListener("selectend",X),s.removeEventListener("squeeze",X),s.removeEventListener("squeezestart",X),s.removeEventListener("squeezeend",X),s.removeEventListener("end",G),s.removeEventListener("inputsourceschange",Z);for(let re=0;re<S.length;re++){let L=M[re];L!==null&&(M[re]=null,S[re].disconnect(L))}P=null,U=null,p.reset();for(let re in g)delete g[re];if(e.setRenderTarget(A),f=null,d=null,u=null,s=null,x=null,Fe.stop(),n.isPresenting=!1,e.setPixelRatio(_),e.setSize(E.width,E.height,!1),w!==null){let re=w.camera;re.fov=w.fov,re.zoom=w.zoom,re.updateProjectionMatrix(),w=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(re){r=re,n.isPresenting===!0&&$e("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(re){a=re,n.isPresenting===!0&&$e("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(re){c=re},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&y&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(re){if(s=re,s!==null){if(A=e.getRenderTarget(),s.addEventListener("select",X),s.addEventListener("selectstart",X),s.addEventListener("selectend",X),s.addEventListener("squeeze",X),s.addEventListener("squeezestart",X),s.addEventListener("squeezeend",X),s.addEventListener("end",G),s.addEventListener("inputsourceschange",Z),b.xrCompatible!==!0&&await t.makeXRCompatible(),_=e.getPixelRatio(),e.getSize(E),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let le=null,F=null,H=null;b.depth&&(H=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,le=b.stencil?Xi:ni,F=b.stencil?fr:Kn);let Q={colorFormat:t.RGBA8,depthFormat:H,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Q),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),x=new bn(d.textureWidth,d.textureHeight,{format:fn,type:on,depthTexture:new Hi(d.textureWidth,d.textureHeight,F,void 0,void 0,void 0,void 0,void 0,void 0,le),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let le={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,le),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),x=new bn(f.framebufferWidth,f.framebufferHeight,{format:fn,type:on,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Fe.setContext(s),Fe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function Z(re){for(let L=0;L<re.removed.length;L++){let le=re.removed[L],F=M.indexOf(le);F>=0&&(M[F]=null,S[F].disconnect(le))}for(let L=0;L<re.added.length;L++){let le=re.added[L],F=M.indexOf(le);if(F===-1){for(let Q=0;Q<S.length;Q++)if(Q>=M.length){M.push(le),F=Q;break}else if(M[Q]===null){M[Q]=le,F=Q;break}if(F===-1)break}let H=S[F];H&&H.connect(le)}}let W=new B,V=new B;function ee(re,L,le){W.setFromMatrixPosition(L.matrixWorld),V.setFromMatrixPosition(le.matrixWorld);let F=W.distanceTo(V),H=L.projectionMatrix.elements,Q=le.projectionMatrix.elements,ue=H[14]/(H[10]-1),D=H[14]/(H[10]+1),z=(H[9]+1)/H[5],J=(H[9]-1)/H[5],te=(H[8]-1)/H[0],ce=(Q[8]+1)/Q[0],oe=ue*te,fe=ue*ce,pe=F/(-te+ce),Ie=pe*-te;if(L.matrixWorld.decompose(re.position,re.quaternion,re.scale),re.translateX(Ie),re.translateZ(pe),re.matrixWorld.compose(re.position,re.quaternion,re.scale),re.matrixWorldInverse.copy(re.matrixWorld).invert(),H[10]===-1)re.projectionMatrix.copy(L.projectionMatrix),re.projectionMatrixInverse.copy(L.projectionMatrixInverse);else{let k=ue+pe,Me=D+pe,Ve=oe-Ie,I=fe+(F-Ie),v=z*D/Me*k,K=J*D/Me*k;re.projectionMatrix.makePerspective(Ve,I,v,K,k,Me),re.projectionMatrixInverse.copy(re.projectionMatrix).invert()}}function ge(re,L){L===null?re.matrixWorld.copy(re.matrix):re.matrixWorld.multiplyMatrices(L.matrixWorld,re.matrix),re.matrixWorldInverse.copy(re.matrixWorld).invert()}this.updateCamera=function(re){if(s===null)return;let L=re.near,le=re.far;p.texture!==null&&(p.depthNear>0&&(L=p.depthNear),p.depthFar>0&&(le=p.depthFar)),O.near=R.near=N.near=L,O.far=R.far=N.far=le,(P!==O.near||U!==O.far)&&(s.updateRenderState({depthNear:O.near,depthFar:O.far}),P=O.near,U=O.far),O.layers.mask=re.layers.mask|6,N.layers.mask=O.layers.mask&-5,R.layers.mask=O.layers.mask&-3;let F=re.parent,H=O.cameras;ge(O,F);for(let Q=0;Q<H.length;Q++)ge(H[Q],F);H.length===2?ee(O,N,R):O.projectionMatrix.copy(N.projectionMatrix),w===null&&re.isPerspectiveCamera&&(w={camera:re,fov:re.fov,zoom:re.zoom}),ve(re,O,F)};function ve(re,L,le){le===null?re.matrix.copy(L.matrixWorld):(re.matrix.copy(le.matrixWorld),re.matrix.invert(),re.matrix.multiply(L.matrixWorld)),re.matrix.decompose(re.position,re.quaternion,re.scale),re.updateMatrixWorld(!0),re.projectionMatrix.copy(L.projectionMatrix),re.projectionMatrixInverse.copy(L.projectionMatrixInverse),re.isPerspectiveCamera&&(re.fov=as*2*Math.atan(1/re.projectionMatrix.elements[5]),re.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(re){l=re,d!==null&&(d.fixedFoveation=re),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=re)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(O)},this.getCameraTexture=function(re){return g[re]};let Re=null;function Le(re,L){if(h=L.getViewerPose(c||o),m=L,h!==null){let le=h.views;f!==null&&(e.setRenderTargetFramebuffer(x,f.framebuffer),e.setRenderTarget(x));let F=!1;le.length!==O.cameras.length&&(O.cameras.length=0,F=!0);for(let D=0;D<le.length;D++){let z=le[D],J=null;if(f!==null)J=f.getViewport(z);else{let ce=u.getViewSubImage(d,z);J=ce.viewport,D===0&&(e.setRenderTargetTextures(x,ce.colorTexture,ce.depthStencilTexture),e.setRenderTarget(x))}let te=C[D];te===void 0&&(te=new tn,te.layers.enable(D),te.viewport=new Mt,C[D]=te),te.matrix.fromArray(z.transform.matrix),te.matrix.decompose(te.position,te.quaternion,te.scale),te.projectionMatrix.fromArray(z.projectionMatrix),te.projectionMatrixInverse.copy(te.projectionMatrix).invert(),te.viewport.set(J.x,J.y,J.width,J.height),D===0&&(O.matrix.copy(te.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),F===!0&&O.cameras.push(te)}let H=s.enabledFeatures;if(H&&H.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){u=n.getBinding();let D=u.getDepthInformation(le[0]);D&&D.isValid&&D.texture&&p.init(D,s.renderState)}if(H&&H.includes("camera-access")&&y){e.state.unbindTexture(),u=n.getBinding();for(let D=0;D<le.length;D++){let z=le[D].camera;if(z){let J=g[z];J||(J=new Yr,g[z]=J);let te=u.getCameraImage(z);J.sourceTexture=te}}}}for(let le=0;le<S.length;le++){let F=M[le],H=S[le];F!==null&&H!==void 0&&H.update(F,L,c||o)}Re&&Re(re,L),L.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:L}),m=null}let Fe=new Hf;Fe.setAnimationLoop(Le),this.setAnimationLoop=function(re){Re=re},this.dispose=function(){}}},Av=new et,Yf=new tt;Yf.set(-1,0,0,0,1,0,0,0,1);function Cv(i,e){function t(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function n(p,g){g.color.getRGB(p.fogColor.value,Ah(i)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function s(p,g,b,A,x){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(p,g):g.isMeshLambertMaterial?(r(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(p,g),u(p,g)):g.isMeshPhongMaterial?(r(p,g),h(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(p,g),d(p,g),g.isMeshPhysicalMaterial&&f(p,g,x)):g.isMeshMatcapMaterial?(r(p,g),m(p,g)):g.isMeshDepthMaterial?r(p,g):g.isMeshDistanceMaterial?(r(p,g),y(p,g)):g.isMeshNormalMaterial?r(p,g):g.isLineBasicMaterial?(o(p,g),g.isLineDashedMaterial&&a(p,g)):g.isPointsMaterial?l(p,g,b,A):g.isSpriteMaterial?c(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,t(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,t(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===ln&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,t(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===ln&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,t(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,t(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);let b=e.get(g),A=b.envMap,x=b.envMapRotation;A&&(p.envMap.value=A,p.envMapRotation.value.setFromMatrix4(Av.makeRotationFromEuler(x)).transpose(),A.isCubeTexture&&A.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(Yf),p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,p.aoMapTransform))}function o(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,t(g.map,p.mapTransform))}function a(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function l(p,g,b,A){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*b,p.scale.value=A*.5,g.map&&(p.map.value=g.map,t(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function c(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,t(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function h(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function u(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function d(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function f(p,g,b){p.ior.value=g.ior,g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===ln&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.retroreflectivity>0&&(p.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=g.iridescenceThicknessRange[1],g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=b.texture,p.transmissionSamplerSize.value.set(b.width,b.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,p.specularIntensityMapTransform))}function m(p,g){g.matcap&&(p.matcap.value=g.matcap)}function y(p,g){let b=e.get(g).light;p.referencePosition.value.setFromMatrixPosition(b.matrixWorld),p.nearDistance.value=b.shadow.camera.near,p.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Rv(i,e,t,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(x,S){let M=S.program;n.uniformBlockBinding(x,M)}function c(x,S){let M=s[x.id];M===void 0&&(p(x),M=h(x),s[x.id]=M,x.addEventListener("dispose",b));let E=S.program;n.updateUBOMapping(x,E);let _=e.render.frame;r[x.id]!==_&&(d(x),r[x.id]=_)}function h(x){let S=u();x.__bindingPointIndex=S;let M=i.createBuffer(),E=x.__size,_=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,M),i.bufferData(i.UNIFORM_BUFFER,E,_),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,S,M),M}function u(){for(let x=0;x<a;x++)if(o.indexOf(x)===-1)return o.push(x),x;return je("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(x){let S=s[x.id],M=x.uniforms,E=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let _=0,w=M.length;_<w;_++){let N=M[_];if(Array.isArray(N))for(let R=0,C=N.length;R<C;R++)f(N[R],_,R,E);else f(N,_,0,E)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(x,S,M,E){if(y(x,S,M,E)===!0){let _=x.__offset,w=x.value;if(Array.isArray(w)){let N=0;for(let R=0;R<w.length;R++){let C=w[R],O=g(C);m(C,x.__data,N),typeof C!="number"&&typeof C!="boolean"&&!C.isMatrix3&&!ArrayBuffer.isView(C)&&(N+=O.storage/Float32Array.BYTES_PER_ELEMENT)}}else m(w,x.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,_,x.__data)}}function m(x,S,M){typeof x=="number"||typeof x=="boolean"?S[0]=x:x.isMatrix3?(S[0]=x.elements[0],S[1]=x.elements[1],S[2]=x.elements[2],S[3]=0,S[4]=x.elements[3],S[5]=x.elements[4],S[6]=x.elements[5],S[7]=0,S[8]=x.elements[6],S[9]=x.elements[7],S[10]=x.elements[8],S[11]=0):ArrayBuffer.isView(x)?S.set(new x.constructor(x.buffer,x.byteOffset,S.length)):x.toArray(S,M)}function y(x,S,M,E){let _=x.value,w=S+"_"+M;if(E[w]===void 0)return typeof _=="number"||typeof _=="boolean"?E[w]=_:ArrayBuffer.isView(_)?E[w]=_.slice():E[w]=_.clone(),!0;{let N=E[w];if(typeof _=="number"||typeof _=="boolean"){if(N!==_)return E[w]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(N.equals(_)===!1)return N.copy(_),!0}}return!1}function p(x){let S=x.uniforms,M=0,E=16;for(let w=0,N=S.length;w<N;w++){let R=Array.isArray(S[w])?S[w]:[S[w]];for(let C=0,O=R.length;C<O;C++){let P=R[C],U=Array.isArray(P.value)?P.value:[P.value];for(let X=0,G=U.length;X<G;X++){let Z=U[X],W=g(Z),V=M%E,ee=V%W.boundary,ge=V+ee;M+=ee,ge!==0&&E-ge<W.storage&&(M+=E-ge),P.__data=new Float32Array(W.storage/Float32Array.BYTES_PER_ELEMENT),P.__offset=M,M+=W.storage}}}let _=M%E;return _>0&&(M+=E-_),x.__size=M,x.__cache={},this}function g(x){let S={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(S.boundary=4,S.storage=4):x.isVector2?(S.boundary=8,S.storage=8):x.isVector3||x.isColor?(S.boundary=16,S.storage=12):x.isVector4?(S.boundary=16,S.storage=16):x.isMatrix3?(S.boundary=48,S.storage=48):x.isMatrix4?(S.boundary=64,S.storage=64):x.isTexture?$e("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(S.boundary=16,S.storage=x.byteLength):$e("WebGLRenderer: Unsupported uniform value type.",x),S}function b(x){let S=x.target;S.removeEventListener("dispose",b);let M=o.indexOf(S.__bindingPointIndex);o.splice(M,1),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function A(){for(let x in s)i.deleteBuffer(s[x]);o=[],s={},r={}}return{bind:l,update:c,dispose:A}}var Iv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ui=null;function Pv(){return ui===null&&(ui=new ri(Iv,16,16,qi,Zn),ui.name="DFG_LUT",ui.minFilter=Pt,ui.magFilter=Pt,ui.wrapS=Fn,ui.wrapT=Fn,ui.generateMipmaps=!1,ui.needsUpdate=!0),ui}var zl=class{constructor(e={}){let{canvas:t=cf(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=on}=e;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=o;let y=f,p=new Set([nl,tl,el]),g=new Set([on,Kn,dr,fr,ja,Qa]),b=new Uint32Array(4),A=new Int32Array(4),x=new B,S=null,M=null,E=[],_=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=$n,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let N=this,R=!1,C=null,O=null,P=null,U=null;this._outputColorSpace=Yt;let X=0,G=0,Z=null,W=-1,V=null,ee=new Mt,ge=new Mt,ve=null,Re=new qe(0),Le=0,Fe=t.width,re=t.height,L=1,le=null,F=null,H=new Mt(0,0,Fe,re),Q=new Mt(0,0,Fe,re),ue=!1,D=new js,z=!1,J=!1,te=new et,ce=new B,oe=new Mt,fe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},pe=!1;function Ie(){return Z===null?L:1}let k=n;function Me(T,Y){return t.getContext(T,Y)}let Ve,I,v,K,j,se,_e,ye,q,he,be,Ee,we,Ae,ze,Ke,Je,$,Se,de,Ce,Te,me;try{let T={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"186"}`),t.addEventListener("webglcontextlost",vt,!1),t.addEventListener("webglcontextrestored",gt,!1),t.addEventListener("webglcontextcreationerror",an,!1),k===null){let Y="webgl2";if(k=Me(Y,T),k===null)throw Me(Y)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Xe()}catch(T){throw t.removeEventListener("webglcontextlost",vt,!1),t.removeEventListener("webglcontextrestored",gt,!1),t.removeEventListener("webglcontextcreationerror",an,!1),je("WebGLRenderer: "+T.message),T}function Xe(){Ve=new Bx(k),Ve.init(),Ce=new wv(k,Ve),I=new Cx(k,Ve,e,Ce),v=new Mv(k,Ve),I.reversedDepthBuffer&&d&&v.buffers.depth.setReversed(!0),O=k.createFramebuffer(),P=k.createFramebuffer(),U=k.createFramebuffer(),K=new Hx(k),j=new lv,se=new Sv(k,Ve,v,j,I,Ce,K),_e=new Ox(N),ye=new Gg(k),Te=new Ex(k,ye),q=new kx(k,ye,K,Te),he=new Gx(k,q,ye,Te,K),$=new Vx(k,I,se),ze=new Rx(j),be=new av(N,_e,Ve,I,Te,ze),Ee=new Cv(N,j),we=new hv,Ae=new gv(Ve),Je=new Tx(N,_e,v,he,m,l),Ke=new bv(N,he,I),me=new Rv(k,K,I,v),Se=new Ax(k,Ve,K),de=new zx(k,Ve,K),K.programs=be.programs,N.capabilities=I,N.extensions=Ve,N.properties=j,N.renderLists=we,N.shadowMap=Ke,N.state=v,N.info=K}y!==on&&(w=new Xx(y,t.width,t.height,a,s,r));let He=new Xh(N,k);this.xr=He,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let T=Ve.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=Ve.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return L},this.setPixelRatio=function(T){T!==void 0&&(L=T,this.setSize(Fe,re,!1))},this.getSize=function(T){return T.set(Fe,re)},this.setSize=function(T,Y,ae=!0){if(He.isPresenting){$e("WebGLRenderer: Can't change size while VR device is presenting.");return}Fe=T,re=Y,t.width=Math.floor(T*L),t.height=Math.floor(Y*L),ae===!0&&(t.style.width=T+"px",t.style.height=Y+"px"),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,T,Y)},this.getDrawingBufferSize=function(T){return T.set(Fe*L,re*L).floor()},this.setDrawingBufferSize=function(T,Y,ae){Fe=T,re=Y,L=ae,t.width=Math.floor(T*ae),t.height=Math.floor(Y*ae),this.setViewport(0,0,T,Y)},this.setEffects=function(T){if(y===on){je("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let Y=0;Y<T.length;Y++)if(T[Y].isOutputPass===!0){$e("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}w.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(ee)},this.getViewport=function(T){return T.copy(H)},this.setViewport=function(T,Y,ae,ne){T.isVector4?H.set(T.x,T.y,T.z,T.w):H.set(T,Y,ae,ne),v.viewport(ee.copy(H).multiplyScalar(L).round())},this.getScissor=function(T){return T.copy(Q)},this.setScissor=function(T,Y,ae,ne){T.isVector4?Q.set(T.x,T.y,T.z,T.w):Q.set(T,Y,ae,ne),v.scissor(ge.copy(Q).multiplyScalar(L).round())},this.getScissorTest=function(){return ue},this.setScissorTest=function(T){v.setScissorTest(ue=T)},this.setOpaqueSort=function(T){le=T},this.setTransparentSort=function(T){F=T},this.getClearColor=function(T){return T.copy(Je.getClearColor())},this.setClearColor=function(){Je.setClearColor(...arguments)},this.getClearAlpha=function(){return Je.getClearAlpha()},this.setClearAlpha=function(){Je.setClearAlpha(...arguments)},this.clear=function(T=!0,Y=!0,ae=!0){let ne=0;if(T){let ie=!1;if(Z!==null){let Ue=Z.texture.format;ie=p.has(Ue)}if(ie){let Ue=Z.texture.type,ke=g.has(Ue),De=Je.getClearColor(),Ge=Je.getClearAlpha(),Ye=De.r,rt=De.g,ct=De.b;ke?(b[0]=Ye,b[1]=rt,b[2]=ct,b[3]=Ge,k.clearBufferuiv(k.COLOR,0,b)):(A[0]=Ye,A[1]=rt,A[2]=ct,A[3]=Ge,k.clearBufferiv(k.COLOR,0,A))}else ne|=k.COLOR_BUFFER_BIT}Y&&(ne|=k.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ae&&(ne|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),ne!==0&&k.clear(ne)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),C=T},this.dispose=function(){t.removeEventListener("webglcontextlost",vt,!1),t.removeEventListener("webglcontextrestored",gt,!1),t.removeEventListener("webglcontextcreationerror",an,!1),Je.dispose(),we.dispose(),Ae.dispose(),j.dispose(),_e.dispose(),he.dispose(),Te.dispose(),me.dispose(),be.dispose(),He.dispose(),He.removeEventListener("sessionstart",Ut),He.removeEventListener("sessionend",it),At.stop()};function vt(T){T.preventDefault(),Fr("WebGLRenderer: Context Lost."),R=!0}function gt(){Fr("WebGLRenderer: Context Restored."),R=!1;let T=K.autoReset,Y=Ke.enabled,ae=Ke.autoUpdate,ne=Ke.needsUpdate,ie=Ke.type;Xe(),K.autoReset=T,Ke.enabled=Y,Ke.autoUpdate=ae,Ke.needsUpdate=ne,Ke.type=ie}function an(T){je("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Nn(T){let Y=T.target;Y.removeEventListener("dispose",Nn),ft(Y)}function ft(T){Ze(T),j.remove(T)}function Ze(T){let Y=j.get(T).programs;Y!==void 0&&(Y.forEach(function(ae){be.releaseProgram(ae)}),T.isShaderMaterial&&be.releaseShaderCache(T))}this.renderBufferDirect=function(T,Y,ae,ne,ie,Ue){Y===null&&(Y=fe);let ke=ie.isMesh&&ie.matrixWorld.determinantAffine()<0,De=Ji(T,Y,ae,ne,ie);v.setMaterial(ne,ke);let Ge=ae.index,Ye=1;if(ne.wireframe===!0){if(Ge=q.getWireframeAttribute(ae),Ge===void 0)return;Ye=2}let rt=ae.drawRange,ct=ae.attributes.position,We=rt.start*Ye,xt=(rt.start+rt.count)*Ye;Ue!==null&&(We=Math.max(We,Ue.start*Ye),xt=Math.min(xt,(Ue.start+Ue.count)*Ye)),Ge!==null?(We=Math.max(We,0),xt=Math.min(xt,Ge.count)):ct!=null&&(We=Math.max(We,0),xt=Math.min(xt,ct.count));let Wt=xt-We;if(Wt<0||Wt===1/0)return;Te.setup(ie,ne,De,ae,Ge);let Ft,Rt=Se;if(Ge!==null&&(Ft=ye.get(Ge),Rt=de,Rt.setIndex(Ft)),ie.isMesh)ne.wireframe===!0?(v.setLineWidth(ne.wireframeLinewidth*Ie()),Rt.setMode(k.LINES)):Rt.setMode(k.TRIANGLES);else if(ie.isLine){let cn=ne.linewidth;cn===void 0&&(cn=1),v.setLineWidth(cn*Ie()),ie.isLineSegments?Rt.setMode(k.LINES):ie.isLineLoop?Rt.setMode(k.LINE_LOOP):Rt.setMode(k.LINE_STRIP)}else ie.isPoints?Rt.setMode(k.POINTS):ie.isSprite&&Rt.setMode(k.TRIANGLES);if(ie.isBatchedMesh)if(Ve.get("WEBGL_multi_draw"))Rt.renderMultiDraw(ie._multiDrawStarts,ie._multiDrawCounts,ie._multiDrawCount);else{let cn=ie._multiDrawStarts,Oe=ie._multiDrawCounts,mn=ie._multiDrawCount,mt=Ge?ye.get(Ge).bytesPerElement:1,Dn=j.get(ne).currentProgram.getUniforms();for(let Qn=0;Qn<mn;Qn++)Dn.setValue(k,"_gl_DrawID",Qn),Rt.render(cn[Qn]/mt,Oe[Qn])}else if(ie.isInstancedMesh)Rt.renderInstances(We,Wt,ie.count);else if(ae.isInstancedBufferGeometry){let cn=ae._maxInstanceCount!==void 0?ae._maxInstanceCount:1/0,Oe=Math.min(ae.instanceCount,cn);Rt.renderInstances(We,Wt,Oe)}else Rt.render(We,Wt)};function pt(T,Y,ae,ne){C!==null&&T.isNodeMaterial&&C.setObject(ne,T),z===!0&&ze.setState(T,ae,!1),T.transparent===!0&&T.side===qt&&T.forceSinglePass===!1?(T.side=ln,T.needsUpdate=!0,Ct(T,Y,ne),T.side=ci,T.needsUpdate=!0,Ct(T,Y,ne),T.side=qt):Ct(T,Y,ne)}this.compile=function(T,Y,ae=null){ae===null&&(ae=T),C!==null&&C.renderStart(T,Y,ae),M=Ae.get(ae),M.init(Y),_.push(M),ae.traverseVisible(function(ie){ie.isLight&&ie.layers.test(Y.layers)&&(M.pushLight(ie),ie.castShadow&&M.pushShadow(ie))}),T!==ae&&T.traverseVisible(function(ie){ie.isLight&&ie.layers.test(Y.layers)&&(M.pushLight(ie),ie.castShadow&&M.pushShadow(ie))}),M.setupLights(),C!==null&&C.updateLights(M.state.lightsArray),J=this.localClippingEnabled,z=ze.init(this.clippingPlanes,J),z===!0&&ze.setGlobalState(this.clippingPlanes,Y),C!==null&&Ke.render(M.state.shadowsArray,ae,Y);let ne=new Set;return T.traverse(function(ie){if(!(ie.isMesh||ie.isPoints||ie.isLine||ie.isSprite))return;let Ue=ie.material;if(Ue)if(Array.isArray(Ue))for(let ke=0;ke<Ue.length;ke++){let De=Ue[ke];pt(De,ae,Y,ie),ne.add(De)}else pt(Ue,ae,Y,ie),ne.add(Ue)}),M=_.pop(),C!==null&&C.renderEnd(),ne},this.compileAsync=function(T,Y,ae=null){let ne=this.compile(T,Y,ae);return new Promise(ie=>{function Ue(){if(ne.forEach(function(ke){let Ge=j.get(ke).currentProgram;(Ge===void 0||Ge.isReady())&&ne.delete(ke)}),ne.size===0){ie(T);return}setTimeout(Ue,10)}Ve.get("KHR_parallel_shader_compile")!==null?Ue():setTimeout(Ue,10)})};let Ne=null;function wt(T){Ne&&Ne(T)}function Ut(){At.stop()}function it(){At.start()}let At=new Hf;At.setAnimationLoop(wt),typeof self<"u"&&At.setContext(self),this.setAnimationLoop=function(T){Ne=T,He.setAnimationLoop(T),T===null?At.stop():At.start()},He.addEventListener("sessionstart",Ut),He.addEventListener("sessionend",it),this.render=function(T,Y){if(Y!==void 0&&Y.isCamera!==!0){je("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;C!==null&&C.renderStart(T,Y);let ae=He.enabled===!0&&He.isPresenting===!0,ne=w!==null&&(Z===null||ae)&&w.begin(N,Z);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),Y.parent===null&&Y.matrixWorldAutoUpdate===!0&&Y.updateMatrixWorld(),He.enabled===!0&&He.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(He.cameraAutoUpdate===!0&&He.updateCamera(Y),Y=He.getCamera()),T.isScene===!0&&T.onBeforeRender(N,T,Y,Z),M=Ae.get(T,_.length),M.init(Y),M.state.textureUnits=se.getTextureUnits(),_.push(M),te.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),D.setFromProjectionMatrix(te,Wn,Y.reversedDepth),J=this.localClippingEnabled,z=ze.init(this.clippingPlanes,J),S=we.get(T,E.length),S.init(),E.push(S),He.enabled===!0&&He.isPresenting===!0){let ke=N.xr.getDepthSensingMesh();ke!==null&&Ot(ke,Y,-1/0,N.sortObjects)}Ot(T,Y,0,N.sortObjects),S.finish(),C!==null&&C.updateLights(M.state.lightsArray),N.sortObjects===!0&&S.sort(le,F),pe=He.enabled===!1||He.isPresenting===!1||He.hasDepthSensing()===!1,pe&&Je.addToRenderList(S,T),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),z===!0&&ze.beginShadows();let ie=M.state.shadowsArray;if(Ke.render(ie,T,Y),z===!0&&ze.endShadows(),(ne&&w.hasRenderPass())===!1){let ke=S.opaque,De=S.transmissive;if(M.setupLights(),Y.isArrayCamera){let Ge=Y.cameras;if(De.length>0)for(let Ye=0,rt=Ge.length;Ye<rt;Ye++){let ct=Ge[Ye];Be(ke,De,T,ct)}pe&&Je.render(T);for(let Ye=0,rt=Ge.length;Ye<rt;Ye++){let ct=Ge[Ye];ut(S,T,ct,ct.viewport)}}else De.length>0&&Be(ke,De,T,Y),pe&&Je.render(T),ut(S,T,Y)}Z!==null&&G===0&&(se.updateMultisampleRenderTarget(Z),se.updateRenderTargetMipmap(Z)),ne&&w.end(N),T.isScene===!0&&T.onAfterRender(N,T,Y),Te.resetDefaultState(),W=-1,V=null,_.pop(),_.length>0?(M=_[_.length-1],se.setTextureUnits(M.state.textureUnits),z===!0&&ze.setGlobalState(N.clippingPlanes,M.state.camera)):M=null,E.pop(),E.length>0?S=E[E.length-1]:S=null,C!==null&&C.renderEnd()};function Ot(T,Y,ae,ne){if(T.visible===!1)return;if(T.layers.test(Y.layers)){if(T.isGroup)ae=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(Y);else if(T.isLightProbeGrid)M.pushLightProbeGrid(T);else if(T.isLight)M.pushLight(T),T.castShadow&&M.pushShadow(T);else if(T.isSprite){if(!T.frustumCulled||T.intersectsFrustum(D)){ne&&oe.setFromMatrixPosition(T.matrixWorld).applyMatrix4(te);let ke=he.update(T),De=T.material;De.visible&&S.push(T,ke,De,ae,oe.z,null,Y)}}else if((T.isMesh||T.isLine||T.isPoints)&&(!T.frustumCulled||T.intersectsFrustum(D))){let ke=he.update(T),De=T.material;if(ne&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),oe.copy(T.boundingSphere.center)):(ke.boundingSphere===null&&ke.computeBoundingSphere(),oe.copy(ke.boundingSphere.center)),oe.applyMatrix4(T.matrixWorld).applyMatrix4(te)),Array.isArray(De)){let Ge=ke.groups;for(let Ye=0,rt=Ge.length;Ye<rt;Ye++){let ct=Ge[Ye],We=De[ct.materialIndex];We&&We.visible&&S.push(T,ke,We,ae,oe.z,ct,Y)}}else De.visible&&S.push(T,ke,De,ae,oe.z,null,Y)}}let Ue=T.children;for(let ke=0,De=Ue.length;ke<De;ke++)Ot(Ue[ke],Y,ae,ne)}function ut(T,Y,ae,ne){let{opaque:ie,transmissive:Ue,transparent:ke}=T;M.setupLightsView(ae),z===!0&&ze.setGlobalState(N.clippingPlanes,ae),ne&&v.viewport(ee.copy(ne)),ie.length>0&&Qe(ie,Y,ae),Ue.length>0&&Qe(Ue,Y,ae),ke.length>0&&Qe(ke,Y,ae),v.buffers.depth.setTest(!0),v.buffers.depth.setMask(!0),v.buffers.color.setMask(!0),v.setPolygonOffset(!1)}function Be(T,Y,ae,ne){if((ae.isScene===!0?ae.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[ne.id]===void 0){let We=Ve.has("EXT_color_buffer_half_float")||Ve.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[ne.id]=new bn(1,1,{generateMipmaps:!0,type:We?Zn:on,minFilter:Pn,samples:Math.max(4,I.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:at.workingColorSpace})}let Ue=M.state.transmissionRenderTarget[ne.id],ke=ne.viewport||ee;Ue.setSize(ke.z*N.transmissionResolutionScale,ke.w*N.transmissionResolutionScale);let De=N.getRenderTarget(),Ge=N.getActiveCubeFace(),Ye=N.getActiveMipmapLevel();N.setRenderTarget(Ue),N.getClearColor(Re),Le=N.getClearAlpha(),Le<1&&N.setClearColor(16777215,.5),N.clear(),pe&&Je.render(ae);let rt=N.toneMapping;N.toneMapping=$n;let ct=ne.viewport;if(ne.viewport!==void 0&&(ne.viewport=void 0),M.setupLightsView(ne),z===!0&&ze.setGlobalState(N.clippingPlanes,ne),Qe(T,ae,ne),se.updateMultisampleRenderTarget(Ue),se.updateRenderTargetMipmap(Ue),Ve.has("WEBGL_multisampled_render_to_texture")===!1){let We=!1;for(let xt=0,Wt=Y.length;xt<Wt;xt++){let Ft=Y[xt],{object:Rt,geometry:cn,material:Oe,group:mn}=Ft;if(Oe.side===qt&&Rt.layers.test(ne.layers)){let mt=Oe.side;Oe.side=ln,Oe.needsUpdate=!0,dt(Rt,ae,ne,cn,Oe,mn),Oe.side=mt,Oe.needsUpdate=!0,We=!0}}We===!0&&(se.updateMultisampleRenderTarget(Ue),se.updateRenderTargetMipmap(Ue))}N.setRenderTarget(De,Ge,Ye),N.setClearColor(Re,Le),ct!==void 0&&(ne.viewport=ct),N.toneMapping=rt}function Qe(T,Y,ae){let ne=Y.isScene===!0?Y.overrideMaterial:null;for(let ie=0,Ue=T.length;ie<Ue;ie++){let ke=T[ie],{object:De,geometry:Ge,group:Ye}=ke,rt=ke.material;rt.allowOverride===!0&&ne!==null&&(rt=ne),De.layers.test(ae.layers)&&dt(De,Y,ae,Ge,rt,Ye)}}function dt(T,Y,ae,ne,ie,Ue){C!==null&&ie.isNodeMaterial&&C.setObject(T,ie),T.onBeforeRender(N,Y,ae,ne,ie,Ue),T.modelViewMatrix.multiplyMatrices(ae.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),ie.onBeforeRender(N,Y,ae,ne,T,Ue),ie.transparent===!0&&ie.side===qt&&ie.forceSinglePass===!1?(ie.side=ln,ie.needsUpdate=!0,N.renderBufferDirect(ae,Y,ne,ie,T,Ue),ie.side=ci,ie.needsUpdate=!0,N.renderBufferDirect(ae,Y,ne,ie,T,Ue),ie.side=qt):N.renderBufferDirect(ae,Y,ne,ie,T,Ue),T.onAfterRender(N,Y,ae,ne,ie,Ue)}function Ct(T,Y,ae){Y.isScene!==!0&&(Y=fe);let ne=j.get(T),ie=M.state.lights,Ue=M.state.shadowsArray,ke=ie.state.version,De=be.getParameters(T,ie.state,Ue,Y,ae,M.state.lightProbeGridArray),Ge=be.getProgramCacheKey(De),Ye=ne.programs;ne.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?Y.environment:null,ne.fog=Y.fog;let rt=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;ne.envMap=_e.get(T.envMap||ne.environment,rt),ne.envMapRotation=ne.environment!==null&&T.envMap===null?Y.environmentRotation:T.envMapRotation,Ye===void 0&&(T.addEventListener("dispose",Nn),Ye=new Map,ne.programs=Ye);let ct=Ye.get(Ge);if(ct!==void 0){if(ne.currentProgram===ct&&ne.lightsStateVersion===ke)return jn(T,De),ct}else De.uniforms=be.getUniforms(T),C!==null&&T.isNodeMaterial&&C.build(T,ae,De),T.onBeforeCompile(De,N),ct=be.acquireProgram(De,Ge),Ye.set(Ge,ct),ne.uniforms=De.uniforms;let We=ne.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(We.clippingPlanes=ze.uniform),jn(T,De),ne.needsLights=dc(T),ne.lightsStateVersion=ke,ne.needsLights&&(We.ambientLightColor.value=ie.state.ambient,We.lightProbe.value=ie.state.probe,We.sunLights.value=ie.state.sun,We.sunLightShadows.value=ie.state.sunShadow,We.directionalLights.value=ie.state.directional,We.directionalLightShadows.value=ie.state.directionalShadow,We.spotLights.value=ie.state.spot,We.spotLightShadows.value=ie.state.spotShadow,We.rectAreaLights.value=ie.state.rectArea,We.ltc_1.value=ie.state.rectAreaLTC1,We.ltc_2.value=ie.state.rectAreaLTC2,We.pointLights.value=ie.state.point,We.pointLightShadows.value=ie.state.pointShadow,We.hemisphereLights.value=ie.state.hemi,We.sunShadowMatrix.value=ie.state.sunShadowMatrix,We.sunShadowCascade.value=ie.state.sunShadowCascade,We.directionalShadowMatrix.value=ie.state.directionalShadowMatrix,We.spotLightMatrix.value=ie.state.spotLightMatrix,We.spotLightMap.value=ie.state.spotLightMap,We.pointShadowMatrix.value=ie.state.pointShadowMatrix),ne.lightProbeGrid=M.state.lightProbeGridArray.length>0,ne.currentProgram=ct,ne.uniformsList=null,ct}function vn(T){if(T.uniformsList===null){let Y=T.currentProgram.getUniforms();T.uniformsList=xr.seqWithValue(Y.seq,T.uniforms)}return T.uniformsList}function jn(T,Y){let ae=j.get(T);ae.outputColorSpace=Y.outputColorSpace,ae.batching=Y.batching,ae.batchingColor=Y.batchingColor,ae.instancing=Y.instancing,ae.instancingColor=Y.instancingColor,ae.instancingMorph=Y.instancingMorph,ae.skinning=Y.skinning,ae.morphTargets=Y.morphTargets,ae.morphNormals=Y.morphNormals,ae.morphColors=Y.morphColors,ae.morphTargetsCount=Y.morphTargetsCount,ae.numClippingPlanes=Y.numClippingPlanes,ae.numIntersection=Y.numClipIntersection,ae.vertexAlphas=Y.vertexAlphas,ae.vertexTangents=Y.vertexTangents,ae.toneMapping=Y.toneMapping}function ws(T,Y){if(T.length===0)return null;if(T.length===1)return T[0].texture!==null?T[0]:null;x.setFromMatrixPosition(Y.matrixWorld);for(let ae=0,ne=T.length;ae<ne;ae++){let ie=T[ae];if(ie.texture!==null&&ie.boundingBox.containsPoint(x))return ie}return null}function Ji(T,Y,ae,ne,ie){Y.isScene!==!0&&(Y=fe),se.resetTextureUnits();let Ue=Y.fog,ke=ne.isMeshStandardMaterial||ne.isMeshLambertMaterial||ne.isMeshPhongMaterial?Y.environment:null,De=Z===null?N.outputColorSpace:Z.isXRRenderTarget===!0?Z.texture.colorSpace:at.workingColorSpace,Ge=ne.isMeshStandardMaterial||ne.isMeshLambertMaterial&&!ne.envMap||ne.isMeshPhongMaterial&&!ne.envMap,Ye=_e.get(ne.envMap||ke,Ge),rt=ne.vertexColors===!0&&!!ae.attributes.color&&ae.attributes.color.itemSize===4,ct=!!ae.attributes.tangent&&(!!ne.normalMap||ne.anisotropy>0),We=!!ae.morphAttributes.position,xt=!!ae.morphAttributes.normal,Wt=!!ae.morphAttributes.color,Ft=$n;ne.toneMapped&&(Z===null||Z.isXRRenderTarget===!0)&&(Ft=N.toneMapping);let Rt=ae.morphAttributes.position||ae.morphAttributes.normal||ae.morphAttributes.color,cn=Rt!==void 0?Rt.length:0,Oe=j.get(ne),mn=M.state.lights;if(z===!0&&(J===!0||T!==V)){let Lt=T===V&&ne.id===W;ze.setState(ne,T,Lt)}let mt=!1;ne.version===Oe.__version?(Oe.needsLights&&Oe.lightsStateVersion!==mn.state.version||Oe.outputColorSpace!==De||ie.isBatchedMesh&&Oe.batching===!1||!ie.isBatchedMesh&&Oe.batching===!0||ie.isBatchedMesh&&Oe.batchingColor===!0&&ie._colorsTexture===null||ie.isBatchedMesh&&Oe.batchingColor===!1&&ie._colorsTexture!==null||ie.isInstancedMesh&&Oe.instancing===!1||!ie.isInstancedMesh&&Oe.instancing===!0||ie.isSkinnedMesh&&Oe.skinning===!1||!ie.isSkinnedMesh&&Oe.skinning===!0||ie.isInstancedMesh&&Oe.instancingColor===!0&&ie.instanceColor===null||ie.isInstancedMesh&&Oe.instancingColor===!1&&ie.instanceColor!==null||ie.isInstancedMesh&&Oe.instancingMorph===!0&&ie.morphTexture===null||ie.isInstancedMesh&&Oe.instancingMorph===!1&&ie.morphTexture!==null||Oe.envMap!==Ye||ne.fog===!0&&Oe.fog!==Ue||Oe.numClippingPlanes!==void 0&&(Oe.numClippingPlanes!==ze.numPlanes||Oe.numIntersection!==ze.numIntersection)||Oe.vertexAlphas!==rt||Oe.vertexTangents!==ct||Oe.morphTargets!==We||Oe.morphNormals!==xt||Oe.morphColors!==Wt||Oe.toneMapping!==Ft||Oe.morphTargetsCount!==cn||!!Oe.lightProbeGrid!=M.state.lightProbeGridArray.length>0)&&(mt=!0):(mt=!0,Oe.__version=ne.version);let Dn=Oe.currentProgram;mt===!0&&(Dn=Ct(ne,Y,ie),C&&ne.isNodeMaterial&&C.onUpdateProgram(ne,Dn,Oe));let Qn=!1,Ri=!1,Ts=!1,Tt=Dn.getUniforms(),Vt=Oe.uniforms;if(v.useProgram(Dn.program)&&(Qn=!0,Ri=!0,Ts=!0),ne.id!==W&&(W=ne.id,Ri=!0),Oe.needsLights){let Lt=ws(M.state.lightProbeGridArray,ie);Oe.lightProbeGrid!==Lt&&(Oe.lightProbeGrid=Lt,Ri=!0)}if(Qn||V!==T){v.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),Tt.setValue(k,"projectionMatrix",T.projectionMatrix),Tt.setValue(k,"viewMatrix",T.matrixWorldInverse);let Pi=Tt.map.cameraPosition;Pi!==void 0&&Pi.setValue(k,ce.setFromMatrixPosition(T.matrixWorld)),I.logarithmicDepthBuffer&&Tt.setValue(k,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(ne.isMeshPhongMaterial||ne.isMeshToonMaterial||ne.isMeshLambertMaterial||ne.isMeshBasicMaterial||ne.isMeshStandardMaterial||ne.isShaderMaterial)&&Tt.setValue(k,"isOrthographic",T.isOrthographicCamera===!0),V!==T&&(V=T,Ri=!0,Ts=!0)}if(Oe.needsLights&&(mn.state.sunShadowMap.length>0&&Tt.setValue(k,"sunShadowMap",mn.state.sunShadowMap,se),mn.state.directionalShadowMap.length>0&&Tt.setValue(k,"directionalShadowMap",mn.state.directionalShadowMap,se),mn.state.spotShadowMap.length>0&&Tt.setValue(k,"spotShadowMap",mn.state.spotShadowMap,se),mn.state.pointShadowMap.length>0&&Tt.setValue(k,"pointShadowMap",mn.state.pointShadowMap,se)),ie.isSkinnedMesh){Tt.setOptional(k,ie,"bindMatrix"),Tt.setOptional(k,ie,"bindMatrixInverse");let Lt=ie.skeleton;Lt&&(Lt.boneTexture===null&&Lt.computeBoneTexture(),Tt.setValue(k,"boneTexture",Lt.boneTexture,se))}ie.isBatchedMesh&&(Tt.setOptional(k,ie,"batchingTexture"),Tt.setValue(k,"batchingTexture",ie._matricesTexture,se),Tt.setOptional(k,ie,"batchingIdTexture"),Tt.setValue(k,"batchingIdTexture",ie._indirectTexture,se),Tt.setOptional(k,ie,"batchingColorTexture"),ie._colorsTexture!==null&&Tt.setValue(k,"batchingColorTexture",ie._colorsTexture,se));let Ii=ae.morphAttributes;if((Ii.position!==void 0||Ii.normal!==void 0||Ii.color!==void 0)&&$.update(ie,ae,Dn),(Ri||Oe.receiveShadow!==ie.receiveShadow)&&(Oe.receiveShadow=ie.receiveShadow,Tt.setValue(k,"receiveShadow",ie.receiveShadow)),(ne.isMeshStandardMaterial||ne.isMeshLambertMaterial||ne.isMeshPhongMaterial)&&ne.envMap===null&&Y.environment!==null&&(Vt.envMapIntensity.value=Y.environmentIntensity),Vt.dfgLUT!==void 0&&(Vt.dfgLUT.value=Pv()),Ri){if(Tt.setValue(k,"toneMappingExposure",N.toneMappingExposure),Oe.needsLights&&ji(Vt,Ts),Ue&&ne.fog===!0&&Ee.refreshFogUniforms(Vt,Ue),Ee.refreshMaterialUniforms(Vt,ne,L,re,M.state.transmissionRenderTarget[T.id]),Oe.needsLights&&Oe.lightProbeGrid){let Lt=Oe.lightProbeGrid;Vt.probesSH.value=Lt.texture,Vt.probesMin.value.copy(Lt.boundingBox.min),Vt.probesMax.value.copy(Lt.boundingBox.max),Vt.probesResolution.value.copy(Lt.resolution)}xr.upload(k,vn(Oe),Vt,se)}if(ne.isShaderMaterial&&ne.uniformsNeedUpdate===!0&&(xr.upload(k,vn(Oe),Vt,se),ne.uniformsNeedUpdate=!1),ne.isSpriteMaterial&&Tt.setValue(k,"center",ie.center),Tt.setValue(k,"modelViewMatrix",ie.modelViewMatrix),Tt.setValue(k,"normalMatrix",ie.normalMatrix),Tt.setValue(k,"modelMatrix",ie.matrixWorld),ne.uniformsGroups!==void 0){let Lt=ne.uniformsGroups;for(let Pi=0,Es=Lt.length;Pi<Es;Pi++){let Fu=Lt[Pi];me.update(Fu,Dn),me.bind(Fu,Dn)}}return Dn}function ji(T,Y){T.ambientLightColor.needsUpdate=Y,T.lightProbe.needsUpdate=Y,T.sunLights.needsUpdate=Y,T.sunLightShadows.needsUpdate=Y,T.directionalLights.needsUpdate=Y,T.directionalLightShadows.needsUpdate=Y,T.pointLights.needsUpdate=Y,T.pointLightShadows.needsUpdate=Y,T.spotLights.needsUpdate=Y,T.spotLightShadows.needsUpdate=Y,T.rectAreaLights.needsUpdate=Y,T.hemisphereLights.needsUpdate=Y}function dc(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return X},this.getActiveMipmapLevel=function(){return G},this.getRenderTarget=function(){return Z},this.setRenderTargetTextures=function(T,Y,ae){let ne=j.get(T);ne.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,ne.__autoAllocateDepthBuffer===!1&&(ne.__useRenderToTexture=!1),j.get(T.texture).__webglTexture=Y,j.get(T.depthTexture).__webglTexture=ne.__autoAllocateDepthBuffer?void 0:ae,ne.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,Y){let ae=j.get(T);ae.__webglFramebuffer=Y,ae.__useDefaultFramebuffer=Y===void 0},this.setRenderTarget=function(T,Y=0,ae=0){Z=T,X=Y,G=ae;let ne=null,ie=!1,Ue=!1;if(T){let De=j.get(T);if(De.__useDefaultFramebuffer!==void 0){v.bindFramebuffer(k.FRAMEBUFFER,De.__webglFramebuffer),ee.copy(T.viewport),ge.copy(T.scissor),ve=T.scissorTest,v.viewport(ee),v.scissor(ge),v.setScissorTest(ve),W=-1;return}else if(De.__webglFramebuffer===void 0)se.setupRenderTarget(T);else if(De.__hasExternalTextures)se.rebindTextures(T,j.get(T.texture).__webglTexture,j.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let rt=T.depthTexture;if(De.__boundDepthTexture!==rt){if(rt!==null&&j.has(rt)&&(T.width!==rt.image.width||T.height!==rt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");se.setupDepthRenderbuffer(T)}}let Ge=T.texture;(Ge.isData3DTexture||Ge.isDataArrayTexture||Ge.isCompressedArrayTexture)&&(Ue=!0);let Ye=j.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Ye[Y])?ne=Ye[Y][ae]:ne=Ye[Y],ie=!0):T.samples>0&&se.useMultisampledRTT(T)===!1?ne=j.get(T).__webglMultisampledFramebuffer:Array.isArray(Ye)?ne=Ye[ae]:ne=Ye,ee.copy(T.viewport),ge.copy(T.scissor),ve=T.scissorTest}else ee.copy(H).multiplyScalar(L).floor(),ge.copy(Q).multiplyScalar(L).floor(),ve=ue;if(ae!==0&&(ne=O),v.bindFramebuffer(k.FRAMEBUFFER,ne)&&v.drawBuffers(T,ne),v.viewport(ee),v.scissor(ge),v.setScissorTest(ve),ie){let De=j.get(T.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+Y,De.__webglTexture,ae)}else if(Ue){let De=Y;for(let Ge=0;Ge<T.textures.length;Ge++){let Ye=j.get(T.textures[Ge]);k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0+Ge,Ye.__webglTexture,ae,De)}}else if(T!==null&&ae!==0){let De=j.get(T.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,De.__webglTexture,ae)}W=-1};function Tn(T){let Y=j.get(T);return(Y.__readFormat!==T.format||Y.__readType!==T.type)&&(Y.__readFormat=T.format,Y.__readType=T.type,Y.__formatReadable=I.textureFormatReadable(T.format),Y.__typeReadable=I.textureTypeReadable(T.type)),Y}this.readRenderTargetPixels=function(T,Y,ae,ne,ie,Ue,ke,De=0){if(!(T&&T.isWebGLRenderTarget)){je("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ge=j.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&ke!==void 0&&(Ge=Ge[ke]),Ge){v.bindFramebuffer(k.FRAMEBUFFER,Ge);try{let Ye=T.textures[De],rt=Ye.format,ct=Ye.type;T.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+De);let We=Tn(Ye);if(We.__formatReadable===!1){je("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(We.__typeReadable===!1){je("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}Y>=0&&Y<=T.width-ne&&ae>=0&&ae<=T.height-ie&&k.readPixels(Y,ae,ne,ie,Ce.convert(rt),Ce.convert(ct),Ue)}finally{let Ye=Z!==null?j.get(Z).__webglFramebuffer:null;v.bindFramebuffer(k.FRAMEBUFFER,Ye)}}},this.readRenderTargetPixelsAsync=async function(T,Y,ae,ne,ie,Ue,ke,De=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ge=j.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&ke!==void 0&&(Ge=Ge[ke]),Ge)if(Y>=0&&Y<=T.width-ne&&ae>=0&&ae<=T.height-ie){v.bindFramebuffer(k.FRAMEBUFFER,Ge);let Ye=T.textures[De],rt=Ye.format,ct=Ye.type;T.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+De);let We=Tn(Ye);if(We.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(We.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let xt=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,xt),k.bufferData(k.PIXEL_PACK_BUFFER,Ue.byteLength,k.STREAM_READ),k.readPixels(Y,ae,ne,ie,Ce.convert(rt),Ce.convert(ct),0),k.bindBuffer(k.PIXEL_PACK_BUFFER,null);let Wt=Z!==null?j.get(Z).__webglFramebuffer:null;v.bindFramebuffer(k.FRAMEBUFFER,Wt);let Ft=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await uf(k,Ft,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,xt),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,Ue),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),k.deleteBuffer(xt),k.deleteSync(Ft),Ue}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,Y=null,ae=0){let ne=Math.pow(2,-ae),ie=Math.floor(T.image.width*ne),Ue=Math.floor(T.image.height*ne),ke=Y!==null?Y.x:0,De=Y!==null?Y.y:0;se.setTexture2D(T,0),k.copyTexSubImage2D(k.TEXTURE_2D,ae,0,0,ke,De,ie,Ue),v.unbindTexture()},this.copyTextureToTexture=function(T,Y,ae=null,ne=null,ie=0,Ue=0){let ke,De,Ge,Ye,rt,ct,We,xt,Wt,Ft=T.isCompressedTexture?T.mipmaps[Ue]:T.image;if(ae!==null)ke=ae.max.x-ae.min.x,De=ae.max.y-ae.min.y,Ge=ae.isBox3?ae.max.z-ae.min.z:1,Ye=ae.min.x,rt=ae.min.y,ct=ae.isBox3?ae.min.z:0;else{let Vt=Math.pow(2,-ie);ke=Math.floor(Ft.width*Vt),De=Math.floor(Ft.height*Vt),T.isDataArrayTexture?Ge=Ft.depth:T.isData3DTexture?Ge=Math.floor(Ft.depth*Vt):Ge=1,Ye=0,rt=0,ct=0}ne!==null?(We=ne.x,xt=ne.y,Wt=ne.z):(We=0,xt=0,Wt=0);let Rt=Ce.convert(Y.format),cn=Ce.convert(Y.type),Oe;Y.isData3DTexture?(se.setTexture3D(Y,0),Oe=k.TEXTURE_3D):Y.isDataArrayTexture||Y.isCompressedArrayTexture?(se.setTexture2DArray(Y,0),Oe=k.TEXTURE_2D_ARRAY):(se.setTexture2D(Y,0),Oe=k.TEXTURE_2D),v.activeTexture(k.TEXTURE0),v.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,Y.flipY),v.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Y.premultiplyAlpha),v.pixelStorei(k.UNPACK_ALIGNMENT,Y.unpackAlignment);let mn=v.getParameter(k.UNPACK_ROW_LENGTH),mt=v.getParameter(k.UNPACK_IMAGE_HEIGHT),Dn=v.getParameter(k.UNPACK_SKIP_PIXELS),Qn=v.getParameter(k.UNPACK_SKIP_ROWS),Ri=v.getParameter(k.UNPACK_SKIP_IMAGES);v.pixelStorei(k.UNPACK_ROW_LENGTH,Ft.width),v.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Ft.height),v.pixelStorei(k.UNPACK_SKIP_PIXELS,Ye),v.pixelStorei(k.UNPACK_SKIP_ROWS,rt),v.pixelStorei(k.UNPACK_SKIP_IMAGES,ct);let Ts=T.isDataArrayTexture||T.isData3DTexture,Tt=Y.isDataArrayTexture||Y.isData3DTexture;if(T.isDepthTexture){let Vt=j.get(T),Ii=j.get(Y),Lt=j.get(Vt.__renderTarget),Pi=j.get(Ii.__renderTarget);v.bindFramebuffer(k.READ_FRAMEBUFFER,Lt.__webglFramebuffer),v.bindFramebuffer(k.DRAW_FRAMEBUFFER,Pi.__webglFramebuffer);for(let Es=0;Es<Ge;Es++)Ts&&(k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,j.get(T).__webglTexture,ie,ct+Es),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,j.get(Y).__webglTexture,Ue,Wt+Es)),k.blitFramebuffer(Ye,rt,ke,De,We,xt,ke,De,k.DEPTH_BUFFER_BIT,k.NEAREST);v.bindFramebuffer(k.READ_FRAMEBUFFER,null),v.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if(ie!==0||T.isRenderTargetTexture||j.has(T)){let Vt=j.get(T),Ii=j.get(Y);v.bindFramebuffer(k.READ_FRAMEBUFFER,P),v.bindFramebuffer(k.DRAW_FRAMEBUFFER,U);for(let Lt=0;Lt<Ge;Lt++)Ts?k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Vt.__webglTexture,ie,ct+Lt):k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,Vt.__webglTexture,ie),Tt?k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Ii.__webglTexture,Ue,Wt+Lt):k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,Ii.__webglTexture,Ue),ie!==0?k.blitFramebuffer(Ye,rt,ke,De,We,xt,ke,De,k.COLOR_BUFFER_BIT,k.NEAREST):Tt?k.copyTexSubImage3D(Oe,Ue,We,xt,Wt+Lt,Ye,rt,ke,De):k.copyTexSubImage2D(Oe,Ue,We,xt,Ye,rt,ke,De);v.bindFramebuffer(k.READ_FRAMEBUFFER,null),v.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else Tt?T.isDataTexture||T.isData3DTexture?k.texSubImage3D(Oe,Ue,We,xt,Wt,ke,De,Ge,Rt,cn,Ft.data):Y.isCompressedArrayTexture?k.compressedTexSubImage3D(Oe,Ue,We,xt,Wt,ke,De,Ge,Rt,Ft.data):k.texSubImage3D(Oe,Ue,We,xt,Wt,ke,De,Ge,Rt,cn,Ft):T.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,Ue,We,xt,ke,De,Rt,cn,Ft.data):T.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,Ue,We,xt,Ft.width,Ft.height,Rt,Ft.data):k.texSubImage2D(k.TEXTURE_2D,Ue,We,xt,ke,De,Rt,cn,Ft);v.pixelStorei(k.UNPACK_ROW_LENGTH,mn),v.pixelStorei(k.UNPACK_IMAGE_HEIGHT,mt),v.pixelStorei(k.UNPACK_SKIP_PIXELS,Dn),v.pixelStorei(k.UNPACK_SKIP_ROWS,Qn),v.pixelStorei(k.UNPACK_SKIP_IMAGES,Ri),Ue===0&&Y.generateMipmaps&&k.generateMipmap(Oe),v.unbindTexture()},this.initRenderTarget=function(T){j.get(T).__webglFramebuffer===void 0&&se.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?se.setTextureCube(T,0):T.isData3DTexture?se.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?se.setTexture2DArray(T,0):se.setTexture2D(T,0),v.unbindTexture()},this.resetState=function(){X=0,G=0,Z=null,v.reset(),Te.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Wn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=at._getDrawingBufferColorSpace(e),t.unpackColorSpace=at._getUnpackColorSpace()}};var $f={type:"change"},Yh={type:"start"},Zf={type:"end"},Gl=new si,Kf=new Cn,Lv=Math.cos(70*Co.DEG2RAD),Qt=new B,wn=2*Math.PI,St={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},qh=1e-6,Wl=class extends _o{constructor(e,t=null){super(e,t),this.state=St.NONE,this.target=new B,this.cursor=new B,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:qn.ROTATE,MIDDLE:qn.DOLLY,RIGHT:qn.PAN},this.touches={ONE:Yn.ROTATE,TWO:Yn.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new B,this._lastQuaternion=new dn,this._lastTargetPosition=new B,this._quat=new dn().setFromUnitVectors(e.up,new B(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new lr,this._sphericalDelta=new lr,this._scale=1,this._panOffset=new B,this._rotateStart=new xe,this._rotateEnd=new xe,this._rotateDelta=new xe,this._panStart=new xe,this._panEnd=new xe,this._panDelta=new xe,this._dollyStart=new xe,this._dollyEnd=new xe,this._dollyDelta=new xe,this._dollyDirection=new B,this._mouse=new xe,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Dv.bind(this),this._onPointerDown=Nv.bind(this),this._onPointerUp=Uv.bind(this),this._onContextMenu=Vv.bind(this),this._onMouseWheel=Bv.bind(this),this._onKeyDown=kv.bind(this),this._onTouchStart=zv.bind(this),this._onTouchMove=Hv.bind(this),this._onMouseDown=Fv.bind(this),this._onMouseMove=Ov.bind(this),this._interceptControlDown=Gv.bind(this),this._interceptControlUp=Wv.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=St.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents();let e=this.domElement.getRootNode();e.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),e.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent($f),this.update(),this.state=St.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;Qt.copy(t).sub(this.target),Qt.applyQuaternion(this._quat),this._spherical.setFromVector3(Qt),this.autoRotate&&this.state===St.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=wn:n>Math.PI&&(n-=wn),s<-Math.PI?s+=wn:s>Math.PI&&(s-=wn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(Qt.setFromSpherical(this._spherical),Qt.applyQuaternion(this._quatInverse),t.copy(this.target).add(Qt),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=Qt.length();o=this._clampDistance(a*this._scale);let l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let a=new B(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new B(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=Qt.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(Gl.origin.copy(this.object.position),Gl.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Gl.direction))<Lv?this.object.lookAt(this.target):(Kf.setFromNormalAndCoplanarPoint(this.object.up,this.target),Gl.intersectPlane(Kf,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>qh||8*(1-this._lastQuaternion.dot(this.object.quaternion))>qh||this._lastTargetPosition.distanceToSquared(this.target)>qh?(this.dispatchEvent($f),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?wn/60*this.autoRotateSpeed*e:wn/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){Qt.setFromMatrixColumn(t,0),Qt.multiplyScalar(-e),this._panOffset.add(Qt)}_panUp(e,t){this.screenSpacePanning===!0?Qt.setFromMatrixColumn(t,1):(Qt.setFromMatrixColumn(t,0),Qt.crossVectors(this.object.up,Qt)),Qt.multiplyScalar(e),this._panOffset.add(Qt)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;Qt.copy(s).sub(this.target);let r=Qt.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/n.clientHeight,this.object.matrix),this._panUp(2*t*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=e-n.left,r=t-n.top,o=n.width,a=n.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(wn*this._rotateDelta.x/t.clientHeight),this._rotateUp(wn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(wn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-wn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(wn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-wn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panStart.set(n,s)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),s=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(wn*this._rotateDelta.x/t.clientHeight),this._rotateUp(wn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(e.pageX+t.x)*.5,a=(e.pageY+t.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new xe,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function Nv(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function Dv(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function Uv(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Zf),this.state=St.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function Fv(i){let e;switch(i.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case qn.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=St.DOLLY;break;case qn.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=St.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=St.ROTATE}break;case qn.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=St.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=St.PAN}break;default:this.state=St.NONE}this.state!==St.NONE&&this.dispatchEvent(Yh)}function Ov(i){switch(this.state){case St.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case St.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case St.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function Bv(i){this.enabled===!1||this.enableZoom===!1||this.state!==St.NONE||(i.preventDefault(),this.dispatchEvent(Yh),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Zf))}function kv(i){this.enabled!==!1&&this._handleKeyDown(i)}function zv(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Yn.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=St.TOUCH_ROTATE;break;case Yn.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=St.TOUCH_PAN;break;default:this.state=St.NONE}break;case 2:switch(this.touches.TWO){case Yn.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=St.TOUCH_DOLLY_PAN;break;case Yn.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=St.TOUCH_DOLLY_ROTATE;break;default:this.state=St.NONE}break;default:this.state=St.NONE}this.state!==St.NONE&&this.dispatchEvent(Yh)}function Hv(i){switch(this._trackPointer(i),this.state){case St.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case St.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case St.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case St.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=St.NONE}}function Vv(i){this.enabled!==!1&&i.preventDefault()}function Gv(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Wv(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var Jf=new Map([[6,13],[8,5],[9,5],[135,1.5]]),Xv=`
attribute vec3 sw, se, ne, nw, team;
attribute vec4 effect;
varying vec2 p;
varying float kind;
varying vec3 accent;
void main() {
  // Reuse the exact two top triangles of each terrain tile, not cliff walls.
  vec3 world = mix(mix(sw, se, position.x), mix(nw, ne, position.x), position.y);
  p = (vec2(world.x, -world.z) - effect.xy) / effect.z;
  kind = effect.w;
  accent = team;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);
}`,qv=`
uniform float time;
varying vec2 p;
varying float kind;
varying vec3 accent;
const float tau = 6.2831853;
float band(float distanceToLine, float width, float aa) {
  return 1.0 - smoothstep(width, width + aa, abs(distanceToLine));
}
void main() {
  float r = length(p);
  float aa = clamp(fwidth(r), 0.002, 0.14);
  if (r > 1.0) discard;
  float a = atan(p.y, p.x + 0.00001);
  float edge = smoothstep(0.97 - aa * 1.6, 0.99, r);
  float ink = edge;
  float fill = 0.1;
  vec3 color;
  if (kind < 6.5) {
    // Scanner Sweep: subtle cyan zone with rotating radar sweep.
    color = vec3(0.05, 0.72, 1.0);
    float sweep = fract((a - time * 2.35) / tau);
    fill = 0.045 + 0.28 * pow(1.0 - sweep, 14.0);
    ink = max(band(r - 0.987, 0.005, aa), step(sweep, 0.006)) * 0.72;
  } else if (kind < 9.5) {
    // Liberator Defender Mode: dashed yellow while morphing, solid orange active.
    bool targeting = kind < 8.5;
    color = targeting ? vec3(1.0, 0.77, 0.06) : vec3(1.0, 0.28, 0.02);
    if (targeting) {
      ink *= step(0.0, sin(19.0 * a - time * 6.0));
    } else {
      ink = max(ink, band(r - 0.9, 0.008, aa) * 0.45);
    }
  } else {
    // Force Field base ring under the 3D hexagonal dome.
    color = vec3(0.04, 0.82, 1.0);
    ink = band(r - 0.94, 0.04, aa);
  }
  if (accent.r >= 0.0 && p.y < -0.86 && abs(p.x) < 0.13) {
    float ownerArc = band(r - 0.965, 0.016, aa);
    color = mix(color, accent, ownerArc);
    ink = max(ink, ownerArc);
  }
  gl_FragColor = vec4(color, mix(fill, 0.95, ink));
  #include <colorspace_fragment>
}`,Yv=`
varying vec3 localPos;
void main() {
  localPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
}`,$v=`
uniform float time;
varying vec3 localPos;
void main() {
  // Hexagonal lattice projected onto a low faceted energy dome.
  vec2 q = localPos.xz * 4.0;
  vec2 cell = vec2(1.0, 1.73205);
  vec2 v = abs(mod(q, cell) - 0.5 * cell);
  vec2 w = abs(mod(q + 0.5 * cell, cell) - 0.5 * cell);
  if (dot(w, w) < dot(v, v)) v = w;
  float edge = max(v.x, dot(v, vec2(0.5, 0.866)));
  float grid = smoothstep(0.43, 0.5, edge);
  float wave = 0.06 * sin(localPos.y * 12.0 - time * 4.0);
  gl_FragColor = vec4(0.07, 0.79, 1.0, 0.28 + grid * 0.48 + wave);
  #include <colorspace_fragment>
}`;function jf(i,e,t){return new Zt({uniforms:{time:i},vertexShader:e,fragmentShader:t,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2})}function Qf(i){let e=new po;e.setAttribute("position",new ht([0,0,0,1,0,0,1,1,0,0,1,0],3)),e.setIndex([0,1,2,0,2,3]);for(let t of["sw","se","ne","nw","team","effect"]){let n=t==="effect"?4:3;e.setAttribute(t,new sn(new Float32Array(i*n),n))}return e.instanceCount=0,e}var Xl=class{constructor(e,t,n,s){this.terrain=t,this.width=n,this.height=s,this.time={value:0},this.ground=new Ht(Qf(1),jf(this.time,Xv,qv)),this.ground.frustumCulled=!1,this.fields=new rn(new ro(1,12,4,0,Math.PI*2,0,Math.PI/2),jf(this.time,Yv,$v),1),this.fields.frustumCulled=!1,this.fields.count=0,this._color=new qe,this._matrix=new et,e.add(this.ground,this.fields)}update(e,t,n){if(this.time.value=t/22.4,this.last===e&&this.players===n)return;this.last=e,this.players=n;let{positions:s,topOffsets:r}=this.terrain,o=[],a=0,l=0;for(let[d,f,m,y,p]of e??[]){if(!Jf.has(d)||!(m>=0&&m<this.width&&y>=0&&y<this.height))continue;let g=p>0&&p<=32?p:Jf.get(d),b=Math.max(0,Math.floor(m-g-.4)),A=Math.min(this.width,Math.ceil(m+g+.4)),x=Math.max(0,Math.floor(y-g-.4)),S=Math.min(this.height,Math.ceil(y+g+.4));a+=(A-b)*(S-x),d===135&&l++,o.push({kind:d,owner:f,x:m,y,radius:g,left:b,right:A,bottom:x,top:S})}if(a>this.ground.geometry.attributes.effect.count&&(this.ground.geometry.dispose(),this.ground.geometry=Qf(a*2)),l>this.fields.instanceMatrix.count){let d=this.fields;this.fields=new rn(d.geometry,d.material,l*2),this.fields.frustumCulled=!1,d.parent.add(this.fields),d.removeFromParent(),d.dispose()}let c=this.ground.geometry.attributes,h=0,u=0;for(let{kind:d,owner:f,x:m,y,radius:p,left:g,right:b,bottom:A,top:x}of o){let S=n.get(f)?.color;S?this._color.set(S):this._color.setRGB(-1,-1,-1);for(let M=A;M<x;M++)for(let E=g;E<b;E++){let _=r[M*this.width+E];c.sw.setXYZ(h,s[_],s[_+1],s[_+2]),c.se.setXYZ(h,s[_+3],s[_+4],s[_+5]),c.ne.setXYZ(h,s[_+6],s[_+7],s[_+8]),c.nw.setXYZ(h,s[_+15],s[_+16],s[_+17]),c.team.setXYZ(h,this._color.r,this._color.g,this._color.b),c.effect.setXYZW(h,m,y,p,d),h++}if(d===135){let M=r[Math.floor(y)*this.width+Math.floor(m)],E=(s[M+1]+s[M+7])/2;this._matrix.makeScale(p,p*.68,p).setPosition(m,E,-y),this.fields.setMatrixAt(u++,this._matrix)}}if(this.ground.geometry.instanceCount=h,this.ground.visible=h>0,this.fields.count=u,this.fields.visible=u>0,u&&(this.fields.instanceMatrix.needsUpdate=!0),h)for(let d of Object.values(c))d.isInstancedBufferAttribute&&(d.needsUpdate=!0)}};function ql(i){let{width:e,height:t,encoding:n}=i;if(!Number.isInteger(e)||!Number.isInteger(t)||e<1||t<1||e>1024||t>1024||n!=="u8-base64"&&n!=="u1-base64"||i.origin!=="bottom_left")throw new Error("Invalid tactical grid");let s=e*t,r=n==="u1-base64",o=r?s+7>>3:s;if(typeof i.data!="string")throw new Error("Invalid tactical grid data");let a;if(typeof Uint8Array.fromBase64=="function"){if(a=Uint8Array.fromBase64(i.data),a.length!==o)throw new Error("Invalid tactical grid length")}else{let c=atob(i.data);if(c.length!==o)throw new Error("Invalid tactical grid length");a=new Uint8Array(o);for(let h=0;h<o;h++)a[h]=c.charCodeAt(h)}if(!r)return a;let l=new Uint8Array(s);for(let c=0;c<s;c++)l[c]=a[c>>3]>>7-(c&7)&1;return l}var tp=1.5;function $h(i){let e=typeof i=="string"&&i.trim()?Number(i):i;return typeof e=="number"&&Number.isFinite(e)&&e>=1&&e<=3?Math.round(e*10)/10:tp}var Kv=.5;function Yl(i,e,t=tp,n=!1){let s=1020|(n?0:2);if(!e||i[10]&s)return 1;let r=Math.min(1,Kv/i[6]);return 1+($h(t)-1)*r}var Zv=new Set(["refinery","refineryrich","extractor","extractorrich","assimilator","assimilatorrich"]),ep=(i,e)=>String(i.get(e)?.[1]||"").toLowerCase().replace(/[\s_-]/g,"");function np(i,e,t){let n=i.filter(r=>t.has(r[2])&&r[10]&4&&!(r[10]&1)&&Zv.has(ep(e,r[1]))),s=new Set;for(let r of i)t.has(r[2])||!(r[10]&16)||!ep(e,r[1]).endsWith("geyser")||n.some(o=>Math.hypot(o[3]-r[3],o[4]-r[4])<=.25&&Math.abs(o[5]-r[5])<=1)&&s.add(r[0]);return s}var $l=3072,Kh=(i,e)=>((i^e)&~$l)===0;function ip(i,e){if((i[10]&~$l)!==0||String(e).toLowerCase().replace(/[\s_-]/g,"")!=="widowmineburrowed")return i;let t=[...i];return t[10]|=2,t}function Jv(i){return[i[3],i[5],-i[4]]}function sp(i=6){let e=.5-1/i;return[[-e,-.5],[e,-.5],[e,-e],[.5,-e],[.5,e],[e,e],[e,.5],[-e,.5],[-e,e],[-.5,e],[-.5,-e],[-e,-e]]}var Lo=1;function jv(i){return!(i&1)&&!!(i&864||i&2&&!(i&4))}var ys=new Map([[7,"hatch"],[8,"burrow"],[10,"slab"],[11,"tumor"],[12,"hatchActive"]]);function rp(i,e,t){let{width:n,height:s}=e.heights,[r,o]=[Math.floor(i[3]),Math.floor(i[4])];if(r<1||o<1||r>=n-1||o>=s-1)return[0,0,0];let a=(u,d)=>t[(o+d)*n+r+u]*e.height_scale,l=(u,d)=>Math.abs(d-a(0,0))<Lo&&Math.abs(a(0,0)-u)<Lo?(d-u)/2:0,c=l(a(-1,0),a(1,0)),h=l(a(0,-1),a(0,1));return[c,h,c*(i[3]-r-.5)+h*(i[4]-o-.5)]}function Qv(i,e){return i[10]&1?1.2:ys.has(e)?.04:(i[10]&128?1:i[10]&4?Math.max(.5,i[6]*1.15):e>=3?i[6]*1.5:1)*(i[9]==null?1:.25+.75*i[9])}function Kl(i,e,t=1){let n=Qv(i,e),s=n*t,r=i[10]&1?(n-s)/2:0;return{height:s,bottom:r,top:r+s,center:r+s/2}}function No(i,e,t){let n=Jv(i);if((jv(i[10])||i[10]&1)&&e&&t){let s=Math.floor(i[3]),r=Math.floor(i[4]),{width:o,height:a}=e.heights;if(s>=0&&r>=0&&s<o&&r<a){let l=e.height_offset+t[r*o+s]*e.height_scale;n[1]=i[10]&1?Math.max(n[1],l+1.5):l+.04}}return n}function op(i){return i&1024?i&2048?"cloaked, detected":"cloaked":""}function ap(i){return i&1?"airborne glyph \xB7 no ground placement footprint":i&512?"unbuildable ground detail \xB7 blocks placement, not walking":i&64?"lowered depot active/unknown \xB7 passability not assumed":i&32?i&256?"completed tumor \xB7 ground growth, pass-through state hint":"inactive lowered depot \xB7 ground hatch, pass-through state hint":i&256?"tumor construction/readiness unknown \xB7 not marked pass-through":i&128?"uprooted crawler \xB7 mobile glyph, not a fixed building footprint":i&2&&!(i&4)?"burrowed ground patch \xB7 translucent type silhouette when available \xB7 not a collision guarantee":""}function Zl(i,e,t){return i&1?2:i&512?10:i&256?11:i&96?i&32?7:12:i&2&&!(i&260)?8:i&128?0:t?.[1]==="townhall"?9:t?.[1]==="clipped"?6:i&8?3:i&16&&!e?4:i&4?1:e?i&1?2:0:5}function lp(i,e){let t=new Map(e.map(s=>[s[0],s])),n=i.map(s=>{let r=t.get(s[0]);return!r||s[1]!==r[1]||s[2]!==r[2]||!Kh(s[10],r[10])||Math.hypot(s[3]-r[3],s[4]-r[4],s[5]-r[5])>8?[s,null]:[s,r]});return{pairs:n,out:n.map(([s,r])=>r?[...s]:s)}}function cp(i,e){let{pairs:t,out:n}=i;for(let s=0;s<t.length;s++){let[r,o]=t[s];if(o){let a=n[s];a[3]=r[3]+(o[3]-r[3])*e,a[4]=r[4]+(o[4]-r[4])*e,a[5]=r[5]+(o[5]-r[5])*e}}return n}function hp(i,e,t,n){let{width:s,height:r}=t.heights,[o,a]=[e[2]/2,e[3]/2],l=[];for(let y=Math.round(i[4]-a);y<i[4]+a;y++)for(let p=Math.round(i[3]-o);p<i[3]+o;p++){let g=p+.5-i[3],b=y+.5-i[4];!(e[1]==="clipped"&&Math.abs(g)>o-1&&Math.abs(b)>a-1)&&p>=0&&y>=0&&p<s&&y<r&&l.push([g,b,n[y*s+p]*t.height_scale])}if(e[4]||l.length<4)return null;let c=l.reduce((y,p)=>y+p[2],0)/l.length,h=y=>l.reduce((p,g)=>p+g[y]*(g[2]-c),0)/Math.max(1e-6,l.reduce((p,g)=>p+g[y]**2,0)),u=[h(0),h(1)],d=l.map(([y,p,g])=>g-c-y*u[0]-p*u[1]),f=d.every(y=>Math.abs(y)<Lo/2),m=Math.max(0,Math.max(...d)-.1);return f&&Math.hypot(...u)>.03?[...u,c+m]:null}function up(i,e,t,n,s){let r=(M,E)=>s+i[E*e+M]*n,o=(M,E)=>M>=0&&E>=0&&M<e&&E<t,a=e+1,l=new Float32Array(a*(t+1)*2),c=new Map,h=[[0,1,-1,0,0,0],[0,-1,-1,-1,0,-1],[1,0,0,-1,0,0],[-1,0,-1,-1,-1,0]];for(let M=0;M<=t;M++)for(let E=0;E<=e;E++){let _=M*a+E;if(l[_*2]=E,l[_*2+1]=M,E===0||M===0||E===e||M===t)continue;let w=[];for(let[N,R,C,O,P,U]of h)Math.abs(r(E+C,M+O)-r(E+P,M+U))>Lo&&w.push((M+R)*a+E+N);w.length===2&&c.set(_,w)}for(let M=0;M<3;M++){let E=[];for(let[w,[N,R]]of c)for(let C of[0,1]){let O=C?Math.floor(w/a):w%a,P=l[w*2+C]*.4+(l[N*2+C]+l[R*2+C])*.3;E.push(Math.max(O-.4,Math.min(O+.4,P)))}let _=0;for(let w of c.keys())l[w*2]=E[_++],l[w*2+1]=E[_++]}let u=new Float32Array(e*t*12),d=[[0,0,0],[-1,0,1],[-1,-1,2],[0,-1,3]];for(let M=0;M<=t;M++)for(let E=0;E<=e;E++){let _=[];for(let[O,P,U]of d)if(o(E+O,M+P)){let X=(M+P)*e+E+O;_.push({dx:O,dy:P,h:r(E+O,M+P),at:X*4+U})}_.sort((O,P)=>P.h-O.h);let w=[];for(let O of _){let P=w.at(-1);P&&P.at(-1).h-O.h<=Lo?P.push(O):w.push([O])}let N=M*a+E,R=(O,P)=>O.reduce((U,X)=>U+X[P]+.5,0)/O.length,C=w[0].reduce((O,P)=>O+P.h,0)/w[0].length;for(let O of w){let P=O.reduce((G,Z)=>G+Z.h,0)/O.length,U=l[N*2],X=l[N*2+1];if(O!==w[0]&&_.length===4){let G=R(O,"dx")-R(w[0],"dx"),Z=R(O,"dy")-R(w[0],"dy"),W=c.get(N);if(W){let ge=l[W[1]*2]-l[W[0]*2],ve=l[W[1]*2+1]-l[W[0]*2+1],Re=-ve*G+ge*Z<0?-1:1;G=-ve*Re,Z=ge*Re}let V=Math.hypot(G,Z),ee=Math.min(.45,(C-P)*.17);V>1e-6&&(U+=G/V*ee,X+=Z/V*ee)}for(let G of O)u[G.at*3]=U,u[G.at*3+1]=X,u[G.at*3+2]=P}}let f=(M,E,_,w,N,R)=>Math.abs(u[(M*4+_)*3+2]-u[(E*4+w)*3+2])>.01||Math.abs(u[(M*4+R)*3+2]-u[(E*4+N)*3+2])>.01,m=e*t;for(let M=0;M<t;M++){let E=M*e;for(let _=0;_<e;_++){let w=E+_;_+1<e&&f(w,w+1,1,0,3,2)&&m++,M+1<t&&f(w,w+e,2,1,0,3)&&m++}}let y=new Uint32Array(e*t),p=new Float32Array(m*18),g=new Float32Array(m*12),b=0,A=0,x=(M,E)=>{let _=(M*4+E)*3;p[b++]=u[_],p[b++]=u[_+2],p[b++]=-u[_+1];let w=M%e,N=(M-w)/e;g[A++]=w+(E===1||E===2?1:0),g[A++]=N+(E>1?1:0)},S=(M,E,_,w,N,R,C,O)=>{x(M,E),x(_,w),x(N,R),x(M,E),x(N,R),x(C,O)};for(let M=0;M<t;M++){let E=M*e;for(let _=0;_<e;_++){let w=E+_;y[w]=b,S(w,0,w,1,w,2,w,3),_+1<e&&f(w,w+1,1,0,3,2)&&S(w,1,w+1,0,w+1,3,w,2),M+1<t&&f(w,w+e,2,1,0,3)&&S(w,2,w+e,1,w+e,0,w,3)}}return{positions:p,cells:g,topOffsets:y}}function dp(i,e,t,n){let s=Math.max(12,i)*1.3,r=Math.min(e,t/Math.max(.2,n))/s;return Math.min(20,Math.max(.35,r))}var fp=220,pp=i=>Number.isFinite(i?.[11])&&i[11]>=0?i[11]:null,mp=(i,e)=>i&&e&&i[1]===e[1]&&i[2]===e[2]&&Kh(i[10],e[10])&&Math.hypot(i[3]-e[3],i[4]-e[4],i[5]-e[5])<=8,Jl=class{constructor(){this.reset()}reset(){this.last=null,this.rows=new Map,this.pulses=new Map}strength(e,t){let n=this.pulses.get(e);return n===void 0?0:Math.max(0,Math.min(1,1-(t-n)/fp))}update(e,t,n,s){for(let[f,m]of this.pulses)t-m>=fp&&this.pulses.delete(f);let r=this.last,o=e.state,a=r&&(r.paused!==o.paused||r.speed!==o.speed);if(r&&r.session===e.session_id&&r.frame===e.frame_id&&r.loop===e.game_loop&&!a)return;let l=new Map(e.units.map(f=>[f[0],f])),c=e.received??t,h=r?c-r.received:1/0,u=r?e.game_loop-r.loop:0;if(!(r&&r.session===e.session_id&&!a&&e.frame_id>r.frame&&u>0&&u<=64&&h>0&&h<=250))this.pulses.clear();else{for(let f of this.pulses.keys())mp(this.rows.get(f),l.get(f))||this.pulses.delete(f);for(let f of l.values()){if(!s.has(f[2])||!n.has(f[1])||f[8]===0)continue;let m=this.rows.get(f[0]);if(!mp(m,f))continue;let y=pp(m),p=pp(f);y!==null&&p!==null&&p>y+.05&&this.pulses.set(f[0],t)}}this.rows=l,this.last={session:e.session_id,frame:e.frame_id,loop:e.game_loop,received:c,paused:o.paused,speed:o.speed}}};var $i=[-.55,.8,.25],eb=i=>Math.max(0,Math.min(1,i));function tb(i,e){let t=new Uint32Array(256),n=0;for(let r=0;r<i.length;r++)e[r]&&(t[i[r]]++,n++);let s=r=>{let o=0;for(let a=0;a<256;a++)if(o+=t[a],o>n*r)return a;return 255};return n?[s(.03),s(.97)]:[0,255]}function gp(i,e,t,n,s){if(!Number.isInteger(i)||!Number.isInteger(e)||i<1||e<1||i>1024||e>1024||t.length!==i*e||n.length!==i*e)throw new Error("Invalid terrain shade grids");let r=Math.max(1,Math.min(3,Math.floor(768/Math.max(i,e)))),o=i*r,a=e*r,l=i-1,c=e-1,[h,u]=tb(t,n),d=u>h?u-h:0,[f,m,y]=$i,p=Math.hypot(f,y),g=m/p,b=f/p,A=-y/p,x=new Float64Array(12),S=new Float64Array(12),M=new Float64Array(12),E=0;for(let C=.35;C<4.2;C+=.35)x[E]=b*C,S[E]=A*C,M[E]=C*g,E++;let _=new Float64Array(8),w=new Float64Array(8);for(let C=0;C<8;C++){let O=C*Math.PI/4;_[C]=Math.cos(O),w[C]=Math.sin(O)}let N=new Uint8Array(o*a*4),R=1/r;for(let C=0;C<a;C++){let O=(C+.5)*R,U=(O<0?0:O>c?c:O|0)*i,X=C*o;for(let G=0;G<o;G++){let Z=(G+.5)*R,W=Z<0?0:Z>l?l:Z|0,V=U+W,ee=t[V],ge=0;for(let L=0;L<E;L++){let le=Z+x[L],F=O+S[L],H=le<0?0:le>=i?l:le|0,Q=F<0?0:F>=e?c:F|0,ue=(t[Q*i+H]-ee)*s-M[L];if(ue>0){let D=ue>=.5?1:ue*2;if(D>ge&&(ge=D,ge>=1))break}}let ve=0,Re=0,Le=n[V]?2:0;for(let L=0;L<8;L++){let le=_[L],F=w[L],H=Z+le*.6,Q=O+F*.6,ue=H<0?0:H>=i?l:H|0,D=Q<0?0:Q>=e?c:Q|0,z=(t[D*i+ue]-ee)*s;if(z>.6)ve+=(z>=2?1:(z-.6)/1.4)*.0625;else if(z<-.8){let J=Math.min(-z-.8,1);J>Re&&(Re=J)}H=Z+le*1.3,Q=O+F*1.3,ue=H<0?0:H>=i?l:H|0,D=Q<0?0:Q>=e?c:Q|0,z=(t[D*i+ue]-ee)*s,z>.6&&(ve+=(z>=2?1:(z-.6)/1.4)*.0625),H=Z+le*.5,Q=O+F*.5,ue=H<0?0:H>=i?l:H|0,D=Q<0?0:Q>=e?c:Q|0,n[D*i+ue]&&Le++,H=Z+le,Q=O+F,ue=H<0?0:H>=i?l:H|0,D=Q<0?0:Q>=e?c:Q|0,n[D*i+ue]&&Le++}let Fe=(X+G)*4,re=Math.min(ve,.6);N[Fe]=Math.round(255*(1-.5*ge)*(1-.9*re)),N[Fe+1]=Math.round(255*Re),N[Fe+2]=Math.round(255*(d>0?eb((ee-h)/d):.5)),N[Fe+3]=Math.round(255*Le/18)}}return{data:N,width:o,height:a,floor:h}}var _p=new xe($i[0],$i[2]).normalize(),Zh=`vec2(${_p.x.toFixed(4)},${_p.y.toFixed(4)})`,nb=`
varying vec2 decalLocal; varying vec2 decalRound; varying vec2 decalSeed;
float decalHash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float decalNoise(vec2 p){
vec2 i=floor(p); vec2 f=fract(p); f=f*f*(3.-2.*f);
return mix(mix(decalHash(i),decalHash(i+vec2(1.,0.)),f.x),
mix(decalHash(i+vec2(0.,1.)),decalHash(i+vec2(1.,1.)),f.x),f.y); }
float decalLine(float distance,float width){
float aa=max(fwidth(distance),1e-4); return 1.-smoothstep(width-aa,width+aa,distance); }
// Churned rim around a hollow, shared by lighting samples.
float dirtHeight(vec2 q){
float r=length(q); float lumps=decalNoise(q*4.5+decalSeed);
return exp(-pow((r-1.2)/.3,2.))*(.45+.9*lumps)+.25*decalNoise(q*11.+decalSeed); }
float tumorRadius(vec2 q){
float a=atan(q.y,q.x)+decalSeed.x;
return length(q)/(1.+.13*sin(a*5.)+.06*sin(a*11.+2.)); }
float tumorHeight(vec2 q){
float r=tumorRadius(q); return .9*exp(-r*r*2.2)+.16*decalNoise(q*6.+decalSeed); }
`,xp=i=>`
vec2 p=decalLocal; vec2 a=abs(p); float edge=max(a.x,a.y);
vec2 side=a.x>a.y?vec2(sign(p.x),0.):vec2(0.,sign(p.y));
vec3 steel=vec3(.17,.20,.24);
float grain=.9+.2*decalNoise(p*9.+decalSeed);
vec3 rim=${i};
rim*=1.+.45*dot(side,${Zh});
// Sunken doors: the sunny walls throw a shadow onto them.
float shade=mix(.35,1.,smoothstep(0.,.24,p.x+.80))*mix(.6,1.,smoothstep(0.,.14,.80-p.y));
vec3 door=mix(steel*.55,team*.44,.88)*shade;
door*=1.-.45*decalLine(abs(a.y-.27),.022);
door=mix(door,steel*1.5*shade,decalLine(abs(a.x-.40),.045)*.55);
door=mix(door,vec3(.012,.015,.02),decalLine(a.x,.045));
paint=mix(door,rim,step(.80,edge))*grain;
paint=mix(paint,vec3(.012,.015,.02),max(decalLine(abs(edge-.80),.022),step(.965,edge)));
cover=1.;`,ib={hatch:xp("mix(steel*1.25,vec3(.62,.36,.05),step(.60,min(a.x,a.y)))"),hatchActive:xp("vec3(.72,.40,.05)"),burrow:`
vec2 q=decalRound; float r=length(q); float angle=atan(q.y,q.x);
float ragged=1.72+.5*(decalNoise(q*2.6+decalSeed)-.5);
cover=(1.-smoothstep(ragged-.34,ragged,r))*.95;
float relief=dirtHeight(q)-dirtHeight(q+${Zh}*.09);
paint=mix(vec3(.022,.017,.014),vec3(.135,.098,.066),smoothstep(.45,1.2,r));
paint*=clamp(1.+2.6*relief,.35,2.1);
float crack=abs(fract(angle*1.114+.35*decalNoise(q*3.+decalSeed))-.5)*r;
paint*=1.-.6*decalLine(crack,.035)*smoothstep(.75,1.05,r);
float arc=decalLine(abs(r-1.02),.055)*smoothstep(-.55,-.25,cos(angle*4.));
paint=mix(paint,team*.9,arc*.95); glow=team*arc*.22; cover=max(cover,arc*.95);`,tumor:`
vec2 q=decalRound; float r=tumorRadius(q);
cover=1.-smoothstep(1.16,1.28,r);
float relief=tumorHeight(q)-tumorHeight(q+${Zh}*.12);
float veins=abs(sin((atan(q.y,q.x)+decalSeed.x)*2.5+1.2*decalNoise(q*2.+decalSeed)));
paint=mix(vec3(.20,.06,.15),vec3(.055,.016,.06),smoothstep(.2,1.15,r));
paint*=clamp(1.+2.2*relief,.4,2.);
float vein=decalLine(veins*max(r,.2),.10)*smoothstep(.34,.5,r)*(1.-smoothstep(.95,1.1,r));
float ring=decalLine(abs(r-1.05),.06);
paint=mix(paint,team*.9,max(vein,ring)*.92); glow=team*max(vein,ring)*.2;
float core=1.-smoothstep(.26,.36,r);
paint=mix(paint,vec3(.75,.16,.55),core); glow+=vec3(.55,.10,.38)*(1.-smoothstep(.0,.55,r))*.8;`,slab:`
vec2 p=decalLocal; float edge=max(abs(p.x),abs(p.y));
paint=vec3(.115,.125,.125)*(.75+.5*decalNoise(p*7.+decalSeed));
float stripe=abs(fract((p.x+p.y)*1.5)-.5);
paint*=1.-.35*decalLine(stripe,.09);
float border=decalLine(abs(edge-.92),.035);
paint=mix(paint,vec3(.26,.28,.28),border*.7);
cover=mix(.46,.8,border);`};function yp(i){let e={burrow:2,tumor:1.45}[i]||1,t=new bi(e*2,e*2);return t.rotateX(-Math.PI/2),t}function vp(i){let e=ib[i];if(!e)throw new Error(`Unknown ground decal: ${i}`);let t=new Mi({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:0,polygonOffsetUnits:{slab:-3500,burrow:-1700,tumor:-1700}[i]||0});return t.onBeforeCompile=n=>{n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
varying vec2 decalLocal; varying vec2 decalRound; varying vec2 decalSeed;`).replace("#include <project_vertex>",`#include <project_vertex>
decalLocal=position.xz;
// Unrotated offset, so painted lighting always matches the sun.
decalRound=(mat3(instanceMatrix)*position).xz/length(instanceMatrix[0].xz);
decalSeed=fract(instanceMatrix[3].xz*vec2(.137,.291))*40.;`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>${nb}`).replace("#include <color_fragment>",`vec3 team=vColor.rgb; vec3 paint=vec3(0.); vec3 glow=vec3(0.); float cover=1.;
${e}
diffuseColor=vec4(paint,cover*opacity);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
totalEmissiveRadiance+=glow;`)},t.customProgramCacheKey=()=>`sc2-ground-decal-${i}-v1`,t}function vr(i,e,t){let n=Math.imul(i,374761393)^Math.imul(e,668265263)^t;return n=Math.imul(n^n>>>13,1274126177),((n^n>>>16)>>>0)/4294967295}function jl(i,e,t){let n=Math.floor(i),s=Math.floor(e),r=i-n,o=e-s,a=r*r*(3-2*r),l=o*o*(3-2*o),c=vr(n,s,t),h=vr(n+1,s,t),u=vr(n,s+1,t),d=vr(n+1,s+1,t);return(c+(h-c)*a)*(1-l)+(u+(d-u)*a)*l}var Jh=i=>Math.round(Math.max(0,Math.min(1,i))*255);function bp(i,e,t,n,s=[0,0,i,e]){if(!Number.isInteger(i)||!Number.isInteger(e)||i<1||e<1||i>1024||e>1024||t.length!==i*e||n.length!==i*e)throw new Error("Invalid backdrop grids");if(!Array.isArray(s)||s.length!==4||!s.every(Number.isFinite))throw new Error("Invalid playable bounds");let r=new Uint32Array(256),o=0;for(let x=0;x<t.length;x++)n[x]&&(r[t[x]]++,o++);let a=Math.max(1,Math.ceil(o*.05)),l=0,c=0;for(;c<255&&(l+=r[c],!(l>=a));c++);o||(c=0);let[h,u,d,f]=s,m=new Uint8Array(i*e),y=new Uint32Array(i*e),p=0,g=0,b=(x,S)=>x<h||S<u||x>=d||S>=f;function A(x,S){let M=S*i+x;!m[M]&&!n[M]&&(b(x,S)||t[M]<c-8)&&(m[M]=255,y[g++]=M)}for(let x=0;x<e;x++)for(let S=0;S<i;S++)(S===0||x===0||S===i-1||x===e-1||b(S,x))&&A(S,x);for(;p<g;){let x=y[p++],S=x%i,M=Math.floor(x/i);S>0&&A(S-1,M),S+1<i&&A(S+1,M),M>0&&A(S,M-1),M+1<e&&A(S,M+1)}return m}function Mp(i,e,t,n=512,s=null){if(!Number.isInteger(i)||!Number.isInteger(e)||i<1||e<1||i>1024||e>1024||t.length!==i*e)throw new Error("Invalid ground grid");if(!Number.isInteger(n)||n<2||n>1024)throw new Error("Invalid ground texture size");if(s&&s.length!==i*e)throw new Error("Invalid backdrop mask");let r=Math.imul(i,73856093)^Math.imul(e,19349663);for(let a of t)r=Math.imul(r^a,16777619);let o=new Uint8Array(n*n*4);for(let a=0;a<n;a++)for(let l=0;l<n;l++){let c=(l+.5)*i/n,h=(a+.5)*e/n,u=jl(c*.075,h*.075,r),d=jl(c*.29,h*.29,r^22700),f=jl(c*.9,h*.9,r^6142),m=vr(l,a,r^14282),y=vr(l,a,r^29361),p=(a*n+l)*4;o[p]=Jh(.5+(u-.5)*.95+(d-.5)*.55+(f-.5)*.2),o[p+1]=Jh(.5+(m-.5)*.65+(y>.994?.28:y<.008?-.3:0)),o[p+2]=Jh(jl(c*.11+31,h*.11+7,r^16164));let g=Math.min(e-1,Math.floor(h))*i+Math.min(i-1,Math.floor(c));o[p+3]=s?255-s[g]:255}return{data:o,width:n,height:n}}function jh(i=8192){let e=new Kt({color:8315557,side:qt,depthWrite:!1}),t=new qe("#283746");e.onBeforeCompile=s=>{s.uniforms.healthEmpty={value:t},s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
varying float healthX;
varying float healthFraction;`).replace("#include <begin_vertex>",`#include <begin_vertex>
healthX=position.x+.5;
healthFraction=instanceColor.r;`),s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 healthEmpty;
varying float healthX;
varying float healthFraction;`).replace("#include <color_fragment>","diffuseColor.rgb=mix(healthEmpty,diffuseColor.rgb,step(healthX,healthFraction));")},e.customProgramCacheKey=()=>"health-fill-and-track-v1";let n=new rn(new bi(1,.14),e,i);return n.name="Health bars",n.frustumCulled=!1,n.count=0,n.instanceMatrix.setUsage(Bn),n.instanceColor=new sn(new Float32Array(i*3),3).setUsage(Bn),n}function Sp(i,e,t,n,s,r,o,a){let l=t[8];if(!Number.isFinite(l)||l<0||l>1)return!1;let c=Math.max(1,t[6]*2)*r;return a.position.set(n[0],n[1]+s+.7,n[2]),a.quaternion.copy(o),a.scale.set(c,1,1),a.updateMatrix(),i.setMatrixAt(e,a.matrix),i.instanceColor.setXYZ(e,l,0,0),!0}function wp(i,e){i&&(i.clearUpdateRanges(),e>0&&(i.addUpdateRange(0,e*i.itemSize),i.needsUpdate=!0))}function vs(i,e){i.count=e,i.visible=e>0,wp(i.instanceMatrix,e),wp(i.instanceColor,e)}function Tp(i,e){let t=o=>Math.round(o*1024)+8192&16383,n=new Map,s=new Array(i.length/3);for(let o=0;o<s.length;o++){let a=o*3,l=(t(i[a])*16384+t(i[a+1]))*16384+t(i[a+2]),c=n.get(l);c||(c=[],n.set(l,c)),s[o]=c;let[h,u,d]=[e[a],e[a+1],e[a+2]];c.some(f=>f[0]*h+f[1]*u+f[2]*d>.999)||c.push([h,u,d])}for(let o of n.values()){let[a,l,c]=[0,0,0];for(let u of o)a+=u[0],l+=u[1],c+=u[2];let h=Math.hypot(a,l,c)||1;o.mean=[a/h,l/h,c/h]}let r=new Float32Array(i.length);for(let o=0;o<s.length;o++)r.set(s[o].mean,o*3);return r}function Ep(){return new Zt({side:ln,uniforms:{viewport:{value:new xe(1,1)},width:{value:1}},vertexShader:`attribute vec3 outlineNormal;
uniform vec2 viewport; uniform float width; varying vec3 ink;
void main(){
mat4 toClip=projectionMatrix*modelViewMatrix*instanceMatrix;
vec4 clip=toClip*vec4(position,1.);
vec2 push=(toClip*vec4(outlineNormal,0.)).xy*viewport;
clip.xy+=push/max(length(push),1e-5)*width*2./viewport*clip.w;
gl_Position=clip;
ink=mix(vec3(.012,.016,.024),instanceColor,.10); }`,fragmentShader:`varying vec3 ink;
void main(){ gl_FragColor=vec4(ink,1.);
#include <colorspace_fragment>
}`})}function Ap(i,e=1){return Math.max(.5,Math.min(1.7,i*.055))*Math.max(1,e)}function Qh(i,e){let t=new rn(i.geometry,e,i.instanceMatrix.count);return t.name=`${i.name}_outline`,t.instanceMatrix=i.instanceMatrix,t.instanceColor=i.instanceColor,t.frustumCulled=!1,t.count=0,t}function Rp(i){return i?.container_tag?[]:(i?.orders||[]).slice(0,1)}function Ip(i,e){if(i.target_tag){let n=e.get(i.target_tag);return n?{x:n[3],y:n[4],z:n[5]}:null}let t=i.target_position;return t&&Number.isFinite(t.x)&&Number.isFinite(t.y)?t:null}function Pp(i,e,t){if(Number.isFinite(i.z))return i.z;let{width:n,height:s}=e.heights,r=Math.floor(i.x),o=Math.floor(i.y);return r<0||o<0||r>=n||o>=s?null:e.height_offset+e.height_scale*t[o*n+r]}function Ql(i,e,t){return i&&i.z>=-1&&i.z<=1&&i.x>=0&&i.y>=0&&i.x<=e&&i.y<=t}function Lp(i,e,t,n){if(![i.x,i.y,e.x,e.y,t,n].every(Number.isFinite))return null;let s=e.x-i.x,r=e.y-i.y,o=0,a=1;for(let[l,c]of[[-s,i.x],[s,t-i.x],[-r,i.y],[r,n-i.y]]){if(l===0){if(c<0)return null;continue}let h=c/l;if(l<0?o=Math.max(o,h):a=Math.min(a,h),o>a)return null}return{a:{x:i.x+o*s,y:i.y+o*r},b:{x:i.x+a*s,y:i.y+a*r}}}var Cp=(i,e)=>i.x<e.x+e.width&&i.x+i.width>e.x&&i.y<e.y+e.height&&i.y+i.height>e.y;function Np(i,e,t,n,s,r=[],o={x:10,y:10}){let l=Math.max(18,o.x+12),c=Math.max(18,o.y+12);if(!Ql(i,n,s)||e>n-16)return null;for(let h of[...new Set([Math.min(t,s-16),220,150])])if(!(h>t||h>s-16||h<120))for(let[u,d]of[[i.x+l,i.y-h/2],[i.x-e-l,i.y-h/2],[i.x-e/2,i.y-h-c],[i.x-e/2,i.y+c]]){let f={x:Math.max(8,Math.min(n-e-8,u)),y:Math.max(8,Math.min(s-h-8,d)),width:e,height:h},m={x:i.x-o.x,y:i.y-o.y,width:o.x*2,height:o.y*2};if(!Cp(f,m)&&!r.some(y=>Cp(f,y)))return f}return null}function Up(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,l=new Et,c=0;for(let h=0;h<i.length;++h){let u=i[h],d=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let f in u.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;r[f]===void 0&&(r[f]=[]),r[f].push(u.attributes[f]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let f in u.morphAttributes){if(!s.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[f]===void 0&&(o[f]=[]),o[f].push(u.morphAttributes[f])}if(e){let f;if(t)f=u.index.count;else if(u.attributes.position!==void 0)f=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,h),c+=f}}if(t){let h=0,u=[];for(let d=0;d<i.length;++d){let f=i[d].index;for(let m=0;m<f.count;++m)u.push(f.getX(m)+h);h+=i[d].attributes.position.count}l.setIndex(u)}for(let h in r){let u=Dp(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){let f=[];for(let y=0;y<o[h].length;++y)f.push(o[h][y][d]);let m=Dp(f);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(m)}}}return l}function Dp(i){let e,t,n,s=-1,r=0;for(let c=0;c<i.length;++c){let h=i[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let o=new e(r),a=new Nt(o,t,n),l=0;for(let c=0;c<i.length;++c){let h=i[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let d=0,f=h.count;d<f;d++)for(let m=0;m<t;m++){let y=h.getComponent(d,m);a.setComponent(d+u,m,y)}}else o.set(h.array,l);l+=h.count*t}return s!==void 0&&(a.gpuType=s),a}function eu(i,e){if(e===Mh)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===mr||e===Eo){let t=i.getIndex();if(t===null){let r=[],o=i.getAttribute("position");if(o!==void 0){for(let a=0;a<o.count;a++)r.push(a);i.setIndex(r),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===mr)for(let r=1;r<=n;r++)s.push(t.getX(0)),s.push(t.getX(r)),s.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(s.push(t.getX(r)),s.push(t.getX(r+1)),s.push(t.getX(r+2))):(s.push(t.getX(r+2)),s.push(t.getX(r+1)),s.push(t.getX(r)));return s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),i.setIndex(s),i.clearGroups(),i}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}function Fp(i){let e=new Map,t=new Map,n=i.clone();return Op(i,n,function(s,r){e.set(r,s),t.set(s,r)}),n.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,o=e.get(s),a=o.skeleton.bones;r.skeleton=o.skeleton.clone(),r.bindMatrix.copy(o.bindMatrix),r.skeleton.bones=a.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),n}function Op(i,e,t){t(i,e);for(let n=0;n<i.children.length;n++)Op(i.children[n],e.children[n],t)}var ec=class extends ai{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new au(t)}),this.register(function(t){return new lu(t)}),this.register(function(t){return new _u(t)}),this.register(function(t){return new xu(t)}),this.register(function(t){return new yu(t)}),this.register(function(t){return new hu(t)}),this.register(function(t){return new uu(t)}),this.register(function(t){return new du(t)}),this.register(function(t){return new fu(t)}),this.register(function(t){return new ou(t)}),this.register(function(t){return new pu(t)}),this.register(function(t){return new cu(t)}),this.register(function(t){return new gu(t)}),this.register(function(t){return new mu(t)}),this.register(function(t){return new su(t)}),this.register(function(t){return new tc(t,lt.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new tc(t,lt.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new vu(t)})}load(e,t,n,s){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let c=Ai.extractUrlBase(e);o=Ai.resolveURL(c,this.path)}else o=Ai.extractUrlBase(e);this.manager.itemStart(e);let a=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new or(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,o,function(h){t(h),r.manager.itemEnd(e)},a)}catch(h){a(h)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,o={},a={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===Vp){try{o[lt.KHR_BINARY_GLTF]=new bu(e)}catch(u){s&&s(u);return}r=JSON.parse(o[lt.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new Cu(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[u.name]=u,o[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],d=r.extensionsRequired||[];switch(u){case lt.KHR_MATERIALS_UNLIT:o[u]=new ru;break;case lt.KHR_DRACO_MESH_COMPRESSION:o[u]=new Mu(r,this.dracoLoader);break;case lt.KHR_TEXTURE_TRANSFORM:o[u]=new Su;break;case lt.KHR_MESH_QUANTIZATION:o[u]=new wu;break;default:d.indexOf(u)>=0&&a[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(o),c.setPlugins(a),c.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function sb(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}function Gt(i,e,t){let n=i.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var lt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},su=class{constructor(e){this.parser=e,this.name=lt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new qe(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],xn);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new ds(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new fo(h),c.distance=u;break;case"spot":c=new uo(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),fi(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return n._getNodeRef(t.cache,a,l)})}},ru=class{constructor(){this.name=lt.KHR_MATERIALS_UNLIT}getMaterialType(){return Kt}extendParams(e,t,n){let s=[];e.color=new qe(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],xn),e.opacity=o[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,Yt))}return Promise.all(s)}},ou=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},au=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Mn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(s.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new xe(r,r)}return Promise.all(s)}},lu=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_DISPERSION}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Mn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},cu=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Mn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(s)}},hu=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_SHEEN}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Mn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(t.sheenColor=new qe(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],xn)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,Yt)),n.sheenRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(s)}},uu=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Mn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&s.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(s)}},du=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_VOLUME}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Mn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new qe().setRGB(r[0],r[1],r[2],xn),Promise.all(s)}},fu=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_IOR}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Mn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},pu=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_SPECULAR}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Mn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new qe().setRGB(r[0],r[1],r[2],xn),n.specularColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,Yt)),Promise.all(s)}},mu=class{constructor(e){this.parser=e,this.name=lt.EXT_MATERIALS_BUMP}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Mn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&s.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(s)}},gu=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return Gt(this.parser,e,this.name)!==null?Mn:null}extendMaterialParams(e,t){let n=Gt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&s.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(s)}},_u=class{constructor(e){this.parser=e,this.name=lt.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},xu=class{constructor(e){this.parser=e,this.name=lt.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},yu=class{constructor(e){this.parser=e,this.name=lt.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},tc=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let l=s.byteOffset||0,c=s.byteLength||0,h=s.count,u=s.byteStride,d=new Uint8Array(a,l,c);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(h,u,d,s.mode,s.filter).then(function(f){return f.buffer}):o.ready.then(function(){let f=new ArrayBuffer(h*u);return o.decodeGltfBuffer(new Uint8Array(f),h,u,d,s.mode,s.filter),f})})}else return null}},vu=class{constructor(e){this.name=lt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let c of s.primitives)if(c.mode!==kn.TRIANGLES&&c.mode!==kn.TRIANGLE_STRIP&&c.mode!==kn.TRIANGLE_FAN&&c.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],l={};for(let c in o)a.push(this.parser.getDependency("accessor",o[c]).then(h=>(l[c]=h,l[c])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],d=c[0].count,f=[];for(let m of u){let y=new et,p=new B,g=new dn,b=new B(1,1,1),A=new rn(m.geometry,m.material,d);for(let S=0;S<d;S++)l.TRANSLATION&&p.fromBufferAttribute(l.TRANSLATION,S),l.ROTATION&&g.fromBufferAttribute(l.ROTATION,S),l.SCALE&&b.fromBufferAttribute(l.SCALE,S),A.setMatrixAt(S,y.compose(p,g,b));let x=null;for(let S in l)if(S==="_COLOR_0"){let M=l[S];A.instanceColor=new sn(M.array,M.itemSize,M.normalized)}else if(S!=="TRANSLATION"&&S!=="ROTATION"&&S!=="SCALE"){if(x===null){let E=A.geometry;x=new Et,x.name=E.name;for(let _ in E.attributes)x.setAttribute(_,E.attributes[_]);for(let _ in E.morphAttributes)x.morphAttributes[_]=E.morphAttributes[_];E.index!==null&&x.setIndex(E.index),x.morphTargetsRelative=E.morphTargetsRelative;for(let _ of E.groups)x.addGroup(_.start,_.count,_.materialIndex);E.boundingBox!==null&&(x.boundingBox=E.boundingBox.clone()),E.boundingSphere!==null&&(x.boundingSphere=E.boundingSphere.clone()),x.drawRange.start=E.drawRange.start,x.drawRange.count=E.drawRange.count,x.userData=Object.assign({},E.userData),A.geometry=x}let M=l[S];x.setAttribute(S,new sn(M.array,M.itemSize,M.normalized))}Dt.prototype.copy.call(A,m),this.parser.assignFinalMaterial(A),f.push(A)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}},Vp="glTF",Do=12,Bp={JSON:1313821514,BIN:5130562},bu=class{constructor(e){this.name=lt.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Do),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Vp)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-Do,r=new DataView(e,Do),o=0;for(;o<s;){let a=r.getUint32(o,!0);o+=4;let l=r.getUint32(o,!0);if(o+=4,l===Bp.JSON){let c=new Uint8Array(e,Do+o,a);this.content=n.decode(c)}else if(l===Bp.BIN){let c=Do+o;this.body=e.slice(c,c+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Mu=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=lt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},l={},c={};for(let h in o){let u=Eu[h]||h.toLowerCase();a[u]=o[h]}for(let h in e.attributes){let u=Eu[h]||h.toLowerCase();if(o[h]!==void 0){let d=n.accessors[e.attributes[h]],f=br[d.componentType];c[u]=f.name,l[u]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,d){s.decodeDracoFile(h,function(f){for(let m in f.attributes){let y=f.attributes[m],p=l[m];p!==void 0&&(y.normalized=p)}u(f)},a,c,xn,d)})})}},Su=class{constructor(){this.name=lt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),s=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*s,e.offset.x,-e.repeat.x*s,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},wu=class{constructor(){this.name=lt.KHR_MESH_QUANTIZATION}},nc=class extends oi{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let o=0;o!==s;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=a*2,c=a*3,h=s-t,u=(n-t)/h,d=u*u,f=d*u,m=e*c,y=m-c,p=-2*f+3*d,g=f-d,b=1-p,A=g-d+u;for(let x=0;x!==a;x++){let S=o[y+x+a],M=o[y+x+l]*h,E=o[m+x+a],_=o[m+x]*h;r[x]=b*S+A*M+p*E+g*_}return r}},rb=new dn,Tu=class extends nc{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return rb.fromArray(r).normalize().toArray(r),r}},kn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},br={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},kp={9728:kt,9729:Pt,9984:Za,9985:ur,9986:gs,9987:Pn},zp={33071:Fn,33648:zi,10497:ki},tu={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Eu={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Ki={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},ob={CUBICSPLINE:void 0,LINEAR:os,STEP:rs},nu={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function ab(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new hs({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:ci})),i.DefaultMaterial}function bs(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function fi(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function lb(i,e,t){let n=!1,s=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(s=!0),u.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let o=[],a=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(n){let d=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):i.attributes.position;o.push(d)}if(s){let d=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):i.attributes.normal;a.push(d)}if(r){let d=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):i.attributes.color;l.push(d)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],d=c[2];return n&&(i.morphAttributes.position=h),s&&(i.morphAttributes.normal=u),r&&(i.morphAttributes.color=d),i.morphTargetsRelative=!0,i})}function cb(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function hb(i){let e,t=i.extensions&&i.extensions[lt.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+iu(t.attributes):e=i.indices+":"+iu(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+iu(i.targets[n]);return e}function iu(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function Au(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function ub(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var db=new et,Cu=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new sb,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,o=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let l=a.match(/Version\/(\d+)/);s=n&&l?parseInt(l[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&o<98?this.textureLoader=new lo(this.options.manager):this.textureLoader=new mo(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new or(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][s.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:s.asset,parser:n,userData:{}};return bs(r,a,s),fi(a,s),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(let l of a.scenes)l.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let o=t[s].joints;for(let a=0,l=o.length;a<l;a++)e[o[a]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let o=e[s];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(o,a)=>{let l=this.associations.get(o);l!=null&&this.associations.set(a,l);for(let[c,h]of o.children.entries())r(h,a.children[c])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[lt.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,o){n.load(Ai.resolveURL(t.uri,s.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let o=tu[s.type],a=br[s.componentType],l=s.normalized===!0,c=new a(s.count*o);return Promise.resolve(new Nt(c,o,l))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],l=tu[s.type],c=br[s.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,d=s.byteOffset||0,f=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,m=s.normalized===!0,y,p;if(f&&f!==u){let g=Math.floor(d/f),b="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+g+":"+s.count,A=t.cache.get(b);A||(y=new c(a,g*f,s.count*f/h),A=new Ks(y,f/h),t.cache.add(b,A)),p=new Zs(A,l,d%f/h,m)}else a===null?y=new c(s.count*l):y=new c(a,d,s.count*l),p=new Nt(y,l,m);if(s.sparse!==void 0){let g=tu.SCALAR,b=br[s.sparse.indices.componentType],A=s.sparse.indices.byteOffset||0,x=s.sparse.values.byteOffset||0,S=new b(o[1],A,s.sparse.count*g),M=new c(o[2],x,s.sparse.count*l);a!==null&&(p=new Nt(p.array.slice(),p.itemSize,p.normalized)),p.normalized=!1;for(let E=0,_=S.length;E<_;E++){let w=S[E];if(p.setX(w,M[E*l]),l>=2&&p.setY(w,M[E*l+1]),l>=3&&p.setZ(w,M[E*l+2]),l>=4&&p.setW(w,M[E*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}p.normalized=m}return p})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let l=n.manager.getHandler(o.uri);l!==null&&(a=l)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let s=this,r=this.json,o=r.textures[e],a=r.images[t],l=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=o.name||a.name||"",h.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(h.name=a.uri);let d=(r.samplers||{})[o.sampler]||{};return h.magFilter=kp[d.magFilter]||Pt,h.minFilter=kp[d.minFilter]||Pn,h.wrapS=zp[d.wrapS]||ki,h.wrapT=zp[d.wrapT]||ki,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==kt&&h.minFilter!==Pt,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());let o=s.images[e],a=self.URL||self.webkitURL,l=o.uri||"",c=!1;if(o.bufferView!==void 0)l=n.getDependency("bufferView",o.bufferView).then(function(u){c=!0;let d=new Blob([u],{type:o.mimeType});return l=a.createObjectURL(d),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(l).then(function(u){return new Promise(function(d,f){let m=d;t.isImageBitmapLoader===!0&&(m=function(y){let p=new nn(y);p.needsUpdate=!0,d(p)}),t.load(Ai.resolveURL(u,r.path),m,void 0,f)})}).then(function(u){return c===!0&&a.revokeObjectURL(l),fi(u,o),u.userData.mimeType=o.mimeType||ub(o.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),u});return this.sourceCache[e]=h,h}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[lt.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[lt.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let l=r.associations.get(o);o=r.extensions[lt.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,l)}}return s!==void 0&&(o.colorSpace=s),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new er,yn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(a,l)),n=l}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new Qs,yn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(a,l)),n=l}if(s||r||o){let a="ClonedMaterial:"+n.uuid+":";s&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=n.clone(),r&&(l.vertexColors=!0),o&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return hs}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],o,a={},l=r.extensions||{},c=[];if(l[lt.KHR_MATERIALS_UNLIT]){let u=s[lt.KHR_MATERIALS_UNLIT];o=u.getMaterialType(),c.push(u.extendParams(a,r,t))}else{let u=r.pbrMetallicRoughness||{};if(a.color=new qe(1,1,1),a.opacity=1,Array.isArray(u.baseColorFactor)){let d=u.baseColorFactor;a.color.setRGB(d[0],d[1],d[2],xn),a.opacity=d[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(a,"map",u.baseColorTexture,Yt)),a.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,a.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(a,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(a,"roughnessMap",u.metallicRoughnessTexture))),o=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=qt);let h=r.alphaMode||nu.OPAQUE;if(h===nu.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,h===nu.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==Kt&&(c.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new xe(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;a.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&o!==Kt&&(c.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==Kt){let u=r.emissiveFactor;a.emissive=new qe().setRGB(u[0],u[1],u[2],xn)}return r.emissiveTexture!==void 0&&o!==Kt&&c.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,Yt)),Promise.all(c).then(function(){let u=new o(a);return r.name&&(u.name=r.name),fi(u,r),t.associations.set(u,{materials:e}),r.extensions&&bs(s,u,r),u})}createUniqueName(e){let t=It.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(a){return n[lt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(l){return Hp(l,a,t)})}let o=[];for(let a=0,l=e.length;a<l;a++){let c=e[a],h=hb(c),u=s[h];if(u)o.push(u.promise);else{let d;c.extensions&&c.extensions[lt.KHR_DRACO_MESH_COMPRESSION]?d=r(c):d=Hp(new Et,c,t),c.mode===kn.TRIANGLE_STRIP?d=d.then(f=>eu(f,Eo)):c.mode===kn.TRIANGLE_FAN&&(d=d.then(f=>eu(f,mr))),s[h]={primitive:c,promise:d},o.push(d)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let l=0,c=o.length;l<c;l++){let h=o[l].material===void 0?ab(this.cache):this.getDependency("material",o[l].material);a.push(h)}return a.push(t.loadGeometries(o)),Promise.all(a).then(async function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let f=0,m=h.length;f<m;f++){let y=h[f],p=o[f],g,b=c[f];if(p.mode===kn.TRIANGLES||p.mode===kn.TRIANGLE_STRIP||p.mode===kn.TRIANGLE_FAN||p.mode===void 0){let A=r.isSkinnedMesh===!0,x=y.hasAttribute("skinIndex")&&y.hasAttribute("skinWeight");A&&x===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),g=A&&x?new Hr(y,b):new Ht(y,b),g.isSkinnedMesh===!0&&g.normalizeSkinWeights()}else if(p.mode===kn.LINES)g=new Gr(y,b);else if(p.mode===kn.LINE_STRIP)g=new ls(y,b);else if(p.mode===kn.LINE_LOOP)g=new Wr(y,b);else if(p.mode===kn.POINTS)g=new Xr(y,b);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+p.mode);Object.keys(g.geometry.morphAttributes).length>0&&cb(g,r),g.name=t.createUniqueName(r.name||"mesh_"+e),fi(g,r),p.extensions&&bs(s,g,p),t.assignFinalMaterial(g),u.push(g)}for(let f=0,m=u.length;f<m;f++)t.associations.set(u[f],{meshes:e,primitives:f});if(u.length===1)return r.extensions&&bs(s,u[0],r),u[0];let d=new _n;r.extensions&&bs(s,d,r),t.associations.set(d,{meshes:e});for(let f=0,m=u.length;f<m;f++)d.add(u[f]);return d})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new tn(Co.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new li(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),fi(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),o=s,a=[],l=[];for(let c=0,h=o.length;c<h;c++){let u=o[c];if(u){a.push(u);let d=new et;r!==null&&d.fromArray(r.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new Vr(a,l)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,o=[],a=[],l=[],c=[],h=[];for(let u=0,d=s.channels.length;u<d;u++){let f=s.channels[u],m=s.samplers[f.sampler],y=f.target,p=y.node,g=s.parameters!==void 0?s.parameters[m.input]:m.input,b=s.parameters!==void 0?s.parameters[m.output]:m.output;y.node!==void 0&&(o.push(this.getDependency("node",p)),a.push(this.getDependency("accessor",g)),l.push(this.getDependency("accessor",b)),c.push(m),h.push(y))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let d=u[0],f=u[1],m=u[2],y=u[3],p=u[4],g=[];for(let A=0,x=d.length;A<x;A++){let S=d[A],M=f[A],E=m[A],_=y[A],w=p[A];if(S===void 0)continue;S.updateMatrix&&S.updateMatrix();let N=n._createAnimationTracks(S,M,E,_,w);if(N)for(let R=0;R<N.length;R++)g.push(N[R])}let b=new ao(r,void 0,g);return fi(b,s),b})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let l=0,c=s.weights.length;l<c;l++)a.morphTargetInfluences[l]=s.weights[l]}),o})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=s.children||[];for(let c=0,h=a.length;c<h;c++)o.push(n.getDependency("node",a[c]));let l=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(o),l]).then(function(c){let h=c[0],u=c[1],d=c[2];d!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(d,db)});for(let f=0,m=u.length;f<m;f++)h.add(u[f]);if(h.userData.pivot!==void 0&&u.length>0){let f=h.userData.pivot,m=u[0];h.pivot=new B().fromArray(f),h.position.x-=f[0],h.position.y-=f[1],h.position.z-=f[2],m.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?s.createUniqueName(r.name):"",a=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&a.push(l),r.camera!==void 0&&a.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){a.push(c)}),this.nodeCache[e]=Promise.all(a).then(function(c){let h;if(r.isBone===!0?h=new Js:c.length>1?h=new _n:c.length===1?h=c[0]:h=new Dt,h!==c[0])for(let u=0,d=c.length;u<d;u++)h.add(c[u]);if(r.name&&(h.userData.name=r.name,h.name=o),fi(h,r),r.extensions&&bs(n,h,r),r.matrix!==void 0){let u=new et;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!s.associations.has(h))s.associations.set(h,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let u=s.associations.get(h);s.associations.set(h,{...u})}return s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new _n;n.name&&(r.name=s.createUniqueName(n.name)),fi(r,n),n.extensions&&bs(t,r,n);let o=n.nodes||[],a=[];for(let l=0,c=o.length;l<c;l++)a.push(s.getDependency("node",o[l]));return Promise.all(a).then(function(l){for(let h=0,u=l.length;h<u;h++){let d=l[h];d.parent!==null?r.add(Fp(d)):r.add(d)}let c=h=>{let u=new Map;for(let[d,f]of s.associations)(d instanceof yn||d instanceof nn)&&u.set(d,f);return h.traverse(d=>{let f=s.associations.get(d);f!=null&&u.set(d,f)}),u};return s.associations=c(r),r})}_createAnimationTracks(e,t,n,s,r){let o=[],a=e.name?e.name:e.uuid,l=[];function c(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}Ki[r.path]===Ki.weights?(c(e),e.isGroup&&e.children.forEach(c)):l.push(a);let h;switch(Ki[r.path]){case Ki.weights:h=wi;break;case Ki.rotation:h=Ti;break;case Ki.translation:case Ki.scale:h=Gi;break;default:n.itemSize===1?h=wi:h=Gi;break}let u=s.interpolation!==void 0?ob[s.interpolation]:os,d=this._getArrayFromAccessor(n);for(let f=0,m=l.length;f<m;f++){let y=new h(l[f]+"."+Ki[r.path],t.array,d,u);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(y),o.push(y)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Au(t.constructor),s=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof Ti?Tu:nc;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function fb(i,e,t){let n=e.attributes,s=new Rn;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(s.set(new B(l[0],l[1],l[2]),new B(c[0],c[1],c[2])),a.normalized){let h=Au(br[a.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new B,l=new B;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let d=t.json.accessors[u.POSITION],f=d.min,m=d.max;if(f!==void 0&&m!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(m[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(m[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(m[2]))),d.normalized){let y=Au(br[d.componentType]);l.multiplyScalar(y)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(a)}i.boundingBox=s;let o=new $t;s.getCenter(o.center),o.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=o}function Hp(i,e,t){let n=e.attributes,s=[];function r(o,a){return t.getDependency("accessor",o).then(function(l){i.setAttribute(a,l)})}for(let o in n){let a=Eu[o]||o.toLowerCase();a in i.attributes||s.push(r(n[o],a))}if(e.indices!==void 0&&!i.index){let o=t.getDependency("accessor",e.indices).then(function(a){i.setIndex(a)});s.push(o)}return at.workingColorSpace!==xn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${at.workingColorSpace}" not supported.`),fi(i,e),fb(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?lb(i,e.targets,t):i})}var ic=i=>String(i).toLowerCase().replace(/[\s_-]/g,"");function Ms(i){return!!(i&2)&&!(i&1021)}var pb=new Map([["swarmhostmp","SwarmHost"]]),mb=new Map(Object.entries({widowmineburrowed:"WidowMine",zerglingburrowed:"Zergling",roachburrowed:"Roach",droneburrowed:"Drone",banelingburrowed:"Baneling",hydraliskburrowed:"Hydralisk",infestorburrowed:"Infestor",queenburrowed:"Queen",ravagerburrowed:"Ravager",ultraliskburrowed:"Ultralisk",lurkermpburrowed:"Lurker",lurkerburrowed:"Lurker",swarmhostburrowedmp:"SwarmHost",swarmhostburrowed:"SwarmHost"}));function gb(i){return!(i&864)&&(!(i&2)||!!(i&4)||Ms(i))}function _b(i,e){let t=ic(i);if(t.startsWith("unbuildable"))return null;if(t==="xelnagatower"||t==="xelnagahealingshrine")return"XelNagaTower";if(t.startsWith("collapsible"))return/debris|pushunit/.test(t)?t.includes("rock")?"RockPile":"DebrisPile":t.includes("rocktower")?"CollapsibleRockTower":/terran|purifier/.test(t)&&t.includes("tower")?"CollapsibleTerranTower":null;if(!/^(destructible|rocks2x2|debris2x2)/.test(t))return null;let n=t.includes("ice")?"IcePile":/debris|gate/.test(t)?"DebrisPile":/rock|ramp/.test(t)?"RockPile":null;return n?n+(e?.[1]==="clipped"||t.includes("6x6")?"6x6":""):null}function xb(i,e,t){return i.role==="resource"?0:i.role==="obstacle"?t?.[4]??e[7]??0:(!(e[10]&4)||e[10]&129)&&e[7]||0}var yb=1.3,vb=.42;function Gp(i,e,t,n,s=1){let r=t[10],o=t[6],a=i.role==="building"&&!(r&129),l,c;if(i.role==="resource"||i.role==="obstacle"&&n){let[d,f]=i.footprint;l=(n?.[2]||d)/d,c=(n?.[3]||f)/f}else if(a){let d=i.footprint;l=(n?.[2]||d)/d,c=(n?.[3]||d)/d}else{let d=Math.max(e.x,e.z);l=c=2*o/(i.fit?Math.max(i.fit,d/yb):d)}let h=t[9]==null?1:.25+.75*t[9],u=i.role==="unit"?Yl(t,!0,s,!0):1;return[l*u,Math.min(l,c)*h*u,c*u]}function rc(i,e,t,n=1){let s=Gp(i,i.size,e,t,n),{min:r,max:o}=i.geometry.boundingBox,a=0;e[10]&1?a=(r.y+o.y)/2*(Gp(i,i.size,e,t,1)[1]-s[1]):Ms(e[10])&&(a=-vb*(o.y-r.y)*s[1]);let l=r.y*s[1]+a,c=o.y*s[1]+a;return{scale:s,offset:a,bottom:l,top:c,height:c-l,center:(l+c)/2}}function bb(i){let e=[];if(i.updateWorldMatrix(!0,!0),i.traverse(n=>{if(!n.isMesh)return;let s=n.geometry.index?n.geometry.toNonIndexed():n.geometry.clone(),r=s.attributes.position,o=new Float32Array(r.count*3);for(let f=0;f<r.count;f++)o.set([r.getX(f),r.getY(f),r.getZ(f)],f*3);s.setAttribute("position",new Nt(o,3)),s.applyMatrix4(n.matrixWorld),s.computeVertexNormals();let a=new Float32Array(s.attributes.position.count*3),l=new Float32Array(s.attributes.position.count),c=new Float32Array(s.attributes.position.count),h=Array.isArray(n.material)?n.material:[n.material],u=s.groups.length?s.groups:[{start:0,count:s.attributes.position.count,materialIndex:0}];for(let f of u){let m=h[f.materialIndex]||h[0],y=m.name.toLowerCase().startsWith("sc2art_team"),p=y?new qe(.8,.8,.8):m.color,g=!y&&m.emissive?.getHex()>0;for(let b=f.start;b<f.start+f.count;b++)a.set([p.r,p.g,p.b],b*3),l[b]=y?1:0,c[b]=g?1:0}let d=new Et;d.setAttribute("position",s.attributes.position.clone()),d.setAttribute("normal",s.attributes.normal.clone()),d.setAttribute("color",new Nt(a,3)),d.setAttribute("teamWeight",new Nt(l,1)),d.setAttribute("glowWeight",new Nt(c,1)),s.dispose(),e.push(d)}),!e.length)throw new Error(`Asset node has no mesh: ${i.name}`);let t=Up(e,!1);for(let n of e)n.dispose();return t.computeBoundingBox(),t.computeBoundingSphere(),Mb(t),t.setAttribute("outlineNormal",new Nt(Tp(t.attributes.position.array,t.attributes.normal.array),3)),t}function Mb(i){let{min:e,max:t}=i.boundingBox,{position:n,color:s,glowWeight:r}=i.attributes,o=Math.max(t.y-e.y,1e-6);for(let a=0;a<n.count;a++){if(r.getX(a))continue;let l=Math.min(1,(n.getY(a)-e.y)/o/.7),c=.55+.45*l*(2-l);s.setXYZ(a,s.getX(a)*c,s.getY(a)*c,s.getZ(a)*c)}}function Ru(){let i=new Mi({vertexColors:!0});return i.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute float teamWeight;
attribute float glowWeight;
varying float assetTeamWeight;
varying float assetGlow;
varying vec3 assetTeamColor;`).replace("#include <color_vertex>",`vColor = vec4(color,1.0);
assetTeamWeight=teamWeight;
assetGlow=glowWeight;
assetTeamColor=instanceColor;
// Very dark player colors would sink into the ground; lift only those.
float teamLuminance=dot(assetTeamColor,vec3(.2126,.7152,.0722));
assetTeamColor=mix(assetTeamColor,vec3(1.),clamp((.16-teamLuminance)*1.1,0.,.16));`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying float assetTeamWeight;
varying float assetGlow;
varying vec3 assetTeamColor;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
totalEmissiveRadiance += vColor.rgb*assetGlow*.5;`).replace("#include <color_fragment>","diffuseColor.rgb *= mix(vColor.rgb,vColor.rgb*assetTeamColor,assetTeamWeight);")},i.customProgramCacheKey=()=>"sc2-stylized-team-panels-v2",i}function Wp(i,e){let t=Ru(),n=t.onBeforeCompile,s=e?"1.,.62,.22":".45,.85,1.";return t.transparent=!0,t.opacity=e?.55:.36,t.depthWrite=!1,t.onBeforeCompile=r=>{n(r),r.uniforms.cloakTime=i,r.vertexShader=r.vertexShader.replace("#include <common>",`#include <common>
varying vec3 cloakPosition;`).replace("#include <project_vertex>",`#include <project_vertex>
cloakPosition=(instanceMatrix*vec4(position,1.)).xyz;`),r.fragmentShader=r.fragmentShader.replace("#include <common>",`#include <common>
uniform float cloakTime; varying vec3 cloakPosition;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
float cloakRim=1.-abs(dot(normal,normalize(isOrthographic?vec3(0.,0.,1.):vViewPosition)));
cloakRim*=cloakRim;
float cloakWave=sin(dot(cloakPosition,vec3(2.1,4.3,-2.1))-cloakTime*2.4);
cloakWave=smoothstep(.55,1.,cloakWave);
vec3 cloakTint=mix(vec3(${s}),assetTeamColor,.35);
totalEmissiveRadiance += cloakTint*(cloakRim*.5+cloakWave*.25);
diffuseColor.a=clamp(diffuseColor.a+cloakRim*.4+cloakWave*.16,0.,.9);`)},t.customProgramCacheKey=()=>`sc2-stylized-cloak-${e?"detected":"hidden"}-v1`,t}function Sb(i){return Ms(i)?"burrowed":i&1024?i&2048?"detected":"cloaked":"solid"}var Xp=(i,e)=>e==="solid"?i.name:`${i.name}:${e}`,sc=class{constructor(e){this.root=new _n,this.root.name="Stylized units",e.add(this.root),this.records=new Map,this.aliases=new Map,this.recordCache=new Map,this.groups=new Map,this.ready=!1,this.error=null,this.material=Ru(),this.burrowedMaterial=Ru(),this.burrowedMaterial.transparent=!0,this.burrowedMaterial.opacity=.5,this.burrowedMaterial.depthWrite=!1,this.cloakTime={value:0},this.materials={solid:this.material,burrowed:this.burrowedMaterial,cloaked:Wp(this.cloakTime,!1),detected:Wp(this.cloakTime,!0)},this.outlineMaterial=Ep(),this.maskMaterial=new Kt({colorWrite:!1,transparent:!0,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:4}),this.bound=new $t(new B,1e3)}async load(){return this.promise?this.promise:(this.promise=(async()=>{let[e,t]=await Promise.all([fetch("/stylized-units.json",{signal:AbortSignal.timeout(1e4)}),fetch("/stylized-units.glb",{signal:AbortSignal.timeout(15e3)})]);if(!e.ok)throw new Error("Asset manifest unavailable");let n=await e.json();if(n.version!==1||!Array.isArray(n.models)||n.models.length>160)throw new Error("Invalid asset manifest");for(let o of n.models){let a=l=>Number.isFinite(l)&&l>0&&l<=16;if(!["unit","building","resource","obstacle"].includes(o.role)||o.role==="building"&&!a(o.footprint)||["resource","obstacle"].includes(o.role)&&(!Array.isArray(o.footprint)||o.footprint.length!==2||!o.footprint.every(a))||o.fit!==void 0&&!a(o.fit))throw new Error("Invalid model role/footprint")}if(!t.ok)throw new Error("Asset meshes unavailable");let s=await t.arrayBuffer();if(s.byteLength>16*1024*1024)throw new Error("Asset pack exceeds size limit");let r=await new ec().parseAsync(s,"/");r.scene.updateMatrixWorld(!0);for(let o of n.models){let a=r.scene.getObjectByName(o.node);if(!a)throw new Error(`Missing Blender asset: ${o.node}`);let l=bb(a),c=l.boundingBox.getSize(new B);if(![c.x,c.y,c.z].every(h=>Number.isFinite(h)&&h>0))throw new Error(`Invalid bounds: ${o.name}`);this.records.set(o.name,{...o,geometry:l,size:c}),this.aliases.set(ic(o.name),o.name)}for(let[o,a]of Object.entries(n.aliases)){if(!this.records.has(a))throw new Error(`Missing alias target: ${a}`);this.aliases.set(ic(o),a)}r.scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(let a of Array.isArray(o.material)?o.material:[o.material])a.dispose()}}),this.recordCache.clear(),this.ready=!0})().catch(e=>{this.error=String(e),this.ready=!1}),this.promise)}setBounds(e,t){this.bound=new $t(new B(e/2,0,-t/2),Math.hypot(e,t)+128);for(let n of this.groups.values())n.mesh.boundingSphere=this.bound.clone()}record(e,t,n=null){if(!this.ready||!gb(t))return null;let s=`${e}|${t&1023}|${n?.[1]||""}`;if(this.recordCache.has(s))return this.recordCache.get(s);let r=ic(e),o=this.aliases.get(r)||pb.get(r)||(Ms(t)?mb.get(r):null)||(t&8?r.includes("rich")?"RichMineralField":"MineralField":_b(e,n)),a=this.records.get(o),l=a&&(!Ms(t)||a.role==="unit")?a:null;return this.recordCache.size<4096&&this.recordCache.set(s,l),l}begin(){this.used=0,this.animatedCount=0;for(let e of this.groups.values())e.used=0}ensure(e,t,n="solid"){let s=Xp(e,n),r=n==="solid",o=this.groups.get(s);if(o&&t<=o.capacity)return o;let a=Math.min(8192,2**Math.ceil(Math.log2(Math.max(32,t)))),l=new rn(e.geometry,this.materials[n],a);if(l.name=`Models_${s}`,l.frustumCulled=!1,l.count=0,l.instanceMatrix.setUsage(Bn),l.instanceColor=new sn(new Float32Array(a*3).fill(1),3),l.boundingSphere=this.bound.clone(),l.tags=o?.mesh.tags||[],l.castShadow=r,l.receiveShadow=r,l.renderOrder=r?0:2,o){l.instanceMatrix.array.set(o.mesh.instanceMatrix.array),l.instanceColor.array.set(o.mesh.instanceColor.array),this.root.remove(o.mesh),o.mesh.dispose();for(let u of[o.outline,o.mask])u&&(this.root.remove(u),u.dispose())}this.root.add(l);let c=r&&e.geometry.attributes.outlineNormal?Qh(l,this.outlineMaterial):null,h=r?null:Qh(l,this.maskMaterial);h&&(h.name=`${l.name}_mask`,h.renderOrder=1);for(let u of[c,h])u&&this.root.add(u);return o={mesh:l,outline:c,mask:h,capacity:a,used:o?.used||0},this.groups.set(s,o),o}add(e,t,n,s,r,o,a=1,l=t,c=null){let h=Sb(t[10]),u=this.groups.get(Xp(e,h))?.used||0,d=this.ensure(e,u+1,h),f=d.used++,m=rc(e,t,s,a);if(o.position.set(n[0],n[1]+m.offset,n[2]),o.rotation.set(0,xb(e,t,s),0),o.scale.set(...m.scale),o.updateMatrix(),c){let y=o.matrix.elements;for(let p of[0,4,8])y[p+1]+=c[0]*y[p]-c[1]*y[p+2]}return d.mesh.setMatrixAt(f,o.matrix),d.mesh.setColorAt(f,r),d.mesh.tags[f]=l,this.used++,(h==="cloaked"||h==="detected")&&this.animatedCount++,m}hasAnimated(){return this.animatedCount>0}finish(){for(let e of this.groups.values()){vs(e.mesh,e.used);for(let t of[e.outline,e.mask])t&&(t.count=e.used,t.visible=e.used>0)}}animate(e){this.cloakTime.value=e/1e3%(2*Math.PI*100/2.4)}raycastObjects(){return[...this.groups.values()].filter(e=>e.used>0).map(e=>e.mesh)}};var Yp=220;function $p(i=2048){let e=new ds(16773596,2.9);return e.castShadow=!0,e.shadow.mapSize.set(i,i),e.shadow.camera.near=1,e.shadow.camera.far=Yp*2,e.shadow.bias=-6e-4,e.shadow.normalBias=.04,e.shadow.radius=1.6,e.shadow.intensity=.8,e}var Iu=new B(...$i).normalize(),Kp=new B(0,1,0).cross(Iu).normalize(),wb=Iu.clone().cross(Kp),qp=new B,Uo=new B;function Zp(i,e,t){let n=(e.right-e.left)/2/e.zoom,s=(e.top-e.bottom)/2/e.zoom;qp.subVectors(e.position,t).normalize();let r=s/Math.max(.2,qp.y),o=1.15**Math.ceil(Math.log(Math.hypot(n,r)+6)/Math.log(1.15)),a=o*2/i.shadow.mapSize.x;Uo.copy(t);for(let c of[Kp,wb]){let h=Uo.dot(c);Uo.addScaledVector(c,Math.round(h/a)*a-h)}i.target.position.copy(Uo),i.position.copy(Uo).addScaledVector(Iu,Yp),i.target.updateMatrixWorld(),i.updateMatrixWorld();let l=i.shadow.camera;return l.right!==o&&(l.left=l.bottom=-o,l.right=l.top=o,l.updateProjectionMatrix()),o}var oc=class{constructor(e,t,{popup:n,onTap:s,onHover:r,now:o=()=>performance.now()}){this.canvas=e,this.controls=t,this.popup=n,this.onTap=s,this.onHover=r,this.now=o,this.document=e.ownerDocument,this.window=this.document.defaultView,this.active=!1,this.blocked=!1,this.pointers=new Set,this.overlayPointers=new Set,this.tap=null,this.ready=null,this.popupUntil=0,this.listeners=[],t.touches.ONE=Yn.PAN,t.touches.TWO=Yn.DOLLY_PAN,this.listen(this.document,"pointerdown",a=>this.down(a),!0),this.listen(this.document,"pointermove",a=>this.move(a),!0),this.listen(this.document,"pointerup",a=>this.up(a),!0),this.listen(this.document,"pointercancel",a=>this.cancel(a)),this.listen(e,"lostpointercapture",a=>{this.pointers.has(a.pointerId)&&this.reset()}),this.listen(e,"contextmenu",a=>{a.preventDefault(),this.reset()},!0),this.listen(e,"click",a=>this.click(a)),this.listen(n,"scroll",()=>{this.popupUntil=this.now()+200},!0),this.listen(this.window,"blur",()=>this.reset()),this.listen(this.window,"resize",()=>this.reset()),this.listen(this.document,"visibilitychange",()=>this.reset()),this.listen(this.document,"fullscreenchange",()=>this.reset()),this.reset()}listen(e,t,n,s=!1){e.addEventListener(t,n,s),this.listeners.push(()=>e.removeEventListener(t,n,s))}get enabled(){return this.active&&!this.blocked&&!this.document.hidden}get popupHeld(){return this.overlayPointers.size>0||this.now()<this.popupUntil}setActive(e){this.active=e,this.reset()}setBlocked(e){this.blocked!==e&&(this.blocked=e,this.reset())}reset(){let e=[...this.pointers.keys()];this.pointers.clear(),this.overlayPointers.clear(),this.tap=this.ready=null,this.popupUntil=0,this.controls.disconnect();for(let t of e)try{this.canvas.hasPointerCapture(t)&&this.canvas.releasePointerCapture(t)}catch{}this.controls.enabled=this.enabled,this.enabled&&(this.controls.connect(this.canvas),this.controls.listenToKeyEvents(this.canvas))}down(e){if(e.target!==this.canvas){this.reset(),this.popup.contains(e.target)&&this.overlayPointers.add(e.pointerId);return}this.pointers.size&&(e.isPrimary||this.pointers.has(e.pointerId))&&this.reset(),this.ready=null,this.enabled&&(this.pointers.add(e.pointerId),this.pointers.size===1&&e.isPrimary!==!1&&e.button===0?this.tap={id:e.pointerId,x:e.clientX,y:e.clientY,slop:e.pointerType==="touch"?10:5}:this.tap=null)}move(e){this.tap?.id===e.pointerId&&Math.hypot(e.clientX-this.tap.x,e.clientY-this.tap.y)>this.tap.slop&&(this.tap=null),this.enabled&&e.target===this.canvas&&e.pointerType!=="touch"&&this.onHover?.(e)}up(e){this.overlayPointers.delete(e.pointerId)&&(this.popupUntil=this.now()+200),this.pointers.has(e.pointerId)&&(this.enabled&&this.pointers.size===1&&this.tap?.id===e.pointerId&&Math.hypot(e.clientX-this.tap.x,e.clientY-this.tap.y)<=this.tap.slop&&(this.ready={id:e.pointerId,x:e.clientX,y:e.clientY,time:this.now()}),this.pointers.delete(e.pointerId),this.tap=null)}cancel(e){this.overlayPointers.delete(e.pointerId)&&(this.popupUntil=this.now()+200),this.pointers.has(e.pointerId)&&this.reset()}click(e){let t=this.ready;this.ready=null,!(!this.enabled||e.target!==this.canvas||!t||e.button!==0||this.now()-t.time>800)&&(e.pointerId!==void 0&&e.pointerId!==t.id||Math.hypot(e.clientX-t.x,e.clientY-t.y)>5||this.onTap(e))}dispose(){this.active=!1,this.reset();for(let e of this.listeners)e();this.listeners=[]}};var Tb=`attribute vec2 gridCell; varying vec2 cellPosition;
varying vec3 ground; varying vec3 facing;
#include <common>
#include <shadowmap_pars_vertex>
void main(){
#include <beginnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <project_vertex>
#include <worldpos_vertex>
#include <shadowmap_vertex>
ground=vec3(position.x,-position.z,position.y);
facing=normal; cellPosition=gridCell; }`,Eb=`uniform sampler2D creepMap;
uniform sampler2D groundMap; uniform sampler2D shadeMap;
uniform vec2 groundSize; uniform vec3 sunDirection; uniform float floorHeight;
varying vec3 ground; varying vec3 facing; varying vec2 cellPosition;
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
float spread(sampler2D map,vec2 uv,vec2 cell){
return texture2D(map,uv).r*.2+(texture2D(map,uv+cell*vec2(.7,.35)).r+texture2D(map,uv+cell*vec2(-.35,.7)).r
+texture2D(map,uv+cell*vec2(-.7,-.35)).r+texture2D(map,uv+cell*vec2(.35,-.7)).r)*.2; }
void main(){
vec2 uv=ground.xy/groundSize; vec2 cell=1./groundSize;
vec3 normal=normalize(facing);
float cliff=smoothstep(.3,.65,1.-abs(normal.y));
vec4 grain=texture2D(groundMap,uv);
vec4 broad=texture2D(groundMap,uv*.37+.21);
vec2 own=cellPosition*cell;
vec4 shade=texture2D(shadeMap,own);
// Height tiers run from cool low ground to warm high ground.
vec3 floorColor=shade.b<.5?mix(vec3(.150,.205,.240),vec3(.215,.255,.245),shade.b*2.)
:mix(vec3(.215,.255,.245),vec3(.315,.300,.245),shade.b*2.-1.);
floorColor*=.80+.40*grain.r; floorColor+=(grain.g-.5)*.035;
floorColor*=mix(vec3(.96,.99,1.04),vec3(1.05,1.01,.94),grain.b);
// Paving seams give scale up close and fade before they can shimmer.
vec2 tile=abs(fract(ground.xy*.25)-.5);
float pixel=fwidth(ground.x)*.25;
float seam=smoothstep(.5-.012-pixel,.5-.004,max(tile.x,tile.y))*(1.-smoothstep(.02,.06,pixel));
floorColor*=1.-.16*seam*(1.-broad.r*.6);
// Blocked plateaus: darker broken rock with a soft rim at the walkable edge.
float walk=smoothstep(.42,.58,shade.a);
vec3 rockColor=floorColor*vec3(.60,.60,.64)*(.75+.5*smoothstep(.35,.65,broad.r+(grain.g-.5)*.5));
vec3 base=mix(rockColor,floorColor,walk);
base*=1.-.22*(1.-smoothstep(0.,.35,abs(shade.a-.5)));
base+=vec3(.075,.070,.055)*shade.g*(1.-cliff);
// Reported creep only; its edge is softened within the boundary cell.
float creep=spread(creepMap,uv,cell)+(grain.r-.5)*.28;
float covered=smoothstep(.44,.54,creep)*(1.-cliff);
float vein=1.-smoothstep(.0,.07,abs(broad.r-.5+(grain.r-.5)*.35));
vec3 creepColor=vec3(.235,.105,.255)*(.72+.56*grain.r)+vec3(.12,.035,.10)*vein;
creepColor+=vec3(.10,.035,.09)*(1.-smoothstep(.5,.72,creep));
base=mix(base,creepColor*(.7+.3*walk),covered*.9);
// Cliff faces: layered strata, brighter toward the lip.
float strata=texture2D(groundMap,vec2((ground.x+ground.y)*.011,ground.z*.085)).r;
vec3 cliffColor=mix(vec3(.155,.165,.185),vec3(.275,.255,.225),shade.b)*(.55+.9*strata);
base=mix(base,cliffColor,cliff);
// Decorative outer low ground, not a visibility/fog or navigability claim.
float exterior=1.-(texture2D(groundMap,own+cell).a+texture2D(groundMap,own-cell).a
+texture2D(groundMap,own+cell*vec2(1.,-1.)).a+texture2D(groundMap,own+cell*vec2(-1.,1.)).a)*.25;
exterior=smoothstep(.2,.95,exterior)*(1.-walk);
// Everything far below the lowest playable tier sinks into the background.
exterior=max(exterior,smoothstep(1.5,6.,floorHeight-ground.z));
float sun=max(0.,dot(normal,sunDirection));
float direct=min(getShadowMask(),mix(shade.r,1.,cliff));
float light=mix(.50,.60,normal.y)+.50*sun*direct;
light*=mix(1.,.55+.45*shade.r,1.-cliff);
vec3 color=mix(base*light*1.12,vec3(.031,.055,.086),exterior);
gl_FragColor=vec4(color,1.); }`;function Jp(i,e,t,n){let s=new Zt({vertexShader:Tb,fragmentShader:Eb,lights:!0,side:qt,uniforms:Ul.merge([Pe.lights,{floorHeight:{value:n},groundSize:{value:new xe(e,t)},sunDirection:{value:new B(...$i).normalize()}}])});for(let[r,o]of Object.entries({creepMap:i.creep,groundMap:i.ground,shadeMap:i.shade}))s.uniforms[r]={value:o};return s}var zt=i=>document.getElementById(i),ac=class{constructor(){this.canvas=zt("tactical-canvas"),this.active=!1,this.epoch=0,this.blendFraction=1,this.allowBlend=!1,this.firing=new Jl,this.types=new Map,this.typeKeys=new Map,this.players=new Map,this.rows=[],this.lastStateFrame=-1,this.lastStatusText=null,this.lastHoverText="",this.pendingHover=null,this.arrowsVisible=!1,this.instancesDirty=!0,this.renderDirty=!0,this.overlayDirty=!0,this.obstaclesDirty=!0,this._cachedObstacles=null,this._playersRef=null,this._blendA=null,this._blendB=null,this._blendPlan=null,this._rowsByTag=null,this._frameCallback=null,this.canvas.addEventListener("webglcontextlost",n=>{n.preventDefault(),this.stop(),this.fail("WebGL context lost; reload the page to restore Tactical view.")}),zt("scene-reset").onclick=()=>this.reset(),this.showEffects=zt("show-effects"),this.showEffects&&(this.showEffects.onchange=()=>{this.instancesDirty=this.renderDirty=!0}),this.usageHint=zt("scene-hover").textContent;let e=()=>{this.usageHint&&(this.usageHint="",zt("scene-hover").textContent="")};this.canvas.addEventListener("pointerdown",e,{passive:!0}),this.canvas.addEventListener("wheel",e,{passive:!0});let t=null;try{t=localStorage.getItem("sc2-unit-size")}catch{}this.setUnitSize(t),zt("unit-size").oninput=()=>{this.setUnitSize(zt("unit-size").value);try{localStorage.setItem("sc2-unit-size",String(this.unitSize))}catch{}}}setUnitSize(e){this.unitSize=$h(e),zt("unit-size").value=String(this.unitSize),zt("unit-size").setAttribute("aria-valuetext",`${this.unitSize.toFixed(1)}\xD7 (visual only)`),zt("unit-size-value").textContent=`${this.unitSize.toFixed(1)}\xD7`,this.instancesDirty=!0,this.renderDirty=!0,this.overlayDirty=!0}setFrameCallback(e){this._frameCallback=e||null}invalidateLayout(){this.obstaclesDirty=!0,this.overlayDirty=!0,this.renderDirty=!0}presentationRow(e){return e[10]&~$l?e:ip(e,this.types.get(e[1])?.[1])}rowScale(e,t=!1){return Yl(e,this.players.has(e[2]),this.unitSize,t)}fail(e){this.problem=e,this.lastStatusText=e,zt("scene-status").textContent=e}initialize(){this.renderer||(this.renderer=new zl({canvas:this.canvas,antialias:!0,alpha:!1}),this.renderer.setPixelRatio(Math.min(devicePixelRatio,2)),this.renderer.setClearColor(527894),this.scene=new Br,this.assets=new sc(this.scene),this.camera=new li(-60,60,45,-45,.1,2e3),this.controls=new Wl(this.camera,this.canvas),this.controls.enableRotate=!1,this.controls.screenSpacePanning=!1,this.controls.mouseButtons.LEFT=qn.PAN,this.controls.mouseButtons.RIGHT=qn.PAN,this.controls.minZoom=.35,this.controls.maxZoom=20,this.controls.addEventListener("change",()=>{this.renderDirty=!0,this.overlayDirty=!0}),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=fs,this.scene.add(new co(14477823,4869468,2.1)),this.sun=$p(),this.scene.add(this.sun,this.sun.target),this.ray=new go,this.matrix=new Dt,this._color=new qe,this._pulseColor=new qe,this._projVec=new B,this._hitVec=new xe,this.resizeObserver=new ResizeObserver(()=>this.resize()),this.resizeObserver.observe(this.canvas.parentElement),this.input=new oc(this.canvas,this.controls,{popup:zt("unit-popup"),onTap:e=>{let t=this.hit(e);t&&this.players.has(t[2])?document.dispatchEvent(new CustomEvent("inspect-command",{detail:{type:"select",tag:t[0]}})):t||document.dispatchEvent(new CustomEvent("inspect-command",{detail:{type:"select",tag:null}}))},onHover:e=>{this.pendingHover={clientX:e.clientX,clientY:e.clientY}}}),this.arrowNodes=Array.from({length:1},()=>{let e=document.createElementNS("http://www.w3.org/2000/svg","g"),t=document.createElementNS(e.namespaceURI,"line"),n=document.createElementNS(e.namespaceURI,"circle");return n.setAttribute("r","4"),e.append(t,n),e.style.display="none",zt("order-arrows").append(e),{group:e,line:t,dot:n}}),this.renderer.setAnimationLoop(()=>this.draw()))}resize(){if(!this.renderer)return;let{width:e,height:t}=this.canvas.parentElement.getBoundingClientRect();if(!e||!t)return;this.renderer.setSize(e,t,!1);let n=e/t,s=Math.max(this.extent||55,(this.halfWidth||0)/n);this.camera.left=-s*n,this.camera.right=s*n,this.camera.top=s,this.camera.bottom=-s,this.camera.updateProjectionMatrix(),this.obstaclesDirty=!0,this.overlayDirty=!0,this.renderDirty=!0}decodeMapGrid(e){let t=this.terrain.heights.width,n=this.terrain.heights.height;if(e instanceof Uint8Array){if(e.length!==t*n)throw new Error("Scene grid dimensions changed");return e}if(e.width!==t||e.height!==n)throw new Error("Scene grid dimensions changed");return e._decoded||(e._decoded=ql(e)),e._decoded}texture(e,t){let n=this.terrain.heights.width,s=this.terrain.heights.height,r=e?new Uint8Array(e):new Uint8Array(n*s).fill(t),o=new ri(r,n,s,pr,on);return o.minFilter=o.magFilter=kt,o.unpackAlignment=1,o.needsUpdate=!0,o}updateTexture(e,t,n){let s=this.textures[e],r=s.image.data;if(t){if(r.set(this.decodeMapGrid(t)),e==="creep")for(let o=0;o<r.length;o++)r[o]=r[o]?255:0}else r.fill(n);s.needsUpdate=!0}reliefTexture(e){let{width:t,height:n}=this.terrain.heights,s=gp(t,n,this.heightBytes,e,this.terrain.height_scale),r=new ri(s.data,s.width,s.height,fn,on);return r.magFilter=Pt,r.minFilter=Pt,r.needsUpdate=!0,{texture:r,floor:s.floor}}build(e){if(this.root){let p=new Set,g=new Set;this.root.traverse(b=>{b.isInstancedMesh&&b.dispose(),b.geometry&&!p.has(b.geometry)&&(p.add(b.geometry),b.geometry.dispose()),b.material&&!g.has(b.material)&&(g.add(b.material),b.material.dispose())}),this.scene.remove(this.root);for(let b of Object.values(this.textures))b.dispose()}this.terrain=e,this.slopes=new Map,this.types=new Map(e.types.map(p=>[p[0],p])),this.typeKeys=new Map(e.types.map(p=>[p[0],String(p[1]||"").toLowerCase().replace(/[\s_-]/g,"")])),this.footprints=new Map((e.footprints||[]).map(p=>[p[0],p])),this.rangedTypes=new Set(e.ranged_types||[]);let t=e.heights.width,n=e.heights.height;this.assets.setBounds(t,n),this.heightBytes=ql(e.heights);let s=up(this.heightBytes,t,n,e.height_scale,e.height_offset),r=new Et;r.setAttribute("position",new ht(s.positions,3)),r.setAttribute("gridCell",new ht(s.cells,2)),r.computeVertexNormals();let o=e.pathing?ql(e.pathing):new Uint8Array(t*n).fill(1),a=bp(t,n,this.heightBytes,o,e.playable),l=Mp(t,n,this.heightBytes,void 0,a),c=new ri(l.data,l.width,l.height,fn,on);c.magFilter=Pt,c.minFilter=Pn,c.generateMipmaps=!0,c.wrapS=c.wrapT=zi,c.needsUpdate=!0;let h=this.reliefTexture(o);this.textures={creep:this.texture(null,0),ground:c,shade:h.texture},this.textures.creep.minFilter=Pt,this.textures.creep.magFilter=Pt,this.material=Jp(this.textures,t,n,e.height_offset+h.floor*e.height_scale),this.root=new _n,this.scene.add(this.root),this.terrainMesh=new Ht(r,this.material),this.terrainMesh.receiveShadow=!0,this.root.add(this.terrainMesh),this.effects=new Xl(this.root,s,t,n);let u=p=>{let g=new ir;sp(p).forEach(([A,x],S)=>{S?g.lineTo(A,x):g.moveTo(A,x)}),g.closePath();let b=new io(g,{depth:1,bevelEnabled:!1});return b.rotateX(-Math.PI/2),b.translate(0,-.5,0),b},d=p=>yp(ys.get(p)),f=new Vi(2,1,2),m=new so(1).scale(1,.5,1),y=[new tr(.7,1,1,5),f,m,m,new tr(1,1,1,8),f,u(6),d(7),d(8),u(5),d(10),d(11),d(12)];this._bound=new $t(new B(t/2,0,-n/2),Math.hypot(t,n)+128),this._glyphShapes=y,this._glyphMaterials=y.map((p,g)=>ys.has(g)?vp(ys.get(g)):new Mi),this.meshes=y.map((p,g)=>this._createGlyphMesh(g,32)),this._pickDiscGeo=new $r(1,24),this._pickDiscGeo.rotateX(-Math.PI/2),this._pickDiscMat=new Kt({side:qt,colorWrite:!1,depthWrite:!1}),this.markerPick=this._createMarkerPick(32),this.bars=jh(64),this.root.add(this.bars),this.ring=new Ht(new rr(.97,1,48),new Kt({color:16768392,side:qt,depthTest:!1})),this.ring.rotation.x=-Math.PI/2,this.ring.renderOrder=5,this.root.add(this.ring),this._firingGeo=new rr(.84,1,24),this._firingMat=new Kt({color:16759620,transparent:!0,opacity:.85,depthWrite:!1,blending:xo,side:qt,toneMapped:!1}),this.firingMesh=this._createFiringMesh(32),this.reset()}_nextCapacity(e){return Math.min(8192,2**Math.ceil(Math.log2(Math.max(32,e))))}_createGlyphMesh(e,t,n=null){let s=ys.has(e),r=new rn(this._glyphShapes[e],this._glyphMaterials[e],t);return r.instanceMatrix.setUsage(Bn),r.instanceColor=new sn(new Float32Array(t*3).fill(1),3).setUsage(Bn),r.frustumCulled=!1,r.boundingSphere=this._bound.clone(),r.castShadow=!s,r.receiveShadow=!0,s&&(r.renderOrder=-1),(e===8||e===11)&&(r.raycast=()=>{}),r.count=0,r.tags=n?n.tags:[],n&&(r.instanceMatrix.array.set(n.instanceMatrix.array),r.instanceColor.array.set(n.instanceColor.array),this.root.remove(n),n.dispose()),this.root.add(r),r}_ensureGlyphMesh(e,t){let n=this.meshes[e];if(t<=n.instanceMatrix.count)return n;let s=this._createGlyphMesh(e,this._nextCapacity(t),n);return this.meshes[e]=s,s}_createMarkerPick(e,t=null){let n=new rn(this._pickDiscGeo,this._pickDiscMat,e);return n.instanceMatrix.setUsage(Bn),n.frustumCulled=!1,n.count=0,n.tags=t?t.tags:[],n.boundingSphere=this._bound.clone(),t&&(n.instanceMatrix.array.set(t.instanceMatrix.array),this.root.remove(t),t.dispose()),this.root.add(n),n}_ensureMarkerPick(e){return e<=this.markerPick.instanceMatrix.count?this.markerPick:(this.markerPick=this._createMarkerPick(this._nextCapacity(e),this.markerPick),this.markerPick)}_ensureBars(e){if(e<=this.bars.instanceMatrix.count)return this.bars;let t=this.bars,n=jh(this._nextCapacity(e));return n.instanceMatrix.array.set(t.instanceMatrix.array),n.instanceColor.array.set(t.instanceColor.array),this.root.remove(t),t.geometry.dispose(),t.material.dispose(),t.dispose(),this.root.add(n),this.bars=n,n}_createFiringMesh(e,t=null){let n=new rn(this._firingGeo,this._firingMat,e);return n.instanceMatrix.setUsage(Bn),n.instanceColor=new sn(new Float32Array(e*3).fill(1),3).setUsage(Bn),n.frustumCulled=!1,n.count=0,n.renderOrder=3,t&&(n.instanceMatrix.array.set(t.instanceMatrix.array),n.instanceColor.array.set(t.instanceColor.array),this.root.remove(t),t.dispose()),this.root.add(n),n}_ensureFiringMesh(e){return e<=this.firingMesh.instanceMatrix.count?this.firingMesh:(this.firingMesh=this._createFiringMesh(this._nextCapacity(e),this.firingMesh),this.firingMesh)}reset(){if(!this.terrain)return;this.input?.reset();let[e,t,n,s]=this.terrain.playable,r=(e+n)/2,o=(t+s)/2;this.extent=Math.max(n-e,s-t)*.48,this.halfWidth=(n-e)/2+3,this.camera.zoom=1,this.camera.position.set(r,160,-o+115),this.controls.target.set(r,8,-o),this.controls.update(),this.resize()}focus(e,{silent:t=!1}={}){let n=this.rows.find(h=>h[0]===e);if(!n){let h=this.presented?.state.inspection?.unit;h?.tag===e&&h.container_tag&&(n=this.rows.find(u=>u[0]===h.container_tag))}if(!n)return t||this.fail("Selected unit has no reported scene position."),!1;n=this.presentationRow(n);let s=new B(...No(n,this.terrain,this.heightBytes)),r=n[10]&129?null:this.footprints.get(n[1]),o=this.assets.record(this.types.get(n[1])?.[1],n[10],r),a=this.rowScale(n,!!o),l=o?rc(o,n,r,a):Kl(n,Zl(n[10],this.players.has(n[2]),r),a);s.y+=o?.name==="Colossus"?l.bottom+l.height*.85:l.center,this.camera.zoom=Math.min(12,Math.max(5,4/Math.max(.25,n[6]*a))),this.camera.updateProjectionMatrix();let c=s.clone().sub(this.controls.target);return this.camera.position.add(c),this.controls.target.copy(s),this.controls.update(),zt("scene-hover").textContent=`Focused ${this.types.get(n[1])?.[1]||"unit"} \xB7 #${n[0]}`,!0}focusPoint(e,t,n=null,s=null){if(!this.active||!this.terrain||!this.camera||!this.controls)return{ok:!1,error:"unavailable"};let{width:r,height:o}=this.terrain.heights;if(!Number.isFinite(e)||!Number.isFinite(t)||e<0||t<0||e>r||t>o)return{ok:!1,error:"invalid_point"};if(n!==null&&(!Number.isFinite(n)||n<.35||n>20))return{ok:!1,error:"invalid_arg"};let a=Math.min(r-1,Math.max(0,Math.floor(e))),l=Math.min(o-1,Math.max(0,Math.floor(t))),c=this.heightBytes?this.terrain.height_offset+this.heightBytes[l*r+a]*this.terrain.height_scale:0,h=new B(e,c,-t);(n!==null||s!==null)&&(this.camera.zoom=n??dp(s,this.camera.right-this.camera.left,this.camera.top-this.camera.bottom,this.camera.position.clone().sub(this.controls.target).normalize().y),this.camera.updateProjectionMatrix());let u=h.clone().sub(this.controls.target);return this.camera.position.add(u),this.controls.target.copy(h),this.controls.update(),zt("scene-hover").textContent=`Focused map (${e.toFixed(1)}, ${t.toFixed(1)})`,{ok:!0}}hit(e,t=!0){if(!this.active||!this.meshes)return null;let n=this.canvas.getBoundingClientRect();if(!n.width||!n.height)return null;this._hitVec.set((e.clientX-n.left)/n.width*2-1,1-(e.clientY-n.top)/n.height*2),this.ray.setFromCamera(this._hitVec,this.camera);let s=this.ray.intersectObjects([...this.meshes,this.markerPick,...this.assets.raycastObjects()],!1).find(r=>!t||r.object!==this.meshes[10]);if(s&&t){let r=this.ray.intersectObject(this.terrainMesh,!1)[0];if(r&&r.distance+.35<s.distance)return null}return s?s.object.tags[s.instanceId]:null}cameraView(){return this.camera?{position:this.camera.position.toArray(),target:this.controls.target.toArray(),zoom:this.camera.zoom}:null}async startTimeline(e,t=null){this.stop();let n=this.epoch;this.active=!0,this.initialize(),this.input.setBlocked(!1),this.input.setActive(!0),this.resize(),this.terrain?.session_id!==e.session_id&&this.build(e),await this.assets.load(),!(!this.active||n!==this.epoch)&&(this.previous=this.next=null,this.blendFraction=1,this.allowBlend=!1,this.problem=null,this.appliedCreep=void 0,this.mapFrame=-1,this.coveredFrame=-1,this.lastStateFrame=-1,this.lastStatusText=null,this._playersRef=null,this._blendA=this._blendB=this._blendPlan=null,this._rowsByTag=null,this.instancesDirty=!0,this.renderDirty=!0,this.overlayDirty=!0,this.obstaclesDirty=!0,this.firing.reset(),zt("order-overlay").hidden=!1,t&&(this.camera.position.fromArray(t.position),this.controls.target.fromArray(t.target),this.camera.zoom=t.zoom,this.camera.updateProjectionMatrix(),this.controls.update()))}async startClip(e,t){return this.startTimeline(e,t)}presentTimeline(e,t=null,n=1,s=!1){let r=performance.now();this.previous={...e,received:e.received??r,creepData:e.creep??null},this.next=t?{...t,received:t.received??r,creepData:t.creep??null}:this.previous,this.blendFraction=n,this.allowBlend=!!(s&&t);let o=e.state.replay?.participants||null;o!==this._playersRef&&(this._playersRef=o,this.players=new Map((o||[]).map(a=>[a.id,a]))),this.instancesDirty=!0,this.renderDirty=!0,this.overlayDirty=!0}setBlend(e,t=!0){let n=!!(t&&this.next&&this.next!==this.previous);this.blendFraction===e&&this.allowBlend===n||(this.blendFraction=e,this.allowBlend=n,this.instancesDirty=!0,this.renderDirty=!0,this.overlayDirty=!0)}presentClip(e,t=null,n=1,s=!1){this.presentTimeline(e,t,n,s)}setInputBlocked(e){this.input?.setBlocked(e)}stop(){this._frameCallback=null,this.input?.setActive(!1),this.firing.reset(),this.firingMesh&&(this.firingMesh.count=0),this.active=!1,this.epoch++,this.pendingHover=null,zt("unit-popup").hidden=!0,zt("order-overlay").hidden=!0}project(e,t,n){let s=this._projVec.set(e[0],e[1],e[2]).project(this.camera);return{x:(s.x+1)*t/2,y:(1-s.y)*n/2,z:s.z}}selectionOverlay(e){let t=zt("unit-popup"),n=e.state.inspection,s=n?.unit;if(this.arrowsVisible){for(let E of this.arrowNodes)E.group.style.display="none";this.arrowsVisible=!1}if(!s){t.hidden||(t.hidden=!0);return}this._rowsByTag||(this._rowsByTag=new Map(this.rows.map(E=>[E[0],E])));let r=this._rowsByTag,o=r.get(n?.selected_tag)||(s?.container_tag?r.get(s.container_tag):null);if(!o){t.hidden||(t.hidden=!0);return}let a=this.presentationRow(o),l=this.canvas.clientWidth,c=this.canvas.clientHeight,h=No(a,this.terrain,this.heightBytes),u=a[10]&129?null:this.footprints.get(a[1]),d=this.assets.record(this.types.get(a[1])?.[1],a[10],u),f=this.rowScale(a,!!d),m=d?rc(d,a,u,f):Kl(a,Zl(a[10],this.players.has(a[2]),u),f),y=this.project([h[0],h[1]+m.center,h[2]],l,c),p=this.project([h[0]+Math.max(a[6]*f,u?u[2]/2:0),h[1]+m.center,h[2]],l,c),g=this.project([h[0],h[1]+m.top+.7,h[2]],l,c),b=this.project([h[0],h[1]+m.bottom,h[2]],l,c),A={x:Math.max(10,Math.abs(p.x-y.x)),y:Math.max(10,Math.abs(g.y-y.y),Math.abs(b.y-y.y))};if(!Ql(y,l,c)){t.hidden=!0;return}let x=`${e.session_id}:${n.selected_tag}:${o[0]}`,S=!t.hidden&&this.popupPlacementKey===x&&this.input.popupHeld;if(t.hidden=!1,!S){let E=zt("unit-detail"),_=Math.min(340,t.offsetHeight-E.clientHeight+E.scrollHeight);if(this.obstaclesDirty||!this._cachedObstacles){let R=this.canvas.getBoundingClientRect(),C=P=>{let U=zt(P);if(!U)return null;let X=U.getBoundingClientRect();return!X.width||!X.height?null:{x:X.left-R.left-4,y:X.top-R.top-4,width:X.width+8,height:X.height+8}},O=[C("scene-hud"),C("overlay-actions"),C("playback-dock")].filter(Boolean);this._cachedObstacles={all:[...O,C("players"),C("match-dock")].filter(Boolean),hudOnly:O},this.obstaclesDirty=!1}let w=R=>Np(y,t.offsetWidth,_,l,c,R,A),N=w(this._cachedObstacles.all)||w(this._cachedObstacles.hudOnly);if(N){for(let[R,C]of Object.entries({left:`${N.x}px`,top:`${N.y}px`,maxHeight:`${N.height}px`}))t.style[R]!==C&&(t.style[R]=C);this.popupPlacementKey=x}else t.hidden=!0}if(s.container_tag)return;let M=this.project([h[0],h[1]+.18,h[2]],l,c);for(let[E,_]of Rp(s).entries()){let w=Ip(_,r);if(!w)continue;let N=Pp(w,this.terrain,this.heightBytes);if(N===null)continue;let R=_.target_tag?r.get(_.target_tag):null,C=R?No(R,this.terrain,this.heightBytes):[w.x,N,-w.y],O=this.project([C[0],C[1]+.18,C[2]],l,c);if(O.z<-1||O.z>1)continue;let P=Lp(M,O,l,c);if(!P||Math.hypot(O.x-M.x,O.y-M.y)<3)continue;let{group:U,line:X,dot:G}=this.arrowNodes[E];U.style.display="",this.arrowsVisible=!0;for(let[Z,W]of Object.entries({x1:P.a.x,y1:P.a.y,x2:P.b.x,y2:P.b.y}))X.setAttribute(Z,W);G.style.display=Ql(O,l,c)?"":"none",G.setAttribute("cx",O.x),G.setAttribute("cy",O.y)}}slope(e,t){return this.slopes.has(e[0])||this.slopes.set(e[0],hp(e,t,this.terrain,this.heightBytes)),this.slopes.get(e[0])}updateView(){Zp(this.sun,this.camera,this.controls.target);let{viewport:e,width:t}=this.assets.outlineMaterial.uniforms;this.renderer.getDrawingBufferSize(e.value);let n=this.renderer.getPixelRatio(),s=(this.camera.top-this.camera.bottom)/this.camera.zoom||1;t.value=Ap(e.value.y/n/s,n)}draw(){if(!this.active||!this.meshes)return;let e=performance.now();if(this._frameCallback?.(e),!this.next)return;let t=this.firing.pulses.size>0,n=this.assets.hasAnimated();if(!this.instancesDirty&&!this.renderDirty&&!this.overlayDirty&&!this.pendingHover&&!t&&!n)return;let s=this.previous,r=this.next,o=this.allowBlend&&s&&r&&s!==r&&!s.state.paused&&!r.state.paused&&r.game_loop>s.game_loop&&r.game_loop-s.game_loop<=64,a=o?Math.max(0,Math.min(1,this.blendFraction)):1;this.presented=o&&a<1?s:r;let l=this.presented;if(this.instancesDirty||t){if(o&&a<1){let x=s?.units||[];(this._blendA!==x||this._blendB!==r.units)&&(this._blendA=x,this._blendB=r.units,this._blendPlan=lp(x,r.units)),this.rows=cp(this._blendPlan,a)}else this.rows=r.units;this._rowsByTag=null,this.firing.update(l,e,this.rangedTypes,this.players);let d=o?s.game_loop+a*(r.game_loop-s.game_loop):l.game_loop;if(this.effects.update(this.showEffects?.checked!==!1?l.effects:null,d,this.players),this.mapFrame!==l.frame_id){this.mapFrame=l.frame_id;let x=l.creepData;this.appliedCreep!==x&&(this.updateTexture("creep",x,0),this.appliedCreep=x)}this.coveredFrame!==l.frame_id&&(this.coveredFrame=l.frame_id,this.coveredGeysers=np(l.units,this.types,this.players));let f=this.meshes.map(()=>0),m=0,y=0,p=0;this.ring.visible=!1,this.assets.begin();let g=this._color,b=this._pulseColor,A=this.matrix;for(let x of this.rows){let S=this.presentationRow(x),[M,,E,,,,_,w,,N,R]=S;if(this.coveredGeysers.has(M))continue;let C=this.players.has(E),O=R&129?null:this.footprints.get(S[1]),P=Zl(R,C,O),U=No(S,this.terrain,this.heightBytes),X=this.types.get(S[1])?.[1],G=this.assets.record(X,R,O),Z=this.rowScale(S,!!G),W=this.typeKeys.get(S[1]);g.set(W==="labbot"?"#b9a16b":W==="cleaningbot"?"#c3c8cb":this.players.get(E)?.color||(P===3?"#65bcea":P===4?"#70b48d":"#7a8790")),N!=null&&N<1&&g.multiplyScalar(.65);let V;if(G){let ge=G.role==="obstacle"&&O?this.slope(S,O):null;ge&&(U[1]=this.terrain.height_offset+ge[2]+.06),V=this.assets.add(G,S,U,O,g,A,Z,x,ge)}if(!G||Ms(R)){let ge=f[P]++,ve=this._ensureGlyphMesh(P,ge+1),Re=this.rowScale(S),Le=Kl(S,P,Re);G||(V=Le),A.position.set(U[0],U[1]+Le.center,U[2]),A.rotation.set(0,O?O[4]:-w,0);let Fe=P===6||P===9?1:2,re=P===11?.45+.55*(N??1):1;if(A.scale.set((O?O[2]/Fe:_)*Re*re,Le.height,(O?O[3]/Fe:_)*Re*re),A.updateMatrix(),ys.has(P)){let[L,le,F]=rp(S,this.terrain,this.heightBytes),H=A.matrix.elements;for(let Q of[0,4,8])H[Q+1]+=L*H[Q]-le*H[Q+2];H[13]+=F}if(ve.setMatrixAt(ge,A.matrix),ve.tags[ge]=x,P===8||P===11){let L=this._ensureMarkerPick(y+1);L.setMatrixAt(y,A.matrix),L.tags[y++]=x}ve.setColorAt(ge,g)}let ee=this.firing.strength(M,e);if(ee>0){let ge=Math.max(.55,_*Z*1.15)*(1+.45*(1-ee));A.position.set(U[0],U[1]+V.center,U[2]),A.quaternion.copy(this.camera.quaternion),A.scale.setScalar(ge),A.updateMatrix();let ve=this._ensureFiringMesh(p+1);ve.setMatrixAt(p,A.matrix),ve.setColorAt(p++,b.setRGB(ee,ee,ee))}C&&Sp(this._ensureBars(m+1),m,S,U,V.top,Z,this.camera.quaternion,A)&&m++,M===l.state.inspection?.selected_tag&&(this.ring.visible=!0,this.ring.position.set(U[0],U[1]+(R&1?V.bottom:0)+.08,U[2]),this.ring.scale.setScalar(_*1.5*Z))}this.meshes.forEach((x,S)=>{vs(x,f[S])}),this.assets.finish(),vs(this.markerPick,y),vs(this.bars,m),vs(this.firingMesh,p),this.instancesDirty=!1,this.renderDirty=!0}let h=this.assets.hasAnimated();if((this.renderDirty||h)&&(h&&this.assets.animate(e),this.updateView(),this.renderer.render(this.scene,this.camera),this.renderDirty=!1),this.pendingHover){let d=this.pendingHover;this.pendingHover=null;let f=this.hit(d,!1),m=f?this.presentationRow(f):null,y=m?[op(m[10]),ap(m[10])].filter(Boolean).join(" \xB7 "):null,p=m?`${this.types.get(m[1])?.[1]||`Type #${m[1]}`} \xB7 ${this.players.get(m[2])?.name||"Neutral"} \xB7 #${m[0]}${y?` \xB7 ${y}`:""}`:this.usageHint;p!==this.lastHoverText&&(this.lastHoverText=p,zt("scene-hover").textContent=p)}let u=this.problem||"";u!==this.lastStatusText&&(this.lastStatusText=u,zt("scene-status").textContent=u),this.lastStateFrame!==l.sequence&&(this.lastStateFrame=l.sequence,document.dispatchEvent(new CustomEvent("scene-presented",{detail:l.state}))),this.overlayDirty&&(this.selectionOverlay(l),this.overlayDirty=!1)}};var jp=["get_state","seek_and_pause","set_paused","step","focus_point","get_roster","focus_unit","get_combat_bounds"];function Qp({document:i=globalThis.document,window:e=globalThis.window,location:t=globalThis.location,fetch:n=(...u)=>globalThis.fetch(...u),tacticalView:s=null,timelinePlayer:r=null,clipPlayer:o=null,panels:a=null,inspector:l=null,createdClips:c=null,initialState:h=null}={}){let u=L=>i.querySelector(L),d=u("#connection"),f=u("#command-status"),m=h,y=!1,p=!1,g=!1,b=null,A="",x=-1,S=()=>o||r;function M(){let L=!!m,le=!!(!o&&r?.currentCapture()&&!y);u("#create-clip").disabled=!le,u("#pause").disabled=!L;let F=!m||m.paused?"play":"pause";u("#pause").dataset.action=F,u("#pause").setAttribute("aria-label",F==="play"?"Play":"Pause"),u("#step").disabled=!L,u("#step-back").disabled=!L,u("#tools-step-back").disabled=!L,u("#tools-step-forward").disabled=!L,u("#skip-back").disabled=!L,u("#skip-forward").disabled=!L,u("#speed").disabled=!L,u("#timeline-scrubber").disabled=!L}function E({manifest:L,playheadLoop:le,buffering:F,playheadOnly:H}){if(!L)return;let Q=Math.max(L.duration_loops||0,L.buffered_loops||0,1),ue=Math.max(0,Math.min(1,(le||0)/Q)),D=Math.round(le||0),z=u("#timeline-scrubber"),J=u("#scrubber-track");!p&&D!==x&&(x=D,z.value=String(D));let te=`${(ue*100).toFixed(2)}%`;if(te!==A&&(A=te,J.style.setProperty("--played",te)),H)return;let ce=Math.max(0,Math.min(1,(L.buffered_loops||0)/Q));z.max=String(Q),J.style.setProperty("--buffered",`${(ce*100).toFixed(2)}%`);let oe=Math.round(ce*100);L.status==="ready"?(u("#buffer-status").textContent="",d.textContent="Ready",u("#connection-dot").dataset.state="connected"):L.status==="baking"?(u("#buffer-status").textContent=F?`Buffering\u2026 (${oe}% processed)`:`Processing in background \xB7 ${oe}% ready`,d.textContent=`Buffering ${oe}%`,u("#connection-dot").dataset.state="connected"):L.status==="starting"&&(u("#buffer-status").textContent="Starting SC2 and preparing match\u2026",d.textContent="Starting\u2026")}function _(L){m=L,u("#time").textContent=a.time(L.game_loop),u("#game-loop").textContent=`\xB7 loop ${L.game_loop}`,u("#playback-state").textContent=L.state==="ended"?"Replay finished":"",u("#speed").value=String(L.speed),a.render(o?{...L,clip_mode:!0}:L),l?.update(L,!0),L.error&&(f.textContent=L.error,f.dataset.tone="error"),M()}function w(L,le={}){["pause","seek","skip","step","step_back"].includes(L)&&b?.abort(),S()?.command(L,le)}function N(){let L=r.manifest;return!m||!L||m.session_id!==L.timeline_id?null:{timeline_id:L.timeline_id,match_id:L.match_id??null,frame_id:m.frame_id,game_loop:m.game_loop,paused:m.paused,speed:m.speed,buffered_loops:L.buffered_loops,duration_loops:L.duration_loops,bake_status:L.status,commands:[...jp]}}function R(L,le){if(L(m))return Promise.resolve(!0);let F=AbortSignal.any([le,AbortSignal.timeout(5e3)]);return F.aborted?Promise.resolve(!1):new Promise(H=>{let Q=z=>{F.removeEventListener("abort",ue),i.removeEventListener("scene-presented",D),H(z)},ue=()=>Q(!1),D=({detail:z})=>{L(z)&&Q(!0)};F.addEventListener("abort",ue,{once:!0}),i.addEventListener("scene-presented",D)})}function C(L,le){return R(F=>F?.paused&&F.session_id===L.session_id&&F.frame_id===L.frame_id,le)}function O(L){let le=new URLSearchParams;if(L.search!==void 0){if(typeof L.search!="string"||L.search.length>64)return null;L.search&&le.set("search",L.search)}for(let F of["player","type","page"])if(L[F]!==void 0){if(!Number.isSafeInteger(L[F])||L[F]<0)return null;le.set(F,String(L[F]))}return le}function P(){let L=i.body.dataset.controlOrigins;if(!L||!r||e.parent===e)return;let le=new Set;for(let Q of L.split(" "))if(/^https?:\/\/[a-z0-9.[\]:-]+$/i.test(Q)){let ue=URL.parse(Q);ue&&le.add(ue.origin)}if(!le.size)return;let F="sc2-replay-control",H=1;e.addEventListener("message",async({origin:Q,source:ue,data:D})=>{if(ue!==e.parent||!le.has(Q)||D?.channel!==F||D.version!==H||D.kind!=="request"||typeof D.id!="string"||!/^[a-z0-9_-]{1,64}$/i.test(D.id))return;let z=(oe=null,fe=null)=>ue.postMessage({...fe,channel:F,version:H,kind:"result",id:D.id,ok:oe===null,state:N(),error:oe},Q);if(!jp.includes(D.command))return z("unsupported_command");if(g||r.unavailable)return z("unavailable");let J=N();if(!J)return z("not_ready");if(D.command==="get_state")return z();if(D.timeline_id!==J.timeline_id)return z("wrong_timeline");if(D.command==="get_roster"){if(typeof r.roster!="function")return z("unavailable");let oe=O(D);return oe?z(null,{roster:r.roster(oe)}):z("invalid_arg")}if(D.command==="get_combat_bounds"){let{start_loop:oe,end_loop:fe}=D;if(!Number.isSafeInteger(oe)||!Number.isSafeInteger(fe)||oe<r.manifest.chunks[0].start_loop||fe<oe)return z("invalid_loop");if(fe-oe>672)return z("invalid_arg");if(fe>J.buffered_loops)return z(J.bake_status==="ready"?"invalid_loop":"not_buffered");try{let pe=await r.combatBounds(oe,fe);return z(null,{bounds:pe})}catch{return z("unavailable")}}if(D.command==="focus_point"){let oe=D.zoom===void 0?null:D.zoom,fe=D.span===void 0?null:D.span;if(typeof D.x!="number"||typeof D.y!="number"||!Number.isFinite(D.x)||!Number.isFinite(D.y))return z("invalid_point");if(oe!==null&&(typeof oe!="number"||!Number.isFinite(oe)||oe<.35||oe>20)||fe!==null&&(oe!==null||!Number.isFinite(fe)||fe<0||fe>256))return z("invalid_arg");if(typeof s?.focusPoint!="function")return z("unavailable");let pe=s.focusPoint(D.x,D.y,oe,fe);return z(pe?.ok?null:pe?.error||"unavailable")}if(D.command==="focus_unit")return typeof D.tag!="string"||!/^[0-9]{1,20}$/.test(D.tag)?z("invalid_tag"):D.select!==void 0&&typeof D.select!="boolean"?z("invalid_arg"):typeof s?.focus!="function"?z("unavailable"):s.focus(D.tag,{silent:!0})?(D.select===!0&&r.command("select",{tag:D.tag}),z()):z("unit_not_found");if(D.command==="set_paused"){if(typeof D.paused!="boolean")return z("invalid_arg");if(b)return z("busy");let oe=new AbortController;b=oe;try{r.command("pause",{paused:D.paused});let fe=await R(pe=>pe?.session_id===J.timeline_id&&pe.paused===D.paused,oe.signal);return oe.signal.aborted?z("superseded"):r.unavailable?z("unavailable"):z(fe?null:"not_presented")}catch{return z(oe.signal.aborted?"superseded":"unavailable")}finally{b=null}}if(D.command==="step"){if(D.delta!==1&&D.delta!==-1)return z("invalid_arg");if(typeof r.stepCapture!="function")return z("unavailable");if(b)return z("busy");let oe=new AbortController;b=oe;try{let fe=await r.stepCapture(D.delta,{signal:oe.signal}),pe=fe&&await C(fe,oe.signal);return oe.signal.aborted?z("superseded"):r.unavailable?z("unavailable"):z(fe?pe?null:"not_presented":"superseded")}catch{return z(oe.signal.aborted?"superseded":"unavailable")}finally{b=null}}let{loop:te}=D;if(!Number.isSafeInteger(te)||te<r.manifest.chunks[0].start_loop)return z("invalid_loop");if(te>J.buffered_loops)return z(J.bake_status==="ready"?"invalid_loop":"not_buffered");if(b)return z("busy");let ce=new AbortController;b=ce;try{let oe=await r.seekLoop(te,{pause:!0,signal:ce.signal}),fe=oe&&await C(oe,ce.signal);return ce.signal.aborted?z("superseded"):r.unavailable?z("unavailable"):z(oe?fe?null:"not_presented":"superseded")}catch{return z(ce.signal.aborted?"superseded":"unavailable")}finally{b=null}})}i.addEventListener("scene-presented",L=>{_(L.detail)}),i.addEventListener("inspect-command",L=>{L.detail?.type==="focus"?(s?.focus(L.detail.tag),u("#stage").scrollIntoView({block:"nearest"})):L.detail?.type==="select"&&w("select",{tag:L.detail.tag})}),u("#pause").onclick=()=>w("pause",{paused:!m?.paused}),u("#step").onclick=()=>w("step"),u("#step-back").onclick=()=>w("step_back"),u("#skip-back").onclick=()=>w("skip",{seconds:-10}),u("#skip-forward").onclick=()=>w("skip",{seconds:10}),u("#speed").onchange=L=>w("speed",{speed:Number(L.target.value)});let U=u("#timeline-scrubber");U.addEventListener("pointerdown",()=>{p=!0}),U.addEventListener("pointerup",()=>{p=!1}),U.oninput=L=>{w("seek",{loop:Number(L.target.value)})},U.onchange=()=>{p=!1},u("#create-clip").onclick=async()=>{let L=r?.currentCapture();if(!(!L||y)){y=!0,M(),u("#clip-notice").textContent="Saving\u2026";try{let le=await n("/clips",{method:"POST",headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(3e4),body:JSON.stringify({timeline_id:L.timeline_id,frame_id:L.frame_id,seconds:Number(u("#clip-seconds").value),camera:s.cameraView()})});if(!le.ok)throw new Error(await le.text());let F=await le.json(),H=c?.add(F)??!1;u("#clip-link").href=F.url,u("#clip-link").hidden=!1,u("#copy-clip").hidden=!1,u("#clip-notice").textContent=`${F.duration.toFixed(1)}s \xB7 ${(F.size/1048576).toFixed(1)} MB${H?"":" \xB7 Browser history unavailable; save this link"}`}catch(le){u("#clip-notice").textContent=String(le)}finally{y=!1,M()}}},u("#copy-clip").onclick=async()=>{try{await navigator.clipboard.writeText(u("#clip-link").href),u("#clip-notice").textContent="Link copied"}catch{u("#clip-notice").textContent="Copy the Open clip link manually"}};let X=()=>!!i.body.classList?.contains?.("embed"),G=()=>!!(i.body.classList?.contains?.("theater")||i.fullscreenElement===u("#stage")),Z=e.matchMedia?.("(max-width: 900px), (max-height: 540px)"),W=e.matchMedia?.("(max-width: 1199px), (max-height: 540px)"),V=!1,ee=!1,ge=()=>!X()&&!!(Z?.matches||G()&&W?.matches);function ve(){let L=u("#scene-hud-controls"),le=u("#clip-tools"),F=u("#stage-tools-body"),H=u("#scene-hud"),Q=u("#stage");!L||!le||!F?.append||!H?.append||!Q?.append||(ge()?(L.parentNode!==F&&F.append(L),le.parentNode!==F&&F.append(le)):(L.parentNode!==H&&H.append(L),le.parentNode!==Q&&Q.append(le),V=!1))}function Re(){ve();let L=G(),le=!X()&&L&&!!W?.matches;le||(ee=!1);let F=u("#stage");F?.dataset&&(F.dataset.hud=ee?"hidden":"visible",F.dataset.overlayMode=le?"expanded":ge()?"compact":"default");let H=u("#overlay-hud-toggle");H.setAttribute("aria-pressed",String(ee)),H.setAttribute("aria-label",ee?"Show controls":"Hide controls");let Q=!!a?.isDockOpen?.(),ue=u("#overlay-insights");ue.setAttribute("aria-expanded",String(Q)),ue.setAttribute("aria-label",Q?"Hide insights":"Show insights");let D=V&&ge()&&!ee;u("#stage-tools-panel").hidden=!D,u("#overlay-tools").setAttribute("aria-expanded",String(D)),u("#overlay-scrim").hidden=!(D||Q);let z=i.fullscreenEnabled===!1&&!X(),J=z||!L;u("#fullscreen").hidden=z,u("#tools-fullscreen").hidden=J,u("#stage-tools-view").hidden=J,u("#tools-fullscreen").textContent=i.fullscreenElement?"Exit fullscreen":"Fullscreen",s?.invalidateLayout?.()}u("#overlay-insights").onclick=()=>{let L=!a?.isDockOpen?.();L&&(V=!1,ee=!1),a?.setDockOpen?.(L),Re()},u("#dock-close").onclick=()=>{a?.setDockOpen?.(!1),Re(),u("#overlay-insights").focus?.()},u("#overlay-tools").onclick=()=>{let L=!V;L&&(ee=!1,a?.setDockOpen?.(!1)),V=L,Re()},u("#stage-tools-close").onclick=()=>{V=!1,Re(),u("#overlay-tools").focus?.()},u("#overlay-scrim").onclick=()=>{V=!1,a?.setDockOpen?.(!1),Re()},u("#overlay-hud-toggle").onclick=()=>{ee=!ee,ee&&(V=!1,a?.setDockOpen?.(!1)),Re()},u("#overlay-expand").onclick=()=>{u("#theater").click()},u("#overlay-exit").onclick=()=>{i.fullscreenElement?u("#fullscreen").click():i.body.classList?.contains?.("theater")&&u("#theater").click()},u("#tools-step-back").onclick=()=>w("step_back"),u("#tools-step-forward").onclick=()=>w("step"),u("#tools-fullscreen").onclick=()=>{V=!1,Re(),u("#fullscreen").click()},u("#scene-reset").addEventListener("click",()=>{V&&(V=!1,Re())}),u("#theater").onclick=()=>{let L=i.body.classList.toggle("theater");u("#theater").setAttribute("aria-pressed",String(L)),L||(V=!1,ee=!1),a?.layout?.(),Re()},u("#fullscreen").onclick=async()=>{try{i.fullscreenElement?await i.exitFullscreen():await u("#stage").requestFullscreen()}catch{!X()&&!i.body.classList?.contains?.("theater")?u("#theater").click():f.textContent="Fullscreen is not available in this browser."}},i.addEventListener("fullscreenchange",()=>{u("#fullscreen").textContent=i.fullscreenElement?"Exit fullscreen":"Fullscreen",i.fullscreenElement||(V=!1,ee=!1),a?.layout?.(),Re()}),Z?.addEventListener?.("change",Re),W?.addEventListener?.("change",()=>{a?.layout?.(),Re()}),Re(),e.addEventListener("keydown",L=>{if(L.defaultPrevented||L.isComposing||L.ctrlKey||L.metaKey||L.altKey||L.repeat||L.target.isContentEditable)return;if(L.key==="Escape"&&!L.target.closest("input,select,textarea")){if(V||a?.isDockOpen?.()){L.preventDefault(),V=!1,a?.setDockOpen?.(!1),Re();return}if(m?.inspection?.selected_tag){L.preventDefault(),w("select",{tag:null});return}}let le=L.key.toLowerCase(),F=le==="h"&&u("#stage")?.dataset?.overlayMode==="expanded",H=le==="f"?"#fullscreen":le==="t"?"#theater":le==="h"?F?"#overlay-insights":"#dock-toggle":null;if(H){if(L.target.closest("input,select,textarea,[role=textbox],[role=combobox]")||le==="h"&&!F&&u("#match-dock").hidden)return;let D=u(H);if(D.disabled)return;L.preventDefault(),D.click();return}if(L.target.closest("input,select,textarea,button,summary,[role=tab],[role=button],.match-dock"))return;let Q=L.key==="-"?-1:["+","="].includes(L.key)?1:0;if(Q){let D=u("#speed");if(D.disabled)return;L.preventDefault();let z=[...D.options].map(ce=>Number(ce.value)),J=z.indexOf(Number(D.value));if(J<0)return;let te=Math.max(0,Math.min(z.length-1,J+Q));te!==J&&(D.value=String(z[te]),D.onchange({target:D}));return}let ue=L.code==="Space"?u("#pause"):L.key==="."?u("#step"):L.key===","?u("#step-back"):L.key==="ArrowLeft"?u("#skip-back"):L.key==="ArrowRight"?u("#skip-forward"):null;ue&&!ue.disabled&&(L.preventDefault(),ue.click())});let Le=[...i.querySelectorAll('[role="tab"]')];function Fe(L,le=!1){Le.forEach(F=>{let H=F===L;F.setAttribute("aria-selected",String(H)),F.tabIndex=H?0:-1,i.getElementById(F.getAttribute("aria-controls")).hidden=!H}),le&&L.focus(),i.dispatchEvent(new CustomEvent("viewer-tab-changed",{detail:L.id}))}i.addEventListener("viewer-tab",L=>{L.detail==="units"&&Fe(u("#tab-units"),!0)}),Le.forEach((L,le)=>{L.onclick=()=>Fe(L),L.onkeydown=F=>{let H=null;F.key==="ArrowRight"&&(H=Le[(le+1)%Le.length]),F.key==="ArrowLeft"&&(H=Le[(le-1+Le.length)%Le.length]),F.key==="Home"&&(H=Le[0]),F.key==="End"&&(H=Le[Le.length-1]),H&&(F.preventDefault(),Fe(H,!0))}});async function re(){if(M(),o){u("#scrubber-wrap").hidden=!0;try{await o.start()}catch(F){f.textContent=String(F),f.dataset.tone="error",s?.fail(String(F))}return}let L=t.pathname.match(/^\/watch\/([A-Za-z0-9_-]{1,64})$/),le=L?L[1]:null;if(!le)try{let H=await(await n("/lobby/status",{cache:"no-store",signal:AbortSignal.timeout(5e3)})).json();if(H.enabled){t.replace("/");return}le=H.timeline_id}catch(F){f.textContent=String(F),f.dataset.tone="error";return}if(!le){f.textContent="No replay timeline available.",f.dataset.tone="error";return}d.textContent="Loading\u2026",u("#scene-empty-title").textContent="Loading replay\u2026",u("#scene-empty-detail").textContent="Preparing terrain and replay timeline.";try{await r.start(le,{onUpdate:E,onError:F=>{f.textContent=F,f.dataset.tone="error"}}),u("#scene-empty").hidden=!0,u("#connection-dot").dataset.state="connected",f.textContent=""}catch(F){g=!0;let H=String(F);d.textContent="Unavailable",u("#connection-dot").dataset.state="disconnected",f.textContent=H,f.dataset.tone="error",u("#scene-empty").hidden=!1,u("#scene-empty-title").textContent="Replay unavailable",u("#scene-empty-detail").textContent=H,s?.fail(H)}}return P(),re(),e.addEventListener("pagehide",()=>{b?.abort(),r?.stop(),o?.stop?.(),s?.stop()}),{setState(L){m=L,M()},setReplayStartFailed(L){g=L},showState:_,enableControls:M}}var em=null;function Ab(i){return em??=new TextDecoder("utf-8",{fatal:!0}),em.decode(i)}var Fo=!0;function tm(i,e){return i<e?-1:i>e?1:0}var lc=class{constructor(e,t=0,n=e.length){this.bytes=e,this.pos=t,this.end=n}readU8(){if(this.pos>=this.end)throw new Error("Truncated SC2C chunk");return this.bytes[this.pos++]}readSlice(e){if(e<0||this.pos+e>this.end)throw new Error("Truncated SC2C chunk");let t=this.bytes.subarray(this.pos,this.pos+e);return this.pos+=e,t}readCount(e=1){let t=this.readUvarint(),n=Math.floor((this.end-this.pos)/e);if(t>n)throw new Error("Truncated SC2C chunk");return t}readUvarint(){let e=0,t=1,n=this.bytes,s=this.end,r=this.pos;for(;;){if(r>=s||t>562949953421312)throw new Error("Truncated or invalid varint in SC2C chunk");let o=n[r++];if(e+=(o&127)*t,(o&128)===0){if(!Number.isSafeInteger(e))throw new Error("Varint exceeds safe integer range in SC2C chunk");return this.pos=r,e}t*=128}}readSvarint(){let e=this.readUvarint();return e%2===0?e/2:-(e+1)/2}readBigUvarint(){let e=0n,t=0n,n=this.bytes,s=this.end,r=this.pos;for(;;){if(r>=s||t>70n)throw new Error("Truncated or invalid uint64 varint in SC2C chunk");let o=n[r++];if(e|=BigInt(o&127)<<t,(o&128)===0)return this.pos=r,e;t+=7n}}readOptIntTuple(e,t){let n=this.readU8();if(n===0)return null;if(n===1){if(t===null)throw new Error("Invalid optional tuple tag in SC2C chunk");return t}if(n!==2)throw new Error("Invalid optional tuple tag in SC2C chunk");let s=new Array(e);for(let r=0;r<e;r++){let o=this.readUvarint();s[r]=o===0?null:o-1}return s}};function Cb(i){let e=i&1?"research":"unit",t=i>>1&3,n;if(t===0)n=null;else if(t===1)n=!1;else if(t===2)n=!0;else throw new Error("Invalid product is_structure bits in SC2C chunk");return{kind:e,is_structure:n}}function Rb(i){let e=i.readUvarint(),t=new Array(6);for(let n=0;n<6;n++){let s=Math.floor(e/4**n)&3;if(s===0)t[n]=null;else if(s===1)t[n]=0;else if(s===2)t[n]=i.readUvarint()/1e3;else throw new Error("Invalid vitals code in SC2C chunk")}return t}function Ib(i,e){let t=new Uint8Array(e);for(let n=0;n<e;n++)t[n]=i[n>>3]>>7-(n&7)&1;return t}function nm(i,e=!1){let t=i.slice();return e&&(t[4]=i[4].slice()),t}function im(i){for(;i.length<16;)i.push(null);return i}function sm(i){let e=i instanceof Uint8Array?i:i instanceof ArrayBuffer?new Uint8Array(i):null;if(!e||e.length<6)throw new Error("Invalid SC2C chunk buffer");if(e[0]!==83||e[1]!==67||e[2]!==50||e[3]!==67)throw new Error("Invalid SC2C chunk magic");if(e[4]!==2)throw new Error(`Unsupported SC2C chunk version: ${e[4]}`);if(e[5]&-2)throw new Error(`Unsupported SC2C chunk flags: ${e[5]}`);let t=new lc(e,6),n=t.readUvarint(),s=t.readSvarint(),r=t.readSvarint(),o=t.readUvarint();if(o<1)throw new Error("SC2C chunk must contain at least one frame");let a=t.readUvarint();if(a!==26)throw new Error(`Unexpected SC2C stream count: ${a}`);let l=new Array(26),c=0;for(let q=0;q<26;q++){let he=t.readUvarint();if(he>e.length-t.pos-c)throw new Error("SC2C stream lengths do not match payload size");l[q]=he,c+=he}if(t.pos+c!==e.length)throw new Error("SC2C stream lengths do not match payload size");let h=new Array(26),u=t.pos;for(let q=0;q<26;q++)h[q]=new lc(e,u,u+l[q]),u+=l[q];let[d,f,m,y,p,g,b,A,x,S,M,E,_,w,N,R,C,O,P,U,X,G,Z,W,V,ee]=h,ge=d.readCount(1),ve=new Array(ge);for(let q=0;q<ge;q++)ve[q]=Ab(d.readSlice(d.readUvarint()));let Re=q=>{if(q<0||q>=ve.length)throw new Error("Invalid string index in SC2C chunk");return ve[q]},Le=f.readCount(3),Fe=new Array(Le);for(let q=0;q<Le;q++){let he=f.readUvarint(),be=Re(f.readUvarint()),{kind:Ee,is_structure:we}=Cb(f.readU8());Fe[q]={id:he,name:be,kind:Ee,is_structure:we}}let re=q=>{if(q<0||q>=Fe.length)throw new Error("Invalid product index in SC2C chunk");return Fe[q]},L=m.readCount(3),le=new Array(L);for(let q=0;q<L;q++){let he=m.readUvarint(),be=Re(m.readUvarint()),Ee=m.readUvarint(),we=Ee===0?null:re(Ee-1);le[q]=[he,be,we]}let F=q=>{if(q<0||q>=le.length)throw new Error("Invalid ability index in SC2C chunk");return le[q]},H=y.readCount(1),Q=new Array(H),ue=0n;for(let q=0;q<H;q++){let he=y.readBigUvarint();if(q>0&&he===0n)throw new Error("Tags in SC2C chunk must be strictly ascending");ue+=he,Q[q]=ue.toString()}let D=q=>{if(q<0||q>=Q.length)throw new Error("Invalid tag index in SC2C chunk");return Q[q]};function z(){let q=Z.readU8();if(q===255)return null;if(q===0)return 0;let he=new Array(q);for(let be=0;be<q;be++){let Ee=Z.readU8(),[we,Ae,ze]=F(Z.readUvarint()),Ke=Ee&1?Z.readUvarint()/1e3:null,Je=Ee&2?Z.readUvarint():null,$=Je!==null?D(Je):null,Se;Ee&4?Se=Re(Z.readUvarint()):Ee&64?Se=null:Je!==null?Se=Fo:Se=null;let de;if(Ee&8){let me=Z.readSvarint()/1e3,Xe=Z.readSvarint()/1e3;de=Ee&16?[me,Xe,Z.readSvarint()/1e3]:[me,Xe]}else Ee&32?de=null:Je!==null?de=Fo:de=null;let Ce=ze?[ze.id,ze.name,ze.kind,ze.is_structure]:null,Te=[we,Ae,Ke,Ce,$,Se,de];for(;Te.length>2&&Te[Te.length-1]===null;)Te.pop();he[be]=Te}return he}let J=new Map,te=new Map,ce=new Map,oe=new Map,fe=new Map,pe=null,Ie=null,k=new Map,Me=new Map,Ve=null,I=0,v=0,K=null,j=0,se=s;if(o>Math.floor((p.end-p.pos)/3))throw new Error("Truncated SC2C chunk");let _e=new Array(o),ye=[];for(let q=0;q<o;q++){let he=j+p.readSvarint(),be=se+p.readSvarint();j=he,se=be;let Ee=p.readU8();if(Ee&64){if(!(e[5]&1))throw new Error("Missing SC2C effects flag");ye=[];let ft=p.readUvarint();for(let Ze=0;Ze<ft;Ze++)ye.push([p.readUvarint(),p.readSvarint(),p.readSvarint()/1e3,p.readSvarint()/1e3,p.readSvarint()/1e3])}let we=!!(Ee&1),Ae=!!(Ee&2),ze=!!(Ee&4),Ke=!!(Ee&8),Je=!!(Ee&16),$=!!(Ee&32),Se=Ke?Re(p.readUvarint()):null,de=Je?p.readUvarint():0,Ce=Je?p.readUvarint():0;if(!we)Ve=null,K=null;else if(Ae){let ft=ee.readU8(),Ze;if(ft===0){let pt=ee.readUvarint(),Ne=ee.readUvarint(),wt=pt*Ne;if(pt<1||Ne<1||pt>1024||Ne>1024||wt>1048576)throw new Error("Invalid creep grid dimensions in SC2C chunk");I=pt,v=Ne;let Ut=wt+7>>3;Ze=new Uint8Array(ee.readSlice(Ut))}else if(ft===1){if(!Ve)throw new Error("Creep XOR diff without base grid in SC2C chunk");let pt=ee.readSlice(Ve.length);Ze=new Uint8Array(Ve.length);for(let Ne=0;Ne<Ze.length;Ne++)Ze[Ne]=Ve[Ne]^pt[Ne]}else throw new Error(`Invalid creep mode in SC2C chunk: ${ft}`);Ve=Ze,K={width:I,height:v,encoding:"u1-raw",origin:"bottom_left",_decoded:Ib(Ze,I*v)}}if($){let ft=V.readU8();if(ft===0)Ie=null,k=new Map,Me=new Map;else if(ft===1){let Ze=V.readUvarint();k=new Map,Me=new Map,Ie={available:!1,game_loop:be,frame_id:he,scope:"current_visible_observation",error:Ze===0?null:Re(Ze-1),production:[],inventory:[],omitted_production:0,omitted_inventory:0,unresolved_orders:0}}else if(ft===2||ft===3){ft===2&&(k=new Map,Me=new Map);let Ze=V.readU8(),pt=Ze&1?Re(V.readUvarint()):null,Ne=Ze&2?V.readUvarint():0,wt=Ze&4?V.readUvarint():0,Ut=Ze&8?V.readUvarint():0;if(ft===3){let Be=V.readUvarint();for(let Qe=0;Qe<Be;Qe++){let dt=V.readUvarint(),Ct=V.readUvarint();k.delete(`${dt}:${Ct}`)}}let it=V.readUvarint();for(let Be=0;Be<it;Be++){let Qe=V.readUvarint(),dt=V.readUvarint(),Ct=re(dt),vn=V.readUvarint(),jn=V.readU8(),ws=new Array(jn);for(let ji=0;ji<jn;ji++)ws[ji]=V.readUvarint()/1e3;let Ji=V.readUvarint();k.set(`${Qe}:${dt}`,{player_id:Qe,id:Ct.id,name:Ct.name,kind:Ct.kind,is_structure:Ct.is_structure,count:vn,progress:ws,unknown_progress:Ji,more:vn-jn-Ji})}if(ft===3){let Be=V.readUvarint();for(let Qe=0;Qe<Be;Qe++){let dt=V.readUvarint(),Ct=V.readUvarint();Me.delete(`${dt}:${Ct}`)}}let At=V.readUvarint();for(let Be=0;Be<At;Be++){let Qe=V.readUvarint(),dt=V.readUvarint(),Ct=re(dt),vn=V.readUvarint(),jn=V.readUvarint();Me.set(`${Qe}:${dt}`,{player_id:Qe,id:Ct.id,name:Ct.name,kind:Ct.kind,is_structure:Ct.is_structure,ready:vn,pending:jn})}let Ot=[...k.values()].sort((Be,Qe)=>Be.player_id-Qe.player_id||+(Be.kind!=="unit")-+(Qe.kind!=="unit")||tm(Be.name,Qe.name)||Be.id-Qe.id),ut=[...Me.values()].sort((Be,Qe)=>Be.player_id-Qe.player_id||tm(Be.name,Qe.name)||Be.id-Qe.id);Ie={available:!0,game_loop:be,frame_id:he,scope:"current_visible_observation",error:pt,production:Ot,inventory:ut,omitted_production:Ne,omitted_inventory:wt,unresolved_orders:Ut}}else throw new Error(`Invalid activity op in SC2C chunk: ${ft}`)}else Ie!==null&&(Ie={...Ie,game_loop:be,frame_id:he});let Te=!1,me=new Set;if(q>0){let ft=g.readUvarint(),Ze=0;for(let pt=0;pt<ft;pt++)Ze+=g.readUvarint(),J.delete(Ze),te.delete(Ze)}let Xe=b.readUvarint(),He=0;for(let ft=0;ft<Xe;ft++){He+=b.readUvarint();let Ze=D(He),pt=b.readUvarint(),Ne=b.readUvarint(),wt=b.readSvarint(),Ut=b.readSvarint(),it=b.readSvarint(),At=b.readUvarint(),Ot=b.readUvarint(),ut=b.readU8(),Be=ut&1?null:b.readSvarint(),Qe=ut&2?null:b.readUvarint(),dt=ut&4?null:b.readUvarint(),Ct=ut&8?null:b.readUvarint();J.set(He,[pt,Ne,wt,Ut,it,At,Be,Qe,dt,Ot,Ct]),te.set(He,[Ze,pt,Ne,wt/1e3,Ut/1e3,it/1e3,At/1e3,Be===null?null:Be/1e4,Qe===null?null:Qe/1e3,dt===null?null:dt/1e3,Ot,Ct===null?null:Ct/1e3])}let vt=new Map;if(q>0){let ft=A.readUvarint(),Ze=0;for(let pt=0;pt<ft;pt++){Ze+=A.readUvarint();let Ne=J.get(Ze);if(!Ne)throw new Error("Unit update references missing unit in SC2C chunk");let wt=x.readU8(),Ut=!1,it=!1,At=!1;if(wt&3){let Be=ce.get(Ze),Qe=Be?Be[0]:0,dt=Be?Be[1]:0,Ct=wt&1?Qe+S.readSvarint():0,vn=wt&2?dt+M.readSvarint():0;Ne[2]+=Ct,Ne[3]+=vn,vt.set(Ze,[Ct,vn])}if(wt&4&&(Ne[4]+=E.readSvarint()),wt&8){if(Ne[6]===null)throw new Error("Linear facing delta on null facing in SC2C chunk");Ne[6]+=_.readSvarint()}if(wt&16){if(Ne[7]===null)throw new Error("Linear hp delta on null hp in SC2C chunk");Ne[7]+=w.readSvarint()}if(wt&32){if(Ne[8]===null)throw new Error("Linear build delta on null build in SC2C chunk");Ne[8]+=N.readSvarint(),At=!0}if(wt&64){if(Ne[10]===null)throw new Error("Linear cd delta on null cd in SC2C chunk");Ne[10]+=R.readSvarint()}if(wt&128){let Be=C.readU8();Be&1&&(Ne[0]=C.readUvarint(),it=!0),Be&2&&(Ne[1]=C.readUvarint(),Ut=!0),Be&4&&(Ne[5]=C.readUvarint()),Be&8&&(Ne[9]=C.readUvarint()),Be&16&&(Ne[6]=C.readU8()===0?null:C.readSvarint()),Be&32&&(Ne[7]=C.readU8()===0?null:C.readUvarint()),Be&64&&(Ne[8]=C.readU8()===0?null:C.readUvarint(),At=!0),Be&128&&(Ne[10]=C.readU8()===0?null:C.readUvarint())}let Ot=[Q[Ze],Ne[0],Ne[1],Ne[2]/1e3,Ne[3]/1e3,Ne[4]/1e3,Ne[5]/1e3,Ne[6]===null?null:Ne[6]/1e4,Ne[7]===null?null:Ne[7]/1e3,Ne[8]===null?null:Ne[8]/1e3,Ne[9],Ne[10]===null?null:Ne[10]/1e3];te.set(Ze,Ot);let ut=fe.get(Ze)||0;if(ut&&(Ut&&ut&1||it&&ut&2||At&&ut&4)){let Be=Q[Ze],Qe=oe.get(Be);if(Qe){let dt=nm(Qe,!1);ut&1&&(dt[1]=Ot[2]),ut&2&&(dt[2]=Ot[1]),ut&4&&(dt[5]=Ot[9]),oe.set(Be,dt),me.add(Ze),Te=!0}}}}if(ce=vt,q>0){let ft=O.readUvarint(),Ze=0;for(let pt=0;pt<ft;pt++){Ze+=O.readUvarint();let Ne=D(Ze);oe.delete(Ne),fe.delete(Ze),Te=!0}}let gt=P.readUvarint(),an=0;for(let ft=0;ft<gt;ft++){an+=P.readUvarint();let Ze=D(an),pt=te.get(an)||null,Ne=P.readUvarint(),wt=0,Ut;if(Ne&1)Ut=P.readUvarint();else{if(!pt)throw new Error("Synced detail player_id missing unit in SC2C chunk");Ut=pt[2],wt|=1}let it;if(Ne&2)it=P.readUvarint();else{if(!pt)throw new Error("Synced detail type_id missing unit in SC2C chunk");it=pt[1],wt|=2}let At=Ne&4?Re(P.readUvarint()):null,Ot;if(Ne&8){let Tn=P.readUvarint();Ot=Tn===0?null:(Tn-1)/1e3}else{if(!pt)throw new Error("Synced detail bp missing unit in SC2C chunk");Ot=pt[9],wt|=4}let ut=Ne&16?P.readOptIntTuple(3,null):[0,0,0],Be=Ne&32?P.readOptIntTuple(2,null):[0,0],Qe=null;if(Ne&64){let Tn=P.readUvarint(),T=P.readUvarint();Qe=[Tn===0?null:Tn-1,T===0?null:T-1]}let dt=Ne&128?z():0,Ct=Ne&256&&P.readUvarint()||null,vn=null;if(Ne&512){let Tn=P.readCount(1);vn=new Array(Tn);for(let T=0;T<Tn;T++)vn[T]=D(P.readUvarint())}let jn=Ne&1024&&P.readUvarint()||null,ws=Ne&2048?D(P.readUvarint()):null,Ji=null;if(Ne&4096){let Tn=P.readU8(),T=P.readSvarint()/1e3,Y=P.readSvarint()/1e3;Ji=Tn?[T,Y,P.readSvarint()/1e3]:[T,Y]}let ji=P.readUvarint(),dc=Rb(P);fe.set(an,wt),oe.set(Ze,[Ze,Ut,it,At,dc,Ot,ji,ut,Be,Qe,dt,Ct,vn,jn,ws,Ji]),me.add(an),Te=!0}if(q>0){let ft=U.readUvarint(),Ze=0;for(let pt=0;pt<ft;pt++){Ze+=U.readUvarint();let Ne=D(Ze),wt=oe.get(Ne);if(!wt)throw new Error("Detail update references missing detail in SC2C chunk");let Ut=X.readU8(),it=me.has(Ze)?im(wt):im(nm(wt,!1));me.has(Ze)||(oe.set(Ne,it),me.add(Ze));let At=fe.get(Ze)||0,Ot=te.get(Ze)||null;if(Ut&1){it[4]=it[4].slice();let ut=G.readU8(),Be=!!(ut&64);for(let Qe=0;Qe<6;Qe++)if(ut&1<<Qe)if(Be){let dt=G.readUvarint();it[4][Qe]=dt===0?null:(dt-1)/1e3}else{if(it[4][Qe]===null)throw new Error("Linear vital delta on null vital in SC2C chunk");let dt=Math.round(it[4][Qe]*1e3);it[4][Qe]=(dt+G.readSvarint())/1e3}}if(Ut&2&&(it[10]=z()),Ut&4){let ut=W.readUvarint();if(ut===0)it[5]=null,At&=-5;else if(ut===1){if(!Ot)throw new Error("Synced detail bp missing unit in SC2C chunk");it[5]=Ot[9],At|=4}else it[5]=(ut-2)/1e3,At&=-5}if(Ut&8&&(it[6]=W.readUvarint()),Ut&16&&(it[8]=W.readOptIntTuple(2,[0,0])),Ut&32&&(it[7]=W.readOptIntTuple(3,[0,0,0])),Ut&64&&(it[9]=W.readOptIntTuple(2,null)),Ut&128){let ut=W.readU8();if(ut&1){let Be=W.readUvarint();if(Be===0){if(!Ot)throw new Error("Synced detail player_id missing unit in SC2C chunk");it[1]=Ot[2],At|=1}else it[1]=Be-1,At&=-2}if(ut&2){let Be=W.readUvarint();if(Be===0){if(!Ot)throw new Error("Synced detail type_id missing unit in SC2C chunk");it[2]=Ot[1],At|=2}else it[2]=Be-1,At&=-3}if(ut&4){let Be=W.readUvarint();it[3]=Be===0?null:Re(Be-1)}if(ut&8&&(it[11]=W.readUvarint()||null),ut&16){let Be=W.readCount(1);if(Be===0)it[12]=null;else{let Qe=new Array(Be);for(let dt=0;dt<Be;dt++)Qe[dt]=D(W.readUvarint());it[12]=Qe}}if(ut&32&&(it[13]=W.readUvarint()||null),ut&64){let Be=W.readUvarint();it[14]=Be===0?null:D(Be-1)}if(ut&128){let Be=W.readU8();if(Be===0)it[15]=null;else if(Be===1)it[15]=[W.readSvarint()/1e3,W.readSvarint()/1e3];else if(Be===2)it[15]=[W.readSvarint()/1e3,W.readSvarint()/1e3,W.readSvarint()/1e3];else throw new Error("Invalid explicit_pos mode in SC2C chunk")}}fe.set(Ze,At),Te=!0}}(Te||!pe)&&(pe=new Map(oe));let Nn=[...te.values()];_e[q]={frame_id:he,game_loop:be,units:Nn,_unitsByTag:null,get unitsByTag(){return this._unitsByTag||(this._unitsByTag=new Map(this.units.map(ft=>[ft[0],ft]))),this._unitsByTag},omitted_units:de,effects:ye,creep_available:we,creep:K,activity:Ie,details_available:ze,details_error:Se,omitted_details:Ce,detailsByTag:pe}}for(let q=0;q<26;q++)if(h[q].pos!==h[q].end)throw new Error(`Trailing bytes in SC2C stream ${q}`);return{index:n,start_loop:s,end_loop:r,frames:_e}}var Pb=new Intl.NumberFormat("en",{maximumFractionDigits:1}),nt=i=>i==null?"\u2014":Pb.format(i);function Ss(i){let e=Math.floor((i||0)*5/112);return`${String(Math.floor(e/60)).padStart(2,"0")}:${String(e%60).padStart(2,"0")}`}var Jn=i=>String(i).replace(/([a-z])([A-Z])/g,"$1 $2").replace(/([a-zA-Z])([0-9])/g,"$1 $2").replace(/\b(\w+)(?:\s+\1)+\b/gi,"$1"),Pu=i=>String(i||"").toLowerCase().replace(/[\s_-]+/g,"");function _t(i,e){i&&i.textContent!==e&&(i.textContent=e)}function cc(i){return(e,t,n)=>{let s=i.createElement(e);return t&&(s.className=t),n!==void 0&&(s.textContent=n),s}}var Lb=8,Nb=336;function Oo(i){return i===0?null:i===2}function Db(i,e=null,t=null){if(!Array.isArray(i))return i;let n=i[3]??null,s=i[4]??null,r=s!==null&&t&&t.get(s)||null,o=i[5]===Fo?r?e?.get(r[1])??null:null:i[5]??null,a=i[6]??null,l=a===Fo?r?{x:r[3],y:r[4],z:r[5]}:null:a?{x:a[0],y:a[1],z:a.length>2?a[2]:null}:null;return{ability_id:i[0],name:i[1],progress:i[2]??null,product:n?{id:n[0],name:n[1],kind:n[2],is_structure:n[3]}:null,target_tag:s,target_name:o,target_position:l}}function rm(i){return Array.isArray(i)?i[0]:i.tag}function Lu(i,e,t,n=null){if(!i||!Array.isArray(i))return i||null;let s=i[0],r=i[1],o=i[2],a=i[3]!==null&&i[3]!==void 0?i[3]:t?.get(o)||`Type #${o}`,l=i[4],c=i[5]??null,h=i[6]||0,u=Oo(h&3),d=Oo(h>>2&3),f=Oo(h>>4&3),m=!!(h&64),y=!!(h&128),p=!!(h&256),g=!!(h&512),b=!!(h&1024),A=Oo(h>>11&3),x=Oo(h>>13&3),S=i[7],M=S===0?[0,0,0]:S==null?[null,null,null]:[S[0],S[1],S[2]],E=i[8],_=E===0?[0,0]:E==null?[null,null]:[E[0],E[1]],w=i[9],N=w==null?[null,null]:[w[0],w[1]],R=i[10],C=R===0?[]:R==null?null:R.map(W=>Db(W,t,n)),O=i[11]||0,P=i[12]?[...i[12]]:[],U=i[13]||0,X=i[14]??null,G=i[15]??null,Z=null;return G!==null?Z={x:G[0],y:G[1],z:G.length>2?G[2]:null}:!b&&e&&(Z={x:e[3],y:e[4],z:e[5]}),{tag:s,player_id:r,type_id:o,name:a,is_structure:m,health:l[0],health_max:l[1],build_progress:c,loaded:y,vitals:{health:l[0],health_max:l[1],shield:l[2],shield_max:l[3],energy:l[4],energy_max:l[5]},position:Z,upgrades:{attack:M[0],armor:M[1],shield:M[2]},assigned_harvesters:_[0],ideal_harvesters:_[1],cargo_taken:N[0],cargo_max:N[1],flying:u,burrowed:d,hallucination:f,cloaked:A,detected:x,orders:C,omitted_orders:O,passengers:P,omitted_passengers:U,container_tag:X,can_focus:p,focus_source:p?g?"transport":"unit":null}}function Nu(i){let e=new Map,t=new Map,n=null,s=null,r=null,o=[];for(let a of i.frames){if(a.units){e.clear();for(let c of a.units)e.set(c[0],c)}else if(a.units_delta){for(let c of a.units_delta.del)e.delete(c);for(let c of a.units_delta.set)e.set(c[0],c)}if(a.creep!==null&&a.creep!==void 0?s=a.creep:a.creep_available||(s=null),a.activity_unchanged?r!==null&&(r={...r,game_loop:a.game_loop,frame_id:a.frame_id}):r=a.activity??null,a.details){t.clear();for(let c of a.details)t.set(rm(c),c);n=new Map(t)}else if(a.details_delta)if(a.details_delta.del.length>0||a.details_delta.set.length>0){for(let h of a.details_delta.del)t.delete(h);for(let h of a.details_delta.set)t.set(rm(h),h);n=new Map(t)}else n||(n=new Map(t));let l=[...e.values()];o.push({frame_id:a.frame_id,game_loop:a.game_loop,units:l,_unitsByTag:null,get unitsByTag(){return this._unitsByTag||(this._unitsByTag=new Map(this.units.map(c=>[c[0],c]))),this._unitsByTag},omitted_units:a.omitted_units||0,effects:a.effects??[],creep_available:!!a.creep_available,creep:s,activity:r,details_available:!!a.details_available,details_error:a.details_error||null,omitted_details:a.omitted_details||0,detailsByTag:n||new Map})}return{index:i.index,start_loop:i.start_loop,end_loop:i.end_loop,frames:o}}function Zi(i,e,t){let n=0,s=i.length;for(;n<s;){let r=n+s>>1;e(i[r])<=t?n=r+1:s=r}return n}function Du(i,e,t,n){if(!i)return null;let s=i.participants||[],r=i.timelines||{},o=s.map(h=>{let u=r[String(h.id)]||[],d=Zi(u,m=>m.sample_loop,e),f=d>0?{...u[d-1],age_loops:e-u[d-1].sample_loop}:null;return{...h,stats:f}}),a=null;if(i.deaths_available){let h=i.deaths||[],u=Zi(h,m=>m[0],e-Nb),d=Zi(h,m=>m[0],e),f=new Map;for(let m=u;m<d;m++){let[,y,p]=h[m],g=`${y}\0${p}`,b=f.get(g);b?b.count++:f.set(g,{player_id:y,name:p,count:1})}a=[...f.values()].sort((m,y)=>m.player_id-y.player_id||m.name.localeCompare(y.name))}let l=null,c=0;if(Array.isArray(i.chat)){let h=Zi(i.chat,u=>u.game_loop,e);c=Math.max(0,h-128),l=i.chat.slice(Math.max(0,h-128),h)}return{game_loop:e,tracker_available:!!i.tracker_available,error:i.error||null,players:o,recent_deaths:a,chat:l,chat_omitted:c,frame_id:t,activity:n,timing:"capture_boundary"}}var Ub=15,Fb=new Set(["SCV","Probe","Drone","DroneBurrowed","MULE"]),Ob=/^(MULE|Larva|Egg|Broodling|Locust|Interceptor|AutoTurret|AdeptPhaseShift|DisruptorPhased|KD8Charge|Changeling)/;function Bb(i,e,t,n){if(Array.isArray(t)&&Array.isArray(n)){let[s,r,o,a]=t[4],[l,c,h,u]=n[4],d=(f,m,y,p)=>typeof f=="number"&&typeof m=="number"&&y===p&&m<f;return d(s,l,r,c)||d(o,h,a,u)}return i[1]===e[1]&&i[8]!==null&&e[8]!==null&&e[8]<i[8]}function kb(i,e,t,n,s){let r=e?.deaths_available&&e.deaths||[],o=new Set,a=[],l=null;for(let c of i){if(c.game_loop>s)break;if(l&&c.game_loop>n){let h=Zi(r,d=>d[0],l.game_loop),u=Zi(r,d=>d[0],c.game_loop);for(let[d,f]of l.unitsByTag){let m=f[2];if(m<1||m>15)continue;let y=t.get(f[1])||"",p=c.unitsByTag.get(d);if(p){!(f[10]&4)&&!Fb.has(y)&&Bb(f,p,l.detailsByTag.get(d),c.detailsByTag.get(d))&&a.push([p[3],p[4]]);continue}if(!Ob.test(y)){for(let g=h;g<u;g++)if(!o.has(g)&&r[g][1]===m&&r[g][2]===y){o.add(g),a.push([f[3],f[4]]);break}}}}l=c}return a}function zb(i,e,t,n,s){let r=kb(i,e,t,n,s);if(!r.length)return null;let o=new Map;for(let[p,g]of r){let b=`${Math.floor(p)},${Math.floor(g)}`,A=o.get(b);A?A.count++:o.set(b,{x:p,y:g,count:1})}let a=(p,g,b)=>Math.hypot(p.x-g,p.y-b)<=Ub,l=null,c=0;for(let p of o.values()){let g=0;for(let b of o.values())a(p,b.x,b.y)&&(g+=b.count);g>c&&(c=g,l=p)}let h=r.filter(([p,g])=>a(l,p,g)),u=h.map(p=>p[0]),d=h.map(p=>p[1]),f={x:Math.min(...u),y:Math.min(...d)},m={x:Math.max(...u),y:Math.max(...d)},y=p=>Math.round(p*1e3)/1e3;return{start_loop:n,end_loop:s,center:{x:y((f.x+m.x)/2),y:y((f.y+m.y)/2)},min:f,max:m,span:y(Math.max(m.x-f.x,m.y-f.y)),events:h.length}}function Hb(i,e){if(!Array.isArray(i))return i;let t=i[2],n=i[6]||0,s=i[4];return{tag:i[0],player_id:i[1],type_id:t,name:i[3]!==null&&i[3]!==void 0?i[3]:e?.get(t)||`Type #${t}`,is_structure:!!(n&64),health:s[0],health_max:s[1],build_progress:i[5]??null,loaded:!!(n&128)}}function uc(i,e,t,n=null){let s=Pu(t.get("search")||""),r=/^#[0-9]+$/.test(s)?s.slice(1):null,o=t.get("player"),a=t.get("type"),l=i?.detailsByTag?[...i.detailsByTag.values()]:i?.details||[],c=[];for(let d of l){let f=Hb(d,n);(!o||String(f.player_id)===o)&&(!a||String(f.type_id)===a)&&(r!==null?f.tag===r:!s||Pu(f.name).includes(s)||f.tag.includes(s))&&c.push(f)}c.sort((d,f)=>d.player_id-f.player_id||d.name.localeCompare(f.name)||d.tag.localeCompare(f.tag));let h=Math.max(1,Math.ceil(c.length/40)),u=Math.max(0,Math.min(Number(t.get("page")||0),h-1));return{available:!!i?.details_available,error:i?.details_error||null,omitted_units:i?.omitted_details||0,items:c.slice(u*40,(u+1)*40),page:u,pages:h,page_size:40,total:c.length,session_id:e,frame_id:i?.frame_id??0,game_loop:i?.game_loop??0}}var hc=class{constructor(e={}){this._fetch=e.fetch||((...t)=>globalThis.fetch(...t)),this._tactical=e.tacticalView||null,this._setTimeout=e.setTimeout||((...t)=>globalThis.setTimeout(...t)),this._clearTimeout=e.clearTimeout||((...t)=>globalThis.clearTimeout(...t)),this._raf=e.requestAnimationFrame||((...t)=>globalThis.requestAnimationFrame(...t)),this._cancelRaf=e.cancelAnimationFrame||((...t)=>globalThis.cancelAnimationFrame(...t)),this.timelineId=null,this.manifest=null,this.bootstrap=null,this.typeNames=new Map,this.replayMeta=null,this.chunks=new Map,this.loading=new Map,this.chunkBackoff=new Map,this.currentChunkIndex=0,this.currentFrameIndex=0,this.playheadLoop=0,this.paused=!1,this.speed=1,this.selectedTag=null,this.buffering=!1,this.unavailable=!1,this.positionRequest=0,this.sequence=0,this.lastPresentedKey="",this._cachedState=null,this._cachedNextFrame=null,this._cachedPacketA=null,this._cachedPacketB=null,this.lastTick=null,this.pollTimer=null,this.rafId=null,this.onUpdate=null,this.onError=null,this.stopped=!1}get tacticalView(){return this._tactical||globalThis.window?.TacticalView}async start(e,{onUpdate:t,onError:n}={}){if(this.stop(),this.stopped=!1,this.unavailable=!1,this.timelineId=e,this.onUpdate=t||null,this.onError=n||null,await this.waitForFirstChunk(),this.stopped)return;let s=await this._fetch(`/timelines/${encodeURIComponent(e)}/bootstrap`,{signal:AbortSignal.timeout(3e4)});if(!s.ok)throw new Error(await s.text());this.bootstrap=await s.json(),this.typeNames=new Map((this.bootstrap?.terrain?.types||[]).map(a=>[a[0],a[1]]));let r=this.bootstrap.replay;if(this.replayMeta=r?{filename:r.filename,map_name:r.map_name,build:r.build,duration_loops:Math.max(r.duration_loops||0,this.manifest.duration_loops||0),participants:r.participants||[]}:null,await this.tacticalView.startTimeline(this.bootstrap.terrain),this.stopped)return;let o=await this.loadChunk(0);if(!this.stopped)if(this.currentChunkIndex=0,this.currentFrameIndex=0,this.playheadLoop=o.start_loop,this.prefetch(1),this.present(!0),this.manifest.status!=="ready"&&this.scheduleManifestPoll(),typeof this.tacticalView?.setFrameCallback=="function")this.tacticalView.setFrameCallback(a=>{this.stopped||this.tick(a)});else{let a=l=>{this.stopped||(this.tick(l),this.rafId=this._raf(a))};this.rafId=this._raf(a)}}stop(){this.positionRequest++,this.stopped=!0,this.tacticalView?.setFrameCallback?.(null),this.pollTimer!==null&&(this._clearTimeout(this.pollTimer),this.pollTimer=null),this.rafId!==null&&(this._cancelRaf(this.rafId),this.rafId=null),this.chunks.clear(),this.loading.clear(),this.chunkBackoff.clear(),this.unavailable=!1,this.lastTick=null,this.lastPresentedKey="",this._cachedState=null,this._cachedNextFrame=null,this._cachedPacketA=null,this._cachedPacketB=null}haltUnavailable(e){this.unavailable||(this.unavailable=!0,this.paused=!0,this.buffering=!1,this.pollTimer!==null&&(this._clearTimeout(this.pollTimer),this.pollTimer=null),this.present(!0),this.onError?.(e||"Replay processing stopped or this match is no longer cached. Return to the lobby to try again."))}async fetchManifest(){let e=await this._fetch(`/timelines/${encodeURIComponent(this.timelineId)}/manifest`,{cache:"no-store",signal:AbortSignal.timeout(1e4)});if(!e.ok){let n=new Error(await e.text());throw n.status=e.status,n}let t=await e.json();return this.manifest=t,this.replayMeta&&t.duration_loops>this.replayMeta.duration_loops&&(this.replayMeta={...this.replayMeta,duration_loops:t.duration_loops}),t}async waitForFirstChunk(){for(;!this.stopped;){let e=await this.fetchManifest();if(this.notifyProgress(),e.status==="error")throw new Error(e.error||"Replay processing failed");if(e.chunks&&e.chunks.length>0)return e;await new Promise(t=>this._setTimeout(t,400))}}scheduleManifestPoll(e=1200){this.stopped||this.unavailable||(this.pollTimer=this._setTimeout(async()=>{if(!(this.stopped||this.unavailable))try{let t=await this.fetchManifest();if(this.notifyProgress(),t.status==="error"){this.haltUnavailable(t.error||"Replay processing failed. Return to the lobby to try again.");return}this.buffering&&this.currentChunkIndex+1<t.chunks.length&&(this.buffering=!1,this.prefetch(this.currentChunkIndex+1)),(t.status==="baking"||t.status==="starting")&&this.scheduleManifestPoll(1200)}catch(t){if(this.stopped)return;if(t?.status===404||t?.status===410){this.haltUnavailable();return}this.onError?.(String(t)),this.scheduleManifestPoll(3e3)}},e))}notifyProgress(e=!1){this.manifest&&this.onUpdate?.({manifest:this.manifest,playheadLoop:this.playheadLoop,paused:this.paused,speed:this.speed,buffering:this.buffering,playheadOnly:e})}async loadChunk(e){if(this.chunks.has(e)){let n=this.chunks.get(e);return this.chunks.delete(e),this.chunks.set(e,n),n}if(this.loading.has(e))return this.loading.get(e);let t=(async()=>{let n=this.manifest?.version,s=n?`?v=${encodeURIComponent(String(n))}`:"",r=await this._fetch(`/timelines/${encodeURIComponent(this.timelineId)}/chunks/${e}${s}`,{signal:AbortSignal.timeout(2e4)});if(!r.ok){let l=new Error(`Chunk ${e} unavailable`);throw l.status=r.status,l}let a=(r.headers?.get?.("content-type")||"").includes("octet-stream")||typeof r.arrayBuffer=="function"&&typeof r.json!="function"?sm(await r.arrayBuffer()):Nu(await r.json());for(this.chunkBackoff.delete(e),this.chunks.set(e,a);this.chunks.size>Lb;){let l=this.chunks.keys().next().value;if(l===this.currentChunkIndex)break;this.chunks.delete(l)}return a})().catch(n=>{throw this.chunkBackoff.set(e,Date.now()+2e3),(n?.status===404||n?.status===410)&&this.haltUnavailable(),n}).finally(()=>{this.loading.delete(e)});return this.loading.set(e,t),t}prefetch(e){this.unavailable||!this.manifest||e<0||e>=this.manifest.chunks.length||this.chunks.has(e)||this.loading.has(e)||(this.chunkBackoff.get(e)||0)>Date.now()||this.loadChunk(e).catch(()=>{})}chunkForLoop(e){let t=this.manifest?.chunks||[];if(!t.length)return 0;let n=Zi(t,s=>s.start_loop,e);return Math.max(0,Math.min(t.length-1,n-1))}buildState(e){let t=this.selectedTag&&e.detailsByTag.get(this.selectedTag)||null,n=t?Lu(t,e.unitsByTag?.get(this.selectedTag)||null,this.typeNames,e.unitsByTag||null):null,s={selected_tag:this.selectedTag,game_loop:e.game_loop,frame_id:e.frame_id,timing:"capture_boundary",omitted_units:e.omitted_details,status:e.details_available?this.selectedTag?n?"reported":"not_reported":"none":"unavailable",unit:n,error:e.details_available?this.selectedTag&&!n?"Not in this captured observation; hidden, carried, removed or omitted does not imply dead":null:e.details_error},r=Du(this.bootstrap?.replay,e.game_loop,e.frame_id,e.activity),o=this.manifest?.status==="ready"&&this.playheadLoop>=this.manifest.buffered_loops;return{session_id:this.timelineId,state:o?"ended":this.paused?"paused":"running",end_reason:null,error:null,source:this.bootstrap?.source||"sc2",scene_available:!0,scene_error:null,paused:this.paused,speed:this.speed,frame_id:e.frame_id,game_loop:e.game_loop,replay:this.replayMeta,panels:r,inspection:s,lobby:!!this.manifest?.lobby}}present(e=!1){let t=this.chunks.get(this.currentChunkIndex);if(!t?.frames.length)return;let n=t.frames[this.currentFrameIndex];if(!n)return;let s=null,r=1,o=!1;if(!e&&!this.paused&&!this.buffering){if(this.currentFrameIndex+1<t.frames.length)s=t.frames[this.currentFrameIndex+1];else{let m=this.chunks.get(this.currentChunkIndex+1);m?.frames.length&&(s=m.frames[0])}if(s&&s.game_loop>n.game_loop){let m=s.game_loop-n.game_loop;r=Math.max(0,Math.min(1,(this.playheadLoop-n.game_loop)/m)),o=!0}}let a=this.manifest?.status==="ready"&&this.playheadLoop>=this.manifest.buffered_loops,l=`${this.currentChunkIndex}:${this.currentFrameIndex}:${this.selectedTag||""}:${this.paused}:${this.speed}:${this.buffering}:${a}`,c=l!==this.lastPresentedKey,h=this.tacticalView;if(!e&&!c&&s===this._cachedNextFrame&&this._cachedPacketA)return typeof h.setBlend=="function"?h.setBlend(r,o):h.presentTimeline(this._cachedPacketA,this._cachedPacketB,r,o),this.notifyProgress(!0),this._cachedState;c&&(this.lastPresentedKey=l,this.sequence++);let u=this.buildState(n),d={type:"scene",sequence:this.sequence,session_id:this.timelineId,frame_id:n.frame_id,game_loop:n.game_loop,units:n.units,omitted_units:n.omitted_units,creep:n.creep,effects:n.effects,creep_available:n.creep_available,visibility:null,visibility_available:!1,state:u},f=s?{type:"scene",sequence:this.sequence,session_id:this.timelineId,frame_id:s.frame_id,game_loop:s.game_loop,units:s.units,omitted_units:s.omitted_units,creep:s.creep,effects:s.effects,creep_available:s.creep_available,visibility:null,visibility_available:!1,state:u}:null;return this._cachedState=u,this._cachedNextFrame=s,this._cachedPacketA=d,this._cachedPacketB=f,h.presentTimeline(d,f,r,o),this.notifyProgress(!1),u}tick(e){if(this.lastTick===null){this.lastTick=e;return}let t=Math.min(.25,Math.max(0,(e-this.lastTick)/1e3));if(this.lastTick=e,this.paused||this.unavailable||!this.manifest?.chunks.length)return;let n=this.chunks.get(this.currentChunkIndex);if(!n)return;let s=this.manifest.buffered_loops;if(this.playheadLoop+=t*22.4*this.speed,this.playheadLoop>=s){if(this.playheadLoop=s,this.manifest.status==="ready"){this.paused=!0,this.buffering=!1,this.currentChunkIndex=this.manifest.chunks.length-1;let r=this.chunks.get(this.currentChunkIndex);r?(this.currentFrameIndex=r.frames.length-1,this.present(!0)):this.seekLoop(s);return}this.buffering=!0,this.present(!0);return}for(this.buffering=!1;this.currentFrameIndex+1<n.frames.length&&n.frames[this.currentFrameIndex+1].game_loop<=this.playheadLoop;)this.currentFrameIndex++;if(this.currentFrameIndex+1>=n.frames.length&&this.currentChunkIndex+1<this.manifest.chunks.length){let r=this.manifest.chunks[this.currentChunkIndex+1];if(this.playheadLoop>=r.start_loop){let o=this.chunks.get(this.currentChunkIndex+1);if(o){for(this.currentChunkIndex++,this.currentFrameIndex=0;this.currentFrameIndex+1<o.frames.length&&o.frames[this.currentFrameIndex+1].game_loop<=this.playheadLoop;)this.currentFrameIndex++;this.prefetch(this.currentChunkIndex+1)}else{this.buffering=!0;let a=this.currentChunkIndex+1;(this.chunkBackoff.get(a)||0)<=Date.now()&&this.loadChunk(a).then(()=>{this.buffering=!1}).catch(l=>{this.unavailable||this.onError?.(String(l))}),this.present(!0);return}}else this.prefetch(this.currentChunkIndex+1)}this.present(!1)}async seekLoop(e,{pause:t=!1,signal:n}={}){if(!this.manifest?.chunks.length||n?.aborted)return;let s=++this.positionRequest,r=this.manifest.chunks[0].start_loop,o=Math.max(r,Math.min(this.manifest.buffered_loops,e)),a=this.chunkForLoop(o),l=await this.loadChunk(a);if(this.stopped||this.unavailable||n?.aborted||s!==this.positionRequest)return;this.currentChunkIndex=a;let c=Zi(l.frames,h=>h.game_loop,o);return this.currentFrameIndex=Math.max(0,Math.min(l.frames.length-1,c-1)),this.playheadLoop=o,this.buffering=!1,t&&(this.paused=!0),this.prefetch(a+1),this.present(!0)}async stepCapture(e,{signal:t}={}){if(!this.manifest?.chunks.length||t?.aborted)return;let n=++this.positionRequest;this.paused=!0,this.buffering=!1;let s=await this.loadChunk(this.currentChunkIndex);if(this.stopped||this.unavailable||t?.aborted||n!==this.positionRequest)return;let r=this.currentFrameIndex+e;if(r>=0&&r<s.frames.length)return this.currentFrameIndex=r,this.playheadLoop=s.frames[this.currentFrameIndex].game_loop,this.present(!0);let o=this.currentChunkIndex+(e>0?1:-1);if(o<0||o>=this.manifest.chunks.length)return this.present(!0);let a=await this.loadChunk(o);if(!(this.stopped||this.unavailable||t?.aborted||n!==this.positionRequest))return this.currentChunkIndex=o,this.currentFrameIndex=e>0?0:a.frames.length-1,this.playheadLoop=a.frames[this.currentFrameIndex].game_loop,this.prefetch(this.currentChunkIndex+1),this.present(!0)}command(e,t={}){if(this.manifest)if(e==="pause"){if(this.positionRequest++,!t.paused&&this.manifest.status==="ready"&&this.playheadLoop>=this.manifest.buffered_loops){this.paused=!1,this.seekLoop(this.manifest.chunks[0]?.start_loop||0);return}this.paused=!!t.paused,this.present(!0)}else e==="speed"?(this.speed=Number(t.speed)||1,this.present(this.paused)):e==="select"?(this.selectedTag=t.tag??null,this.present(this.paused)):e==="step"?this.stepCapture(1):e==="step_back"?this.stepCapture(-1):e==="skip"?this.seekLoop(this.playheadLoop+(t.seconds||0)*22.4):e==="seek"&&this.seekLoop(t.loop||0)}currentCapture(){let t=this.chunks.get(this.currentChunkIndex)?.frames[this.currentFrameIndex];return t?{timeline_id:this.timelineId,frame_id:t.frame_id}:null}async combatBounds(e,t){let n=this.chunkForLoop(e),s=this.chunkForLoop(t),r=await Promise.all(Array.from({length:s-n+1},(o,a)=>this.loadChunk(n+a)));return zb(r.flatMap(o=>o.frames),this.bootstrap?.replay,this.typeNames,e,t)}roster(e){let n=this.chunks.get(this.currentChunkIndex)?.frames[this.currentFrameIndex]||null;return uc(n,this.timelineId,e,this.typeNames)}};var om="sc2-created-clips-v1",Vb=i=>typeof i=="string"&&/^[A-Za-z0-9_-]{24}$/.test(i);function am(i=globalThis.localStorage){function e(){try{let t=JSON.parse(i.getItem(om)||"[]");return Array.isArray(t)?t.filter(n=>n&&Vb(n.id)).slice(0,500):[]}catch{return[]}}return{add(t){try{return i.setItem(om,JSON.stringify([t,...e().filter(n=>n.id!==t.id)].slice(0,500))),!0}catch{return!1}},list:e}}function lm({clipId:i,document:e=globalThis.document,fetch:t=(...o)=>globalThis.fetch(...o),tacticalView:n=null,requestAnimationFrame:s=(...o)=>globalThis.requestAnimationFrame(...o),cancelAnimationFrame:r=(...o)=>globalThis.cancelAnimationFrame(...o)}){let o,a=[],l=null,c=new Map,h=!1,u=0,d=null,f=!0,m=1,y=0,p=0,g,b,A=null,x=null,S=null,M=null,E=null,_=!1,w=U=>e.getElementById(U),N=()=>n||globalThis.window?.TacticalView;function R(U){if(!h){let V=U.details.find(ge=>ge.tag===d),ee={...U.state.inspection,selected_tag:d,unit:V||null};return ee.status!=="unavailable"&&(ee.status=d?V?"reported":"not_reported":"none",ee.error=d&&!V?"Not reported in this captured observation":null),{...U.state,state:f?"paused":"running",paused:f,speed:m,inspection:ee}}let X=d&&U.detailsByTag.get(d)||null,G=X?Lu(X,U.unitsByTag?.get(d)||null,c,U.unitsByTag||null):null,Z={selected_tag:d,game_loop:U.game_loop,frame_id:U.frame_id,timing:"capture_boundary",omitted_units:U.omitted_details,status:U.details_available?d?G?"reported":"not_reported":"none":"unavailable",unit:G,error:U.details_available?d&&!G?"Not reported in this captured observation":null:U.details_error},W=Du(o.replay,U.game_loop,U.frame_id,U.activity);return{session_id:o.timeline_id||"clip",state:f?"paused":"running",paused:f,speed:m,source:o.source||"sc2",scene_available:!0,frame_id:U.frame_id,game_loop:U.game_loop,replay:l,panels:W,inspection:Z}}function C(U,X){return h?{type:"scene",sequence:y,session_id:o.timeline_id||"clip",frame_id:U.frame_id,game_loop:U.game_loop,units:U.units,omitted_units:U.omitted_units,creep:U.creep,effects:U.effects,creep_available:U.creep_available,visibility:null,visibility_available:!1,state:X}:{...U,sequence:y,state:X}}function O(U=!1){let X=a[u],G=`${u}:${d||""}:${f}:${m}`,Z=G!==b,W=null,V=1,ee=!1;if(!U&&!f&&u+1<a.length){let ve=a[u+1],Re=ve.game_loop-X.game_loop;if(Re>0){let Le=a[0].game_loop+p*22.4;V=Math.max(0,Math.min(1,(Le-X.game_loop)/Re)),W=ve,ee=!0}}let ge=N();!U&&!Z&&W===x&&S?ee&&(typeof ge.setBlend=="function"?ge.setBlend(V,ee):ge.presentClip(S,M,V,ee)):(Z||ee||U)&&(Z&&(b=G,y++),A=R(X),x=W,S=C(X,A),M=W?C(W,A):null,ge.presentClip(S,M,V,ee)),w("clip-position").value=String(p),w("clip-timing").textContent=`${p.toFixed(1)} / ${o.duration.toFixed(1)}s`}function P(U){let X=a[0].game_loop+U*22.4,G=0,Z=a.length;for(;G<Z;){let W=G+Z>>1;a[W].game_loop<=X?G=W+1:Z=W}return Math.max(0,Math.min(a.length-1,G-1))}return{async start(){this.stop(),_=!1,w("step").title="Advance to the next saved capture",w("clip-tools").hidden=!0,w("clip-playback").hidden=!1;let U=await t(`/clips/${i}/data`,{cache:"no-store",signal:AbortSignal.timeout(3e4)});if(!U.ok)throw new Error(await U.text());if(o=await U.json(),o.version===2&&o.chunk?.frames?.length){h=!0,c=new Map((o.terrain?.types||[]).map(W=>[W[0],W[1]]));let Z=o.replay;l=Z?{filename:Z.filename,map_name:Z.map_name,build:Z.build,duration_loops:Z.duration_loops||0,participants:Z.participants||[]}:null,a=Nu(o.chunk).frames}else if(o.version===1&&o.frames?.length){h=!1,a=o.frames;let Z={visibility:null,creep:null};for(let W of a)for(let V of["visibility","creep"])W[V]?Z[V]=W[V]:W[`${V}_available`]===!1&&(Z[V]=null),W[V]=Z[V]}else throw new Error("Unsupported clip format");w("clip-position").max=String(o.duration),w("clip-position").oninput=Z=>{p=Number(Z.target.value),u=P(p),O(!0)};let X=N();if(await X.startClip(o.terrain,o.camera),_)return;w("scene-empty").hidden=!0,w("connection").textContent="Saved clip",w("connection-dot").dataset.state="connected",w("command-status").textContent="",O(!0);function G(Z){if(!_){if(g!==void 0&&!f){for(p+=Math.min(.25,(Z-g)/1e3)*m,p>=o.duration&&(w("clip-loop").checked&&o.duration>0?(p%=o.duration,u=0):(p=o.duration,f=!0));u+1<a.length&&(a[u+1].game_loop-a[0].game_loop)/22.4<=p;)u++;O()}g=Z}}if(typeof X?.setFrameCallback=="function")X.setFrameCallback(G);else{let Z=W=>{_||(G(W),E=s(Z))};E=s(Z)}},stop(){_=!0,N()?.setFrameCallback?.(null),E!==null&&(r(E),E=null),g=void 0,b=void 0,A=x=S=M=null},command(U,X){o&&(U==="pause"&&(f&&p>=o.duration&&(p=0,u=0),f=X.paused),U==="speed"&&(m=X.speed),U==="select"&&(d=X.tag),U==="step"&&(f=!0,u=Math.min(u+1,a.length-1),p=(a[u].game_loop-a[0].game_loop)/22.4),U==="step_back"&&(f=!0,u=Math.max(0,u-1),p=(a[u].game_loop-a[0].game_loop)/22.4),U==="skip"&&(p=Math.max(0,Math.min(o.duration,p+(X.seconds||0))),u=P(p)),O(f||U==="step"||U==="step_back"||U==="skip"))},roster(U){let X=a[u];if(h)return uc(X,o.timeline_id||"clip",U,c);let G={...X,details_available:X.state.inspection.status!=="unavailable",details_error:X.state.inspection.error,omitted_details:X.state.inspection.omitted_units};return uc(G,X.session_id,U)}}}function cm({document:i=globalThis.document,getProvider:e=()=>globalThis.window?.ClipPlayer||globalThis.window?.TimelinePlayer,setTimeout:t=(...s)=>globalThis.setTimeout(...s),clearTimeout:n=(...s)=>globalThis.clearTimeout(...s)}={}){let s=R=>i.querySelector(R),r=cc(i),o=null,a=!1,l="",c="",h=null,u=0,d=1,f=null,m=R=>o?.replay?.participants.find(C=>C.id===R)?.name||`Player ${R}`,y=(R,C)=>i.dispatchEvent(new CustomEvent("inspect-command",{detail:{type:R,tag:C}})),p=()=>!s("#panel-units").hidden;function g(){let R=o?.inspection,C=R?.unit;s("#selection-focus").disabled=!a||!C?.can_focus,s("#unit-clear").disabled=!a||!R?.selected_tag,s("#selection-status").hidden=!R?.selected_tag,s("#selection-summary").textContent=C?`${Jn(C.name)} \xB7 ${m(C.player_id)} \xB7 #${C.tag}`:`Selected #${R?.selected_tag} \xB7 ${R?.status==="not_reported"?"not currently visible":R?.error||"unavailable"}`,s("#selection-clear").disabled=s("#unit-clear").disabled,i.querySelectorAll(".unit-choice").forEach(O=>{O.disabled=!a||o?.inspection?.status==="unavailable",O.setAttribute("aria-pressed",String(O.dataset.tag===R?.selected_tag))})}function b(R){return R?`${nt(R.x)}, ${nt(R.y)}${R.z==null?"":`, ${nt(R.z)}`}`:"Not reported"}function A(R){let C=r("dl","unit-facts");return R.forEach(([O,P])=>{let U=r("div");U.append(r("dt","",O),r("dd","",P)),C.append(U)}),C}function x(R,C,O,P){let U=r("div",`vital ${P}`),X=r("div","vital-label");if(X.append(r("span","",R),r("strong","",`${nt(C)} / ${nt(O)}`)),U.append(X),C!=null&&O!=null&&O>0){let G=r("progress");G.max=O,G.value=Math.min(O,Math.max(0,C)),G.setAttribute("aria-label",`${R}: ${nt(C)} of ${nt(O)}`),U.append(G)}return U}function S(){let R=o?.inspection,C=R?.unit,O=JSON.stringify([R?.status,R?.selected_tag,R?.error,C]);if(g(),O===c)return;c=O;let P=s("#unit-detail"),U=P.dataset.session===o?.session_id&&P.dataset.tag===R?.selected_tag;if(P.dataset.tag=R?.selected_tag||"",P.dataset.session=o?.session_id||"",!C){s("#unit-selected-title").textContent=R?.selected_tag?`Tag ${R.selected_tag}`:"No unit selected",P.replaceChildren(r("p","empty-state",R?.status==="not_reported"?"Unit is not currently visible (may be hidden, in a transport, or destroyed).":R?.status==="unavailable"?R.error:"Choose a unit from the roster, or open a type from Inventory."));return}s("#unit-selected-title").textContent=`${Jn(C.name)} \xB7 ${m(C.player_id)}`;let X=r("p","unit-tag",`Tag ${C.tag} \xB7 type ${C.type_id}`),G=r("div","vitals");G.append(x("Health",C.vitals.health,C.vitals.health_max,"health"));for(let[Fe,re,L]of[["Shields","shield","shields"],["Energy","energy","energy"]])(C.vitals[re]!==0||C.vitals[`${re}_max`]!==0)&&G.append(x(Fe,C.vitals[re],C.vitals[`${re}_max`],L));let Z=[C.loaded&&"Loaded passenger",C.flying&&"Flying",C.burrowed&&"Burrowed",C.hallucination&&"Hallucination",C.cloaked&&(C.detected?"Cloaked (detected)":"Cloaked")].filter(Boolean).join(" \xB7 "),W=[["Class",C.is_structure==null?"Unclassified":C.is_structure?"Structure":"Unit"],["State",Z||"None"],["World position",b(C.position)],["Construction",C.build_progress==null?"Not reported":C.build_progress>=1?"Complete":`${nt(C.build_progress*100)}% reported`],["Upgrades \xB7 attack / armor / shields",`${nt(C.upgrades.attack)} / ${nt(C.upgrades.armor)} / ${nt(C.upgrades.shield)}`],["Harvesters \xB7 assigned / ideal",`${nt(C.assigned_harvesters)} / ${nt(C.ideal_harvesters)}`],["Cargo \xB7 used / capacity",`${nt(C.cargo_taken)} / ${nt(C.cargo_max)}`]];C.container_tag&&W.push(["Transport tag",C.container_tag]);let V=r("h4","unit-section-title","Reported orders"),ee=r("ol","unit-orders");C.orders===null?ee.append(r("li","subtle","Unavailable while inside a transport.")):C.orders.length?C.orders.forEach((Fe,re)=>{let L=r("li"),le=r("strong","",`${re+1}. ${Jn(Fe.name)}`);L.append(le,r("p","subtle",`Ability ${Fe.ability_id} \xB7 ${Fe.progress==null?"progress not reported":Fe.progress===0?"0% (queued or progress not reported)":`${nt(Fe.progress*100)}% reported`}`)),Fe.product&&L.append(r("p","subtle",`Product: ${Jn(Fe.product.name)} \xB7 ${Fe.product.kind}`)),Fe.target_tag&&L.append(r("p","order-target",`${Fe.target_name?Jn(Fe.target_name):"Unobserved target"} \xB7 tag ${Fe.target_tag}`)),Fe.target_position&&L.append(r("p","order-target",`Target position: ${b(Fe.target_position)}`)),ee.append(L)}):ee.append(r("li","subtle","No active orders."));let ge=U&&P.querySelector(".unit-live"),ve=U&&P.querySelector(".unit-more"),Re=U&&P.querySelector(".unit-more-facts"),Le=U&&P.querySelector(".unit-extra");(!ge||!ve||!Re||!Le)&&(ge=r("div","unit-live"),ve=r("details","unit-more"),Re=r("div","unit-more-facts"),Le=r("div","unit-extra"),ve.append(r("summary","","Position, upgrades & cargo"),Re),P.replaceChildren(ge,ve,Le)),ge.replaceChildren(X,G,V,ee),Re.replaceChildren(A(W)),Le.replaceChildren(),C.omitted_orders&&Le.append(r("p","activity-warning",`${C.omitted_orders} further orders omitted (limit 16).`)),C.passengers.length&&Le.append(r("h4","unit-section-title","Reported passenger tags"),r("p","unit-tag",C.passengers.join(" \xB7 "))),C.omitted_passengers&&Le.append(r("p","subtle",`${C.omitted_passengers} further passenger tags omitted.`)),C.loaded&&Le.append(r("p","sample-note","Inside a transport: only vitals are shown. Focus centers on the transport.")),U||(P.scrollTop=0)}function M(R){u=R.page,d=R.pages;let C=s("#unit-roster"),O=C.scrollTop,P=i.activeElement?.closest(".unit-choice")?.dataset.tag,U=R.items.map(V=>V.tag).join(","),X=R.items.length>0&&C.dataset.keys===U,G=new Map([...C.querySelectorAll(".unit-choice")].map(V=>[V.dataset.tag,V])),Z=R.items.map(V=>{let ee=r("li"),ge=X?G.get(V.tag):r("button","unit-choice");ge.dataset.tag=V.tag,ge.setAttribute("aria-label",`Inspect ${V.name}, ${m(V.player_id)}, tag ${V.tag}`);let ve=r("span","unit-choice-name",Jn(V.name)),Re=r("span","unit-choice-meta",`${m(V.player_id)} \xB7 #${V.tag}${V.loaded?" \xB7 Loaded":""}`),Le=r("span","unit-choice-health",`${nt(V.health)} / ${nt(V.health_max)} HP`);return ge.replaceChildren(ve,Le,Re),ge.onclick=()=>y("select",V.tag),X||ee.append(ge),ee});Z.length||Z.push(r("li","empty-state",R.available?"No currently reported units match these filters.":R.error||"Unit inspection is unavailable.")),X||C.replaceChildren(...Z),C.dataset.keys=U,X||(C.scrollTop=O);let W=[...C.querySelectorAll(".unit-choice")].find(V=>V.dataset.tag===P);P&&i.activeElement!==W&&(W||C).focus({preventScroll:!0}),s("#unit-roster-status").textContent=R.available?`${R.total} units \xB7 loop ${nt(R.game_loop)}${R.omitted_units?` \xB7 ${R.omitted_units} omitted by limit`:""}`:R.error||"Roster unavailable",s("#unit-page").textContent=R.available?`Page ${u+1} / ${d}`:"Unavailable",s("#unit-prev").disabled=u===0,s("#unit-next").disabled=u+1>=d,g()}let E=-1;async function _(){if(!p()||!o)return;let R=e();if(!R?.roster)return;let C=new URLSearchParams({page:String(u)});s("#unit-player").value&&C.set("player",s("#unit-player").value),h!==null&&C.set("type",String(h));let O=s("#unit-search").value.trim();O&&C.set("search",O);try{let P=R.roster(C);if(!P)return;E=o.frame_id,M(P)}catch(P){s("#unit-roster-status").textContent=`Could not refresh roster: ${String(P)}`,s("#unit-roster").replaceChildren(r("li","empty-state","Roster unavailable. Retry Refresh.")),s("#unit-roster").dataset.keys=""}}function w(){u=0,E=-1,_()}function N(R,C){let O=o?.session_id!==R.session_id;o=R,a=C;let P=R.replay?.participants||[],U=JSON.stringify(P);if(U!==l){l=U;let X=s("#unit-player").value;s("#unit-player").replaceChildren(r("option","","All players")),s("#unit-player").firstElementChild.value="",P.forEach(G=>{let Z=r("option","",G.name);Z.value=String(G.id),s("#unit-player").append(Z)}),s("#unit-player").value=P.some(G=>String(G.id)===X)?X:""}O?(c="",h=null,s("#unit-type-scope").hidden=!0,s("#unit-roster").replaceChildren(),s("#unit-roster").dataset.keys="",w()):p()&&R.frame_id!==E&&_(),S()}return s("#unit-player").onchange=w,s("#unit-search").oninput=()=>{n(f),f=t(w,150)},s("#unit-refresh").onclick=()=>{E=-1,_()},s("#unit-prev").onclick=()=>{u>0&&(u--,E=-1,_())},s("#unit-next").onclick=()=>{u+1<d&&(u++,E=-1,_())},s("#unit-type-clear").onclick=()=>{h=null,s("#unit-type-scope").hidden=!0,w()},s("#unit-clear").onclick=s("#selection-clear").onclick=()=>y("select",null),s("#selection-focus").onclick=()=>{o?.inspection?.selected_tag&&y("focus",o.inspection.selected_tag)},i.addEventListener("inspect-type",R=>{h=R.detail.type_id,s("#unit-player").value=String(R.detail.player_id),s("#unit-search").value="",s("#unit-type-label").textContent=`${m(R.detail.player_id)} \xB7 ${Jn(R.detail.name)} \xB7 type ${h}`,s("#unit-type-scope").hidden=!1,w(),i.dispatchEvent(new CustomEvent("viewer-tab",{detail:"units"}))}),i.addEventListener("viewer-tab-changed",_),{update:N,disconnected:()=>{a=!1,g(),s("#unit-popup").hidden=!0}}}function hm({document:i=globalThis.document,window:e=globalThis.window,tacticalView:t=null}={}){let n=F=>i.querySelector(F),s=cc(i),r=new Map,o=new Map,a=()=>t||e.TacticalView,l=F=>F&&typeof F=="object"&&"parentNode"in F;function c(F,H){return/^#[0-9a-f]{6}$/i.test(H.color)&&F.style.setProperty("--player-color",H.color),F}function h(F){let H=c(s("span","player-cell"),F);return H.append(s("i","player-dot"),s("span","",F.name)),H}function u(F){let H=s("span","resource-pair");return H.append(s("span","mineral",`${nt(F?.minerals)} M`),s("span","muted"," / "),s("span","gas",`${nt(F?.vespene)} V`)),H}function d(F,H){F.replaceChildren(s("p","empty-state",H))}function f(F,H,Q){let ue=JSON.stringify(H);r.has(F)&&r.get(F)===ue||(r.set(F,ue),Q())}function m(F,H,Q,ue){let D=o.get(F);if(D&&D.headerKey===H&&D.listRef===Q)return;let z=`${H}|${JSON.stringify(Q)}`;if(D&&D.sig===z){D.headerKey=H,D.listRef=Q;return}o.set(F,{headerKey:H,listRef:Q,sig:z}),ue()}function y(F,H){let Q=s("div","table-scroll"),ue=s("table"),D=s("thead"),z=s("tr");F.forEach(te=>{let ce=s("th","",te);ce.scope="col",z.append(ce)}),D.append(z),ue.append(D);let J=s("tbody");return H.forEach(te=>{let ce=s("tr");te.forEach((oe,fe)=>{let pe=s(fe===0?"th":"td");fe===0&&(pe.scope="row"),l(oe)?pe.append(oe):pe.textContent=oe,ce.append(pe)}),J.append(ce)}),ue.append(J),Q.append(ue),Q}let p=null;function g(F){let H=n("#players");if(!F?.length){p!=="empty"&&(p="empty",H.replaceChildren(s("div","empty-card","Player details unavailable.")));return}let Q=JSON.stringify(F.map(ue=>[ue.id,ue.name,ue.race,ue.color]));if(p?.key!==Q){let ue=F.map(D=>{let z=c(s("article","player-card"),D),J=s("div","player-identity"),te=s("div");te.append(s("h2","player-name",D.name),s("p","player-race",`${D.race} \xB7 Player ${D.id}`));let ce=s("span","player-sample","");J.append(s("span","race-monogram",D.race?.charAt(0)||"?"),te,ce);let oe=s("div","player-numbers"),fe=[["MINERALS","mineral"],["VESPENE","gas"],["WORKERS",""],["SUPPLY",""]].map(([pe,Ie])=>{let k=s("div"),Me=s("span",`stat-number ${Ie}`,"");return k.append(Me,s("span","stat-label",pe)),oe.append(k),Me});return z.append(J,oe),{card:z,sampleNode:ce,stats:fe}});H.replaceChildren(...ue.map(D=>D.card)),p={key:Q,cards:ue}}F.forEach((ue,D)=>{let z=p.cards[D],J=ue.stats;_t(z.sampleNode,J?"":"No data yet");let te=J?`Replay stats from ${Ss(J.sample_loop)}, updated about every 7 seconds`:"";z.card.title!==te&&(z.card.title=te),[nt(J?.minerals),nt(J?.vespene),nt(J?.workers),`${nt(J?.supply_used)} / ${nt(J?.supply_cap)}`].forEach((oe,fe)=>{_t(z.stats[fe],oe)})})}let b=null;function A(F){let H=n("#economy-content");if(!F?.players?.length){b=null,d(H,"An SC2 replay adds resource banks, income, supply and worker counts for both players.");return}let Q=JSON.stringify(F.players.map(ue=>[ue.id,ue.name,ue.color]));if(b?.key!==Q){let ue=s("div","table-scroll"),D=s("table"),z=s("thead"),J=s("tr");["PLAYER","RESOURCE BANK","INCOME / MIN","WORKERS","SUPPLY","SAMPLE"].forEach(fe=>{let pe=s("th","",fe);pe.scope="col",J.append(pe)}),z.append(J),D.append(z);let te=s("tbody"),ce=F.players.map(fe=>{let pe=s("tr"),Ie=s("th");Ie.scope="row",Ie.append(h(fe));let k=()=>{let j=s("td"),se=s("span","resource-pair"),_e=s("span","mineral",""),ye=s("span","gas","");return se.append(_e,s("span","muted"," / "),ye),j.append(se),{td:j,min:_e,gas:ye}},Me=k(),Ve=k(),I=s("td","",""),v=s("td","",""),K=s("td","","");return pe.append(Ie,Me.td,Ve.td,I,v,K),te.append(pe),{bank:Me,income:Ve,workers:I,supply:v,sample:K}});D.append(te),ue.append(D);let oe=s("p","sample-note","");H.replaceChildren(ue,oe),b={key:Q,rows:ce,note:oe}}F.players.forEach((ue,D)=>{let z=ue.stats,J=b.rows[D];_t(J.bank.min,`${nt(z?.minerals)} M`),_t(J.bank.gas,`${nt(z?.vespene)} V`),_t(J.income.min,`${nt(z?.mineral_income)} M`),_t(J.income.gas,`${nt(z?.vespene_income)} V`),_t(J.workers,nt(z?.workers)),_t(J.supply,`${nt(z?.supply_used)} / ${nt(z?.supply_cap)}`),_t(J.sample,z?Ss(z.sample_loop):"\u2014")}),_t(b.note,F.error||'Updated every ~7s from replay tracker data. "\u2014" means unavailable.')}function x(F){let H=n("#losses-content");if(!F?.players?.length){d(H,"Resource losses and recent deaths appear with an SC2 replay.");return}let Q=F.players.map(z=>[h(z),...["army","economy","technology"].map(J=>u(z.stats?.losses?.[J])),u(z.stats?.total_losses)]),ue=s("div","section-heading");ue.append(s("h3","","Recent deaths"),s("span","subtle","LAST 15 GAME SECONDS"));let D=s("div","loss-groups");F.recent_deaths===null?D.append(s("p","empty-state","Recent deaths are unavailable for this replay\u2019s tracker.")):F.players.forEach(z=>{let J=s("section","death-group"),te=s("h4");te.append(h(z));let ce=s("ul","death-list"),oe=F.recent_deaths.filter(fe=>fe.player_id===z.id);oe.forEach(fe=>{let pe=s("li");pe.append(s("span","",fe.name.replace(/([a-z])([A-Z])/g,"$1 $2")),s("b","",`\xD7${fe.count}`)),ce.append(pe)}),oe.length||ce.append(s("li","empty-state","No recorded deaths in this window.")),J.append(te,ce),D.append(J)}),H.replaceChildren(y(["PLAYER","ARMY","ECONOMY","TECH","TOTAL"],Q),s("p","sample-note","Total resources lost (M = minerals, V = vespene)."),ue,D,s("p","sample-note","Deaths in the last 15 game seconds (includes structures and cancelled builds)."))}function S(F){let H=n("#chat-content");if(n("#chat-count").textContent=String(F?.chat?.length||0),!F||F.chat===null){d(H,"Replay chat is unavailable.");return}if(!F.chat.length){d(H,"No chat messages at this point in the replay.");return}let Q=s("ol","chat-list");F.chat.forEach(ue=>{let D=F.players.find(ce=>ce.id===ue.player_id),z=s("li"),J=s("div"),te=s("span","chat-author",D?.name||"Observer");J.append(te,s("span","chat-channel",ue.channel===0?"ALL":ue.channel===1?"TEAM":`CHANNEL ${ue.channel}`),s("p","chat-message",ue.message+(ue.truncated?"\u2026 [truncated]":""))),z.append(s("time","chat-time",Ss(ue.game_loop)),J),Q.append(z)}),H.replaceChildren(Q),F.chat_omitted&&H.append(s("p","sample-note",`${F.chat_omitted} older messages omitted. Showing the latest 128.`))}function M(F){let H=[];return F.omitted_production&&H.push(`${F.omitted_production} production jobs omitted by the group limit.`),F.omitted_inventory&&H.push(`${F.omitted_inventory} inventory items omitted by the group limit.`),F.unresolved_orders&&H.push(`${F.unresolved_orders} active production orders have unresolved or ambiguous products.`),H.length?s("p","activity-warning",H.join(" ")):s("span")}let E=new WeakMap,_=new WeakMap;function w(){let F=s("li","production-job"),H=s("div","job-title"),Q=s("div"),ue=s("span","job-name"),D=s("span","job-kind"),z=s("b","job-count");return Q.append(ue,D),H.append(Q,z),F.append(H),{item:F,name:ue,kind:D,count:z,bars:[],unknown:null,more:null}}function N(F,H){for(_t(F.name,Jn(H.name)),_t(F.kind,H.kind==="research"?"Research":H.is_structure?"Structure":"Unit"),_t(F.count,`\xD7${H.count}`);F.bars.length>H.progress.length;)F.bars.pop().item.remove();H.progress.forEach((Q,ue)=>{let D=F.bars[ue];if(!D){let J=s("div","job-progress"),te=s("progress"),ce=s("span");te.max=1,J.append(te,ce),F.item.insertBefore(J,F.unknown||F.more),D={item:J,meter:te,percent:ce},F.bars.push(D)}D.meter.value!==Q&&(D.meter.value=Q);let z=Math.floor(Q*100);D.meter.setAttribute("aria-label",`${H.name}: ${z||"less than 1"} percent`),_t(D.percent,z?`${z}%`:"<1%")}),H.unknown_progress?(F.unknown||(F.unknown=s("p","unknown-progress"),F.item.insertBefore(F.unknown,F.more)),_t(F.unknown,`${H.unknown_progress} job${H.unknown_progress===1?"":"s"} \xB7 progress not reported`)):F.unknown&&(F.unknown.remove(),F.unknown=null),H.more?(F.more||(F.more=s("p","subtle"),F.item.append(F.more)),_t(F.more,`+${H.more} more active jobs`)):F.more&&(F.more.remove(),F.more=null)}function R(F,H,Q=n("#production-content")){let ue=F?.activity,D=E.get(Q);if(!ue?.available||!F.players.length){E.delete(Q),d(Q,ue?.available?"No participant metadata available for production.":ue?.error||"Live production requires an SC2 replay with game-data and raw observations.");return}let z=JSON.stringify([H,F.players.map(te=>[te.id,te.name,te.color])]);if(D?.key!==z){let te=s("div","activity-grid"),ce=new Map,oe=s("div");F.players.forEach(fe=>{let pe=s("section","activity-player"),Ie=s("div","activity-heading"),k=s("h3"),Me=s("span","subtle"),Ve=s("ul","production-list");k.append(h(fe)),Ie.append(k,Me),Ve.dataset.player=String(fe.id),Ve.tabIndex=0,Ve.setAttribute("aria-label",`${fe.name} production jobs`),pe.append(Ie,Ve),te.append(pe),ce.set(fe.id,{list:Ve,count:Me,rows:new Map,empty:null})}),Q.replaceChildren(te,oe,s("p","sample-note","Active construction, training, morphs, and research (up to 3 progress bars per type).")),D={key:z,owners:ce,warnings:oe,warningKey:null},E.set(Q,D)}F.players.forEach(te=>{let ce=D.owners.get(te.id),oe=ue.production.filter(pe=>pe.player_id===te.id);_t(ce.count,`${oe.reduce((pe,Ie)=>pe+Ie.count,0)} resolved jobs`);let fe=new Set(oe.map(pe=>JSON.stringify([pe.kind,pe.id])));for(let[pe,Ie]of ce.rows)fe.has(pe)||(Ie.item.remove(),ce.rows.delete(pe));oe.length&&ce.empty&&(ce.empty.remove(),ce.empty=null),oe.forEach((pe,Ie)=>{let k=JSON.stringify([pe.kind,pe.id]),Me=ce.rows.get(k);Me||(Me=w(),ce.rows.set(k,Me)),N(Me,pe),ce.list.children[Ie]!==Me.item&&ce.list.insertBefore(Me.item,ce.list.children[Ie]||null)}),!oe.length&&!ce.empty&&(ce.empty=s("li","empty-state","No resolved active production reported."),ce.list.append(ce.empty))});let J=JSON.stringify([ue.omitted_production,ue.omitted_inventory,ue.unresolved_orders]);D.warningKey!==J&&(D.warnings.replaceChildren(M(ue)),D.warningKey=J)}function C(F,H,Q,{interactive:ue}){let D=F?.activity;if(!D?.available||!F.players.length){_.delete(Q),d(Q,D?.available?"No participant metadata available for inventory.":D?.error||(ue?"Inventory requires an SC2 replay with game-data and raw observations.":"Observed inventory is unavailable."));return}let z=ue?n("#inventory-filter").value:"all",J=fe=>z==="all"||z==="units"&&fe.is_structure===!1||z==="structures"&&fe.is_structure===!0||z==="unknown"&&fe.is_structure===null,te=_.get(Q),ce=JSON.stringify([H,F.players.map(fe=>[fe.id,fe.name,fe.color])]);if(te?.key!==ce){let fe=s("div","activity-grid"),pe=new Map,Ie=s("div"),k=ue?["TYPE","CLASS","READY","PENDING JOBS"]:["Type","Ready","Pending"];F.players.forEach(Ve=>{let I=s("section","activity-player"),v=s("div","activity-heading"),K=s("h3");K.append(h(Ve)),v.append(K);let j=s("table",ue?"":"dock-inventory-table"),se=s("thead"),_e=s("tr"),ye=s("tbody");if(k.forEach(q=>{let he=s("th","",q);he.scope="col",_e.append(he)}),se.append(_e),j.append(se,ye),ue){let q=s("div","table-scroll");q.append(j),I.append(v,q)}else I.append(v,j);fe.append(I),pe.set(Ve.id,{body:ye,rows:new Map,empty:null})});let Me=[fe,Ie];ue&&Me.push(s("p","sample-note","Counts currently visible completed units/structures and active jobs (excludes fog-of-war and research).")),Q.replaceChildren(...Me),te={key:ce,owners:pe,warnings:Ie,warningKey:null},_.set(Q,te)}F.players.forEach(fe=>{let pe=te.owners.get(fe.id),Ie=D.inventory.filter(Me=>Me.player_id===fe.id&&J(Me)),k=new Set(Ie.map(Me=>Me.id));for(let[Me,Ve]of pe.rows)k.has(Me)||(Ve.item.remove(),pe.rows.delete(Me));if(Ie.length&&pe.empty&&(pe.empty.remove(),pe.empty=null),Ie.forEach((Me,Ve)=>{let I=pe.rows.get(Me.id);if(!I){let K=s("tr"),j=s("th");if(j.scope="row",ue){let se=s("button","inspect-type");se.dataset.player=String(fe.id),se.dataset.type=String(Me.id),se.onclick=()=>i.dispatchEvent(new CustomEvent("inspect-type",{detail:{player_id:fe.id,type_id:Me.id,name:se.dataset.name}})),j.append(se);let _e=s("td"),ye=s("span","type-label");_e.append(ye);let q=s("td"),he=s("b","ready-count");q.append(he);let be=s("td"),Ee=s("span");be.append(Ee),K.append(j,_e,q,be),I={item:K,button:se,cls:ye,ready:he,pending:Ee}}else{let se=s("td","ready-count"),_e=s("td");K.append(j,se,_e),I={item:K,name:j,ready:se,pending:_e}}pe.rows.set(Me.id,I)}let v=Jn(Me.name);ue?(I.button.dataset.name=Me.name,_t(I.button,v),I.button.setAttribute("aria-label",`Browse ${fe.name} ${Me.name} units`),_t(I.cls,Me.is_structure===null?"Unknown":Me.is_structure?"Structure":"Unit")):(_t(I.name,v),I.name.title=`${Me.is_structure===null?"Unknown class":Me.is_structure?"Structure":"Unit"} \xB7 Type ${Me.id}`),_t(I.ready,nt(Me.ready)),_t(I.pending,nt(Me.pending)),I.pending.className=Me.pending?"pending-count":"muted",pe.body.children[Ve]!==I.item&&pe.body.insertBefore(I.item,pe.body.children[Ve]||null)}),!Ie.length&&!pe.empty){pe.empty=s("tr");let Me=s("td","empty-state",ue?"No observed types in this category.":"No observed types.");Me.colSpan=ue?4:3,pe.empty.append(Me),pe.body.append(pe.empty)}});let oe=JSON.stringify([D.omitted_production,D.omitted_inventory,D.unresolved_orders]);te.warningKey!==oe&&(te.warnings.replaceChildren(M(D)),te.warningKey=oe)}let O=null,P=null;n("#inventory-filter").onchange=()=>C(O,P,n("#inventory-content"),{interactive:!0});let U="",X=null,G=!1,Z="production",W=!1,V=!1,ee=null,ge=e.matchMedia("(min-width: 1200px) and (min-height: 541px)");function ve(){return i.body.classList.contains("theater")||i.fullscreenElement===n("#stage")}function Re(){return!ge.matches&&ve()&&V}function Le(F,H,Q){if(!F?.players?.length){ee=null,d(Q,"Player economy data appears with an SC2 replay.");return}let ue=JSON.stringify([H,F.players.map(D=>[D.id,D.name,D.race,D.color])]);if(ee?.key!==ue){let D=s("div","activity-grid"),z=F.players.map(J=>{let te=s("section","activity-player dock-economy-card"),ce=s("div","activity-heading"),oe=s("h3");oe.append(h(J));let fe=s("span","subtle",J.race||"");ce.append(oe,fe);let pe=s("dl","dock-economy-stats"),Ie=(K,j="")=>{let se=s("div"),_e=s("dt","",K),ye=s("dd",j,"\u2014");return se.append(_e,ye),pe.append(se),ye},k=K=>{let j=s("div"),se=s("dt","",K),_e=s("dd"),ye=s("span","mineral","\u2014"),q=s("span","gas","\u2014");return _e.append(ye,s("span","muted"," / "),q),j.append(se,_e),pe.append(j),{min:ye,gas:q}},Me=k("Bank"),Ve=k("Income / min"),I=Ie("Workers"),v=Ie("Supply");return te.append(ce,pe),D.append(te),{bank:Me,income:Ve,workers:I,supply:v}});Q.replaceChildren(D),ee={key:ue,cards:z}}F.players.forEach((D,z)=>{let J=D.stats,te=ee.cards[z];_t(te.bank.min,`${nt(J?.minerals)} M`),_t(te.bank.gas,`${nt(J?.vespene)} V`),_t(te.income.min,`${nt(J?.mineral_income)} M`),_t(te.income.gas,`${nt(J?.vespene_income)} V`),_t(te.workers,nt(J?.workers)),_t(te.supply,`${nt(J?.supply_used)} / ${nt(J?.supply_cap)}`)})}function Fe(){if(!G||!Re()&&W||!X)return;let{panels:F,session_id:H}=X,Q=F?.activity,ue=JSON.stringify([H,F?.players.map(D=>[D.id,D.name,D.color]),Q?.available,Q?.error,Q?.omitted_production,Q?.omitted_inventory,Q?.unresolved_orders]);if(Z==="production")m("dock-production",ue,Q?.production,()=>R(F,H,n("#dock-production")));else if(Z==="inventory")m("dock-inventory",ue,Q?.inventory,()=>C(F,H,n("#dock-inventory"),{interactive:!1}));else{let D=F?[H,F.error,F.players.map(z=>[z.id,z.name,z.stats?.sample_loop])]:null;f("dock-economy",D,()=>Le(F,H,n("#dock-economy")))}}function re(F){let H=F.replay,Q=F.panels,ue=F.clip_mode?"Saved clip":F.source==="demo"?"Demo mode":"SC2 replay",D=JSON.stringify([H,ue]);D!==U&&(U=D,H?(n("#map-title").textContent=H.map_name||"SC2 replay",n("#replay-description").textContent=H.participants.map(oe=>`${oe.name} \xB7 ${oe.race}`).join("  vs  "),n("#duration").textContent=H.duration_loops?Ss(H.duration_loops):"\u2014",n("#info-duration").textContent=H.duration_loops?Ss(H.duration_loops):"\u2014",n("#build-label").textContent=String(H.build||"\u2014"),n("#replay-file").textContent=H.filename,i.title=`${H.map_name||"SC2 Replay"} \xB7 Remote viewer`):(i.title="SC2 Replay",n("#map-title").textContent="SC2 replay",n("#replay-description").textContent="Replay details unavailable.",n("#duration").textContent="\u2014",n("#info-duration").textContent="\u2014",n("#build-label").textContent="\u2014",n("#replay-file").textContent="\u2014"),n("#source-label").textContent=ue),_t(n("#panel-timing"),Q?`Latest capture \xB7 loop ${Q.game_loop.toLocaleString("en")}`:"No tracker data in synthetic demo"),g(Q?.players);let z=Q?[F.session_id,Q.error,Q.players.map(oe=>[oe.id,oe.name,oe.stats?.sample_loop])]:null;f("economy",z,()=>A(Q)),f("losses",[z,Q?.recent_deaths],()=>x(Q)),f("chat",[Q?.chat,Q?.chat_omitted,Q?.players.map(oe=>[oe.id,oe.name])],()=>S(Q)),O=Q,P=F.session_id;let J=Q?.activity,te=J?.production.reduce((oe,fe)=>oe+fe.count,0)||0;_t(n("#production-count"),J?.available?`${te}${J.omitted_production||J.unresolved_orders?"+":""}`:"\u2014");let ce=JSON.stringify([F.session_id,Q?.players.map(oe=>[oe.id,oe.name,oe.color]),J?.available,J?.error,J?.omitted_production,J?.omitted_inventory,J?.unresolved_orders]);m("production",ce,J?.production,()=>R(Q,F.session_id)),m("inventory",`${ce}|${n("#inventory-filter").value}`,J?.inventory,()=>C(Q,F.session_id,n("#inventory-content"),{interactive:!0})),X=F,Fe()}function L(){let F=ve();(!F||ge.matches)&&(V=!1);let H=!ge.matches&&F&&V;G=ge.matches&&F||H;let Q=n("#match-dock");Q.hidden=!G,Q.dataset.drawer=H?"open":"off",n("#match-dock-content").hidden=H?!1:W,Fe(),a()?.invalidateLayout?.()}function le(F){return V=!!F&&!ge.matches&&ve(),L(),V}for(let F of["production","inventory","economy"])n(`#dock-show-${F}`).onclick=()=>{if(Z!==F){Z=F;for(let H of["production","inventory","economy"])n(`#dock-show-${H}`).setAttribute("aria-pressed",String(H===F)),n(`#dock-${H}`).hidden=H!==F;n("#dock-caption").textContent=F==="production"?"Active jobs \xB7 reported progress":F==="inventory"?"Observed types \xB7 ready / pending jobs":"Resource bank, income, workers & supply",Fe(),n(".match-dock-scroll").scrollTop=0}};return n("#dock-toggle").onclick=()=>{W=!W,n("#match-dock").dataset.collapsed=String(W),n("#match-dock-content").hidden=W,n("#dock-toggle").setAttribute("aria-expanded",String(!W)),n("#dock-toggle").textContent=W?"Show":"Hide",Fe(),a()?.invalidateLayout?.()},ge.addEventListener("change",L),L(),{render:re,time:Ss,layout:L,setDockOpen:le,isDockOpen:Re}}var Bo=new ac,um=location.pathname.match(/^\/clips\/([A-Za-z0-9_-]{24})$/),Uu=um?lm({clipId:um[1],tacticalView:Bo}):null,dm=Uu?null:new hc({tacticalView:Bo}),Gb=hm({tacticalView:Bo}),Wb=cm({getProvider:()=>Uu||dm}),Xb=am();window.TacticalView=Bo;Qp({tacticalView:Bo,timelinePlayer:dm,clipPlayer:Uu,panels:Gb,inspector:Wb,createdClips:Xb});})();
