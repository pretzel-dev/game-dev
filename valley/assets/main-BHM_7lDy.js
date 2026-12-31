/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Ec="170";const Gi="",Ve="srgb",xa="srgb-linear",Do="linear",he="srgb";const _h="300 es";class ya{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const r=this._listeners[t];if(r!==void 0){const a=r.indexOf(e);a!==-1&&r.splice(a,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const i=this._listeners[t.type];if(i!==void 0){t.target=this;const r=i.slice(0);for(let a=0,s=r.length;a<s;a++)r[a].call(this,t);t.target=null}}}const tn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],tl=Math.PI/180,Jl=180/Math.PI;function wi(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(tn[n&255]+tn[n>>8&255]+tn[n>>16&255]+tn[n>>24&255]+"-"+tn[t&255]+tn[t>>8&255]+"-"+tn[t>>16&15|64]+tn[t>>24&255]+"-"+tn[e&63|128]+tn[e>>8&255]+"-"+tn[e>>16&255]+tn[e>>24&255]+tn[i&255]+tn[i>>8&255]+tn[i>>16&255]+tn[i>>24&255]).toLowerCase()}function Je(n,t,e){return Math.max(t,Math.min(e,n))}function Jd(n,t){return(n%t+t)%t}function el(n,t,e){return(1-e)*n+e*t}function ni(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function ue(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}class ct{constructor(t=0,e=0){ct.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6],this.y=r[1]*e+r[4]*i+r[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Je(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),r=Math.sin(e),a=this.x-t.x,s=this.y-t.y;return this.x=a*i-s*r+t.x,this.y=a*r+s*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Wt{constructor(t,e,i,r,a,s,o,l,c){Wt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,r,a,s,o,l,c)}set(t,e,i,r,a,s,o,l,c){const h=this.elements;return h[0]=t,h[1]=r,h[2]=o,h[3]=e,h[4]=a,h[5]=l,h[6]=i,h[7]=s,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,r=e.elements,a=this.elements,s=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],f=i[5],m=i[8],_=r[0],g=r[3],p=r[6],b=r[1],x=r[4],v=r[7],E=r[2],T=r[5],C=r[8];return a[0]=s*_+o*b+l*E,a[3]=s*g+o*x+l*T,a[6]=s*p+o*v+l*C,a[1]=c*_+h*b+u*E,a[4]=c*g+h*x+u*T,a[7]=c*p+h*v+u*C,a[2]=d*_+f*b+m*E,a[5]=d*g+f*x+m*T,a[8]=d*p+f*v+m*C,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],r=t[2],a=t[3],s=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*s*h-e*o*c-i*a*h+i*o*l+r*a*c-r*s*l}invert(){const t=this.elements,e=t[0],i=t[1],r=t[2],a=t[3],s=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*s-o*c,d=o*l-h*a,f=c*a-s*l,m=e*u+i*d+r*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/m;return t[0]=u*_,t[1]=(r*c-h*i)*_,t[2]=(o*i-r*s)*_,t[3]=d*_,t[4]=(h*e-r*l)*_,t[5]=(r*a-o*e)*_,t[6]=f*_,t[7]=(i*l-c*e)*_,t[8]=(s*e-i*a)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,r,a,s,o){const l=Math.cos(a),c=Math.sin(a);return this.set(i*l,i*c,-i*(l*s+c*o)+s+t,-r*c,r*l,-r*(-c*s+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(nl.makeScale(t,e)),this}rotate(t){return this.premultiply(nl.makeRotation(-t)),this}translate(t,e){return this.premultiply(nl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let r=0;r<9;r++)if(e[r]!==i[r])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const nl=new Wt;function nf(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function mo(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Zd(){const n=mo("canvas");return n.style.display="block",n}const vh={};function Ha(n){n in vh||(vh[n]=!0,console.warn(n))}function Qd(n,t,e){return new Promise(function(i,r){function a(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:setTimeout(a,e);break;default:i()}}setTimeout(a,e)})}function tp(n){const t=n.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function ep(n){const t=n.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const te={enabled:!0,workingColorSpace:xa,spaces:{},convert:function(n,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===he&&(n.r=Ei(n.r),n.g=Ei(n.g),n.b=Ei(n.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(n.applyMatrix3(this.spaces[t].toXYZ),n.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===he&&(n.r=sa(n.r),n.g=sa(n.g),n.b=sa(n.b))),n},fromWorkingColorSpace:function(n,t){return this.convert(n,this.workingColorSpace,t)},toWorkingColorSpace:function(n,t){return this.convert(n,t,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===Gi?Do:this.spaces[n].transfer},getLuminanceCoefficients:function(n,t=this.workingColorSpace){return n.fromArray(this.spaces[t].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,t,e){return n.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}};function Ei(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function sa(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}const xh=[.64,.33,.3,.6,.15,.06],yh=[.2126,.7152,.0722],Mh=[.3127,.329],Sh=new Wt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),wh=new Wt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);te.define({[xa]:{primaries:xh,whitePoint:Mh,transfer:Do,toXYZ:Sh,fromXYZ:wh,luminanceCoefficients:yh,workingColorSpaceConfig:{unpackColorSpace:Ve},outputColorSpaceConfig:{drawingBufferColorSpace:Ve}},[Ve]:{primaries:xh,whitePoint:Mh,transfer:he,toXYZ:Sh,fromXYZ:wh,luminanceCoefficients:yh,outputColorSpaceConfig:{drawingBufferColorSpace:Ve}}});let Lr;class np{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Lr===void 0&&(Lr=mo("canvas")),Lr.width=t.width,Lr.height=t.height;const i=Lr.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=Lr}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=mo("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const r=i.getImageData(0,0,t.width,t.height),a=r.data;for(let s=0;s<a.length;s++)a[s]=Ei(a[s]/255)*255;return i.putImageData(r,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Ei(e[i]/255)*255):e[i]=Ei(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let ip=0;class rf{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ip++}),this.uuid=wi(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let a;if(Array.isArray(r)){a=[];for(let s=0,o=r.length;s<o;s++)r[s].isDataTexture?a.push(il(r[s].image)):a.push(il(r[s]))}else a=il(r);i.url=a}return e||(t.images[this.uuid]=i),i}}function il(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?np.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let rp=0;class cn extends ya{constructor(t=cn.DEFAULT_IMAGE,e=cn.DEFAULT_MAPPING,i=1001,r=1001,a=1006,s=1008,o=1023,l=1009,c=cn.DEFAULT_ANISOTROPY,h=Gi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:rp++}),this.uuid=wi(),this.name="",this.source=new rf(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=a,this.minFilter=s,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ct(0,0),this.repeat=new ct(1,1),this.center=new ct(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Wt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==300)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case 1e3:t.x=t.x-Math.floor(t.x);break;case 1001:t.x=t.x<0?0:1;break;case 1002:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case 1e3:t.y=t.y-Math.floor(t.y);break;case 1001:t.y=t.y<0?0:1;break;case 1002:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}cn.DEFAULT_IMAGE=null;cn.DEFAULT_MAPPING=300;cn.DEFAULT_ANISOTROPY=1;class Me{constructor(t=0,e=0,i=0,r=1){Me.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=r}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,r){return this.x=t,this.y=e,this.z=i,this.w=r,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,r=this.z,a=this.w,s=t.elements;return this.x=s[0]*e+s[4]*i+s[8]*r+s[12]*a,this.y=s[1]*e+s[5]*i+s[9]*r+s[13]*a,this.z=s[2]*e+s[6]*i+s[10]*r+s[14]*a,this.w=s[3]*e+s[7]*i+s[11]*r+s[15]*a,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,r,a;const l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],m=l[9],_=l[2],g=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-_)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+_)<.1&&Math.abs(m+g)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const x=(c+1)/2,v=(f+1)/2,E=(p+1)/2,T=(h+d)/4,C=(u+_)/4,R=(m+g)/4;return x>v&&x>E?x<.01?(i=0,r=.707106781,a=.707106781):(i=Math.sqrt(x),r=T/i,a=C/i):v>E?v<.01?(i=.707106781,r=0,a=.707106781):(r=Math.sqrt(v),i=T/r,a=R/r):E<.01?(i=.707106781,r=.707106781,a=0):(a=Math.sqrt(E),i=C/a,r=R/a),this.set(i,r,a,e),this}let b=Math.sqrt((g-m)*(g-m)+(u-_)*(u-_)+(d-h)*(d-h));return Math.abs(b)<.001&&(b=1),this.x=(g-m)/b,this.y=(u-_)/b,this.z=(d-h)/b,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class ap extends ya{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Me(0,0,t,e),this.scissorTest=!1,this.viewport=new Me(0,0,t,e);const r={width:t,height:e,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);const a=new cn(r,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);a.flipY=!1,a.generateMipmaps=i.generateMipmaps,a.internalFormat=i.internalFormat,this.textures=[];const s=i.count;for(let o=0;o<s;o++)this.textures[o]=a.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let r=0,a=this.textures.length;r<a;r++)this.textures[r].image.width=t,this.textures[r].image.height=e,this.textures[r].image.depth=i;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,r=t.textures.length;i<r;i++)this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new rf(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class xr extends ap{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class af extends cn{constructor(t=null,e=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:r},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class sp extends cn{constructor(t=null,e=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:r},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Yn{constructor(t=0,e=0,i=0,r=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=r}static slerpFlat(t,e,i,r,a,s,o){let l=i[r+0],c=i[r+1],h=i[r+2],u=i[r+3];const d=a[s+0],f=a[s+1],m=a[s+2],_=a[s+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=d,t[e+1]=f,t[e+2]=m,t[e+3]=_;return}if(u!==_||l!==d||c!==f||h!==m){let g=1-o;const p=l*d+c*f+h*m+u*_,b=p>=0?1:-1,x=1-p*p;if(x>Number.EPSILON){const E=Math.sqrt(x),T=Math.atan2(E,p*b);g=Math.sin(g*T)/E,o=Math.sin(o*T)/E}const v=o*b;if(l=l*g+d*v,c=c*g+f*v,h=h*g+m*v,u=u*g+_*v,g===1-o){const E=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=E,c*=E,h*=E,u*=E}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,r,a,s){const o=i[r],l=i[r+1],c=i[r+2],h=i[r+3],u=a[s],d=a[s+1],f=a[s+2],m=a[s+3];return t[e]=o*m+h*u+l*f-c*d,t[e+1]=l*m+h*d+c*u-o*f,t[e+2]=c*m+h*f+o*d-l*u,t[e+3]=h*m-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,r){return this._x=t,this._y=e,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,r=t._y,a=t._z,s=t._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(r/2),u=o(a/2),d=l(i/2),f=l(r/2),m=l(a/2);switch(s){case"XYZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"YXZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"ZXY":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"ZYX":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"YZX":this._x=d*h*u+c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u-d*f*m;break;case"XZY":this._x=d*h*u-c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u+d*f*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+s)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,r=Math.sin(i);return this._x=t.x*r,this._y=t.y*r,this._z=t.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],r=e[4],a=e[8],s=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=i+o+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(a-c)*f,this._z=(s-r)*f}else if(i>o&&i>u){const f=2*Math.sqrt(1+i-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(r+s)/f,this._z=(a+c)/f}else if(o>u){const f=2*Math.sqrt(1+o-i-u);this._w=(a-c)/f,this._x=(r+s)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-i-o);this._w=(s-r)/f,this._x=(a+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Je(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const r=Math.min(1,e/i);return this.slerp(t,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,r=t._y,a=t._z,s=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+s*o+r*c-a*l,this._y=r*h+s*l+a*o-i*c,this._z=a*h+s*c+i*l-r*o,this._w=s*h-i*o-r*l-a*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,r=this._y,a=this._z,s=this._w;let o=s*t._w+i*t._x+r*t._y+a*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=s,this._x=i,this._y=r,this._z=a,this;const l=1-o*o;if(l<=Number.EPSILON){const f=1-e;return this._w=f*s+e*this._w,this._x=f*i+e*this._x,this._y=f*r+e*this._y,this._z=f*a+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=s*u+this._w*d,this._x=i*u+this._x*d,this._y=r*u+this._y*d,this._z=a*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),a=Math.sqrt(i);return this.set(r*Math.sin(t),r*Math.cos(t),a*Math.sin(e),a*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class F{constructor(t=0,e=0,i=0){F.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Eh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Eh.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,r=this.z,a=t.elements;return this.x=a[0]*e+a[3]*i+a[6]*r,this.y=a[1]*e+a[4]*i+a[7]*r,this.z=a[2]*e+a[5]*i+a[8]*r,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,r=this.z,a=t.elements,s=1/(a[3]*e+a[7]*i+a[11]*r+a[15]);return this.x=(a[0]*e+a[4]*i+a[8]*r+a[12])*s,this.y=(a[1]*e+a[5]*i+a[9]*r+a[13])*s,this.z=(a[2]*e+a[6]*i+a[10]*r+a[14])*s,this}applyQuaternion(t){const e=this.x,i=this.y,r=this.z,a=t.x,s=t.y,o=t.z,l=t.w,c=2*(s*r-o*i),h=2*(o*e-a*r),u=2*(a*i-s*e);return this.x=e+l*c+s*u-o*h,this.y=i+l*h+o*c-a*u,this.z=r+l*u+a*h-s*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,r=this.z,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*r,this.y=a[1]*e+a[5]*i+a[9]*r,this.z=a[2]*e+a[6]*i+a[10]*r,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,r=t.y,a=t.z,s=e.x,o=e.y,l=e.z;return this.x=r*l-a*o,this.y=a*s-i*l,this.z=i*o-r*s,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return rl.copy(this).projectOnVector(t),this.sub(rl)}reflect(t){return this.sub(rl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Je(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,r=this.z-t.z;return e*e+i*i+r*r}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const r=Math.sin(e)*t;return this.x=r*Math.sin(i),this.y=Math.cos(e)*t,this.z=r*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),r=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=r,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const rl=new F,Eh=new Yn;class Er{constructor(t=new F(1/0,1/0,1/0),e=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Gn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Gn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=Gn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const a=i.getAttribute("position");if(e===!0&&a!==void 0&&t.isInstancedMesh!==!0)for(let s=0,o=a.count;s<o;s++)t.isMesh===!0?t.getVertexPosition(s,Gn):Gn.fromBufferAttribute(a,s),Gn.applyMatrix4(t.matrixWorld),this.expandByPoint(Gn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ps.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ps.copy(i.boundingBox)),Ps.applyMatrix4(t.matrixWorld),this.union(Ps)}const r=t.children;for(let a=0,s=r.length;a<s;a++)this.expandByObject(r[a],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Gn),Gn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(La),Ds.subVectors(this.max,La),Fr.subVectors(t.a,La),Ur.subVectors(t.b,La),Ir.subVectors(t.c,La),Ui.subVectors(Ur,Fr),Ii.subVectors(Ir,Ur),Zi.subVectors(Fr,Ir);let e=[0,-Ui.z,Ui.y,0,-Ii.z,Ii.y,0,-Zi.z,Zi.y,Ui.z,0,-Ui.x,Ii.z,0,-Ii.x,Zi.z,0,-Zi.x,-Ui.y,Ui.x,0,-Ii.y,Ii.x,0,-Zi.y,Zi.x,0];return!al(e,Fr,Ur,Ir,Ds)||(e=[1,0,0,0,1,0,0,0,1],!al(e,Fr,Ur,Ir,Ds))?!1:(Ls.crossVectors(Ui,Ii),e=[Ls.x,Ls.y,Ls.z],al(e,Fr,Ur,Ir,Ds))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Gn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Gn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(di[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),di[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),di[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),di[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),di[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),di[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),di[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),di[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(di),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const di=[new F,new F,new F,new F,new F,new F,new F,new F],Gn=new F,Ps=new Er,Fr=new F,Ur=new F,Ir=new F,Ui=new F,Ii=new F,Zi=new F,La=new F,Ds=new F,Ls=new F,Qi=new F;function al(n,t,e,i,r){for(let a=0,s=n.length-3;a<=s;a+=3){Qi.fromArray(n,a);const o=r.x*Math.abs(Qi.x)+r.y*Math.abs(Qi.y)+r.z*Math.abs(Qi.z),l=t.dot(Qi),c=e.dot(Qi),h=i.dot(Qi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const op=new Er,Fa=new F,sl=new F;class Tr{constructor(t=new F,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):op.setFromPoints(t).getCenter(i);let r=0;for(let a=0,s=t.length;a<s;a++)r=Math.max(r,i.distanceToSquared(t[a]));return this.radius=Math.sqrt(r),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Fa.subVectors(t,this.center);const e=Fa.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),r=(i-this.radius)*.5;this.center.addScaledVector(Fa,r/i),this.radius+=r}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(sl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Fa.copy(t.center).add(sl)),this.expandByPoint(Fa.copy(t.center).sub(sl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const pi=new F,ol=new F,Fs=new F,Ni=new F,ll=new F,Us=new F,cl=new F;class Tc{constructor(t=new F,e=new F(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,pi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=pi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(pi.copy(this.origin).addScaledVector(this.direction,e),pi.distanceToSquared(t))}distanceSqToSegment(t,e,i,r){ol.copy(t).add(e).multiplyScalar(.5),Fs.copy(e).sub(t).normalize(),Ni.copy(this.origin).sub(ol);const a=t.distanceTo(e)*.5,s=-this.direction.dot(Fs),o=Ni.dot(this.direction),l=-Ni.dot(Fs),c=Ni.lengthSq(),h=Math.abs(1-s*s);let u,d,f,m;if(h>0)if(u=s*l-o,d=s*o-l,m=a*h,u>=0)if(d>=-m)if(d<=m){const _=1/h;u*=_,d*=_,f=u*(u+s*d+2*o)+d*(s*u+d+2*l)+c}else d=a,u=Math.max(0,-(s*d+o)),f=-u*u+d*(d+2*l)+c;else d=-a,u=Math.max(0,-(s*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-m?(u=Math.max(0,-(-s*a+o)),d=u>0?-a:Math.min(Math.max(-a,-l),a),f=-u*u+d*(d+2*l)+c):d<=m?(u=0,d=Math.min(Math.max(-a,-l),a),f=d*(d+2*l)+c):(u=Math.max(0,-(s*a+o)),d=u>0?a:Math.min(Math.max(-a,-l),a),f=-u*u+d*(d+2*l)+c);else d=s>0?-a:a,u=Math.max(0,-(s*d+o)),f=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(ol).addScaledVector(Fs,d),f}intersectSphere(t,e){pi.subVectors(t.center,this.origin);const i=pi.dot(this.direction),r=pi.dot(pi)-i*i,a=t.radius*t.radius;if(r>a)return null;const s=Math.sqrt(a-r),o=i-s,l=i+s;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,r,a,s,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(t.min.x-d.x)*c,r=(t.max.x-d.x)*c):(i=(t.max.x-d.x)*c,r=(t.min.x-d.x)*c),h>=0?(a=(t.min.y-d.y)*h,s=(t.max.y-d.y)*h):(a=(t.max.y-d.y)*h,s=(t.min.y-d.y)*h),i>s||a>r||((a>i||isNaN(i))&&(i=a),(s<r||isNaN(r))&&(r=s),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),i>l||o>r)||((o>i||i!==i)&&(i=o),(l<r||r!==r)&&(r=l),r<0)?null:this.at(i>=0?i:r,e)}intersectsBox(t){return this.intersectBox(t,pi)!==null}intersectTriangle(t,e,i,r,a){ll.subVectors(e,t),Us.subVectors(i,t),cl.crossVectors(ll,Us);let s=this.direction.dot(cl),o;if(s>0){if(r)return null;o=1}else if(s<0)o=-1,s=-s;else return null;Ni.subVectors(this.origin,t);const l=o*this.direction.dot(Us.crossVectors(Ni,Us));if(l<0)return null;const c=o*this.direction.dot(ll.cross(Ni));if(c<0||l+c>s)return null;const h=-o*Ni.dot(cl);return h<0?null:this.at(h/s,a)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class re{constructor(t,e,i,r,a,s,o,l,c,h,u,d,f,m,_,g){re.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,r,a,s,o,l,c,h,u,d,f,m,_,g)}set(t,e,i,r,a,s,o,l,c,h,u,d,f,m,_,g){const p=this.elements;return p[0]=t,p[4]=e,p[8]=i,p[12]=r,p[1]=a,p[5]=s,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=m,p[11]=_,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new re().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,r=1/Nr.setFromMatrixColumn(t,0).length(),a=1/Nr.setFromMatrixColumn(t,1).length(),s=1/Nr.setFromMatrixColumn(t,2).length();return e[0]=i[0]*r,e[1]=i[1]*r,e[2]=i[2]*r,e[3]=0,e[4]=i[4]*a,e[5]=i[5]*a,e[6]=i[6]*a,e[7]=0,e[8]=i[8]*s,e[9]=i[9]*s,e[10]=i[10]*s,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,r=t.y,a=t.z,s=Math.cos(i),o=Math.sin(i),l=Math.cos(r),c=Math.sin(r),h=Math.cos(a),u=Math.sin(a);if(t.order==="XYZ"){const d=s*h,f=s*u,m=o*h,_=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+m*c,e[5]=d-_*c,e[9]=-o*l,e[2]=_-d*c,e[6]=m+f*c,e[10]=s*l}else if(t.order==="YXZ"){const d=l*h,f=l*u,m=c*h,_=c*u;e[0]=d+_*o,e[4]=m*o-f,e[8]=s*c,e[1]=s*u,e[5]=s*h,e[9]=-o,e[2]=f*o-m,e[6]=_+d*o,e[10]=s*l}else if(t.order==="ZXY"){const d=l*h,f=l*u,m=c*h,_=c*u;e[0]=d-_*o,e[4]=-s*u,e[8]=m+f*o,e[1]=f+m*o,e[5]=s*h,e[9]=_-d*o,e[2]=-s*c,e[6]=o,e[10]=s*l}else if(t.order==="ZYX"){const d=s*h,f=s*u,m=o*h,_=o*u;e[0]=l*h,e[4]=m*c-f,e[8]=d*c+_,e[1]=l*u,e[5]=_*c+d,e[9]=f*c-m,e[2]=-c,e[6]=o*l,e[10]=s*l}else if(t.order==="YZX"){const d=s*l,f=s*c,m=o*l,_=o*c;e[0]=l*h,e[4]=_-d*u,e[8]=m*u+f,e[1]=u,e[5]=s*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+m,e[10]=d-_*u}else if(t.order==="XZY"){const d=s*l,f=s*c,m=o*l,_=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+_,e[5]=s*h,e[9]=f*u-m,e[2]=m*u-f,e[6]=o*h,e[10]=_*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(lp,t,cp)}lookAt(t,e,i){const r=this.elements;return yn.subVectors(t,e),yn.lengthSq()===0&&(yn.z=1),yn.normalize(),ki.crossVectors(i,yn),ki.lengthSq()===0&&(Math.abs(i.z)===1?yn.x+=1e-4:yn.z+=1e-4,yn.normalize(),ki.crossVectors(i,yn)),ki.normalize(),Is.crossVectors(yn,ki),r[0]=ki.x,r[4]=Is.x,r[8]=yn.x,r[1]=ki.y,r[5]=Is.y,r[9]=yn.y,r[2]=ki.z,r[6]=Is.z,r[10]=yn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,r=e.elements,a=this.elements,s=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],f=i[13],m=i[2],_=i[6],g=i[10],p=i[14],b=i[3],x=i[7],v=i[11],E=i[15],T=r[0],C=r[4],R=r[8],M=r[12],y=r[1],D=r[5],z=r[9],O=r[13],H=r[2],J=r[6],W=r[10],it=r[14],X=r[3],ht=r[7],bt=r[11],St=r[15];return a[0]=s*T+o*y+l*H+c*X,a[4]=s*C+o*D+l*J+c*ht,a[8]=s*R+o*z+l*W+c*bt,a[12]=s*M+o*O+l*it+c*St,a[1]=h*T+u*y+d*H+f*X,a[5]=h*C+u*D+d*J+f*ht,a[9]=h*R+u*z+d*W+f*bt,a[13]=h*M+u*O+d*it+f*St,a[2]=m*T+_*y+g*H+p*X,a[6]=m*C+_*D+g*J+p*ht,a[10]=m*R+_*z+g*W+p*bt,a[14]=m*M+_*O+g*it+p*St,a[3]=b*T+x*y+v*H+E*X,a[7]=b*C+x*D+v*J+E*ht,a[11]=b*R+x*z+v*W+E*bt,a[15]=b*M+x*O+v*it+E*St,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],r=t[8],a=t[12],s=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],m=t[3],_=t[7],g=t[11],p=t[15];return m*(+a*l*u-r*c*u-a*o*d+i*c*d+r*o*f-i*l*f)+_*(+e*l*f-e*c*d+a*s*d-r*s*f+r*c*h-a*l*h)+g*(+e*c*u-e*o*f-a*s*u+i*s*f+a*o*h-i*c*h)+p*(-r*o*h-e*l*u+e*o*d+r*s*u-i*s*d+i*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const r=this.elements;return t.isVector3?(r[12]=t.x,r[13]=t.y,r[14]=t.z):(r[12]=t,r[13]=e,r[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],r=t[2],a=t[3],s=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],m=t[12],_=t[13],g=t[14],p=t[15],b=u*g*c-_*d*c+_*l*f-o*g*f-u*l*p+o*d*p,x=m*d*c-h*g*c-m*l*f+s*g*f+h*l*p-s*d*p,v=h*_*c-m*u*c+m*o*f-s*_*f-h*o*p+s*u*p,E=m*u*l-h*_*l-m*o*d+s*_*d+h*o*g-s*u*g,T=e*b+i*x+r*v+a*E;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const C=1/T;return t[0]=b*C,t[1]=(_*d*a-u*g*a-_*r*f+i*g*f+u*r*p-i*d*p)*C,t[2]=(o*g*a-_*l*a+_*r*c-i*g*c-o*r*p+i*l*p)*C,t[3]=(u*l*a-o*d*a-u*r*c+i*d*c+o*r*f-i*l*f)*C,t[4]=x*C,t[5]=(h*g*a-m*d*a+m*r*f-e*g*f-h*r*p+e*d*p)*C,t[6]=(m*l*a-s*g*a-m*r*c+e*g*c+s*r*p-e*l*p)*C,t[7]=(s*d*a-h*l*a+h*r*c-e*d*c-s*r*f+e*l*f)*C,t[8]=v*C,t[9]=(m*u*a-h*_*a-m*i*f+e*_*f+h*i*p-e*u*p)*C,t[10]=(s*_*a-m*o*a+m*i*c-e*_*c-s*i*p+e*o*p)*C,t[11]=(h*o*a-s*u*a-h*i*c+e*u*c+s*i*f-e*o*f)*C,t[12]=E*C,t[13]=(h*_*r-m*u*r+m*i*d-e*_*d-h*i*g+e*u*g)*C,t[14]=(m*o*r-s*_*r-m*i*l+e*_*l+s*i*g-e*o*g)*C,t[15]=(s*u*r-h*o*r+h*i*l-e*u*l-s*i*d+e*o*d)*C,this}scale(t){const e=this.elements,i=t.x,r=t.y,a=t.z;return e[0]*=i,e[4]*=r,e[8]*=a,e[1]*=i,e[5]*=r,e[9]*=a,e[2]*=i,e[6]*=r,e[10]*=a,e[3]*=i,e[7]*=r,e[11]*=a,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],r=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,r))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),r=Math.sin(e),a=1-i,s=t.x,o=t.y,l=t.z,c=a*s,h=a*o;return this.set(c*s+i,c*o-r*l,c*l+r*o,0,c*o+r*l,h*o+i,h*l-r*s,0,c*l-r*o,h*l+r*s,a*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,r,a,s){return this.set(1,i,a,0,t,1,s,0,e,r,1,0,0,0,0,1),this}compose(t,e,i){const r=this.elements,a=e._x,s=e._y,o=e._z,l=e._w,c=a+a,h=s+s,u=o+o,d=a*c,f=a*h,m=a*u,_=s*h,g=s*u,p=o*u,b=l*c,x=l*h,v=l*u,E=i.x,T=i.y,C=i.z;return r[0]=(1-(_+p))*E,r[1]=(f+v)*E,r[2]=(m-x)*E,r[3]=0,r[4]=(f-v)*T,r[5]=(1-(d+p))*T,r[6]=(g+b)*T,r[7]=0,r[8]=(m+x)*C,r[9]=(g-b)*C,r[10]=(1-(d+_))*C,r[11]=0,r[12]=t.x,r[13]=t.y,r[14]=t.z,r[15]=1,this}decompose(t,e,i){const r=this.elements;let a=Nr.set(r[0],r[1],r[2]).length();const s=Nr.set(r[4],r[5],r[6]).length(),o=Nr.set(r[8],r[9],r[10]).length();this.determinant()<0&&(a=-a),t.x=r[12],t.y=r[13],t.z=r[14],Hn.copy(this);const c=1/a,h=1/s,u=1/o;return Hn.elements[0]*=c,Hn.elements[1]*=c,Hn.elements[2]*=c,Hn.elements[4]*=h,Hn.elements[5]*=h,Hn.elements[6]*=h,Hn.elements[8]*=u,Hn.elements[9]*=u,Hn.elements[10]*=u,e.setFromRotationMatrix(Hn),i.x=a,i.y=s,i.z=o,this}makePerspective(t,e,i,r,a,s,o=2e3){const l=this.elements,c=2*a/(e-t),h=2*a/(i-r),u=(e+t)/(e-t),d=(i+r)/(i-r);let f,m;if(o===2e3)f=-(s+a)/(s-a),m=-2*s*a/(s-a);else if(o===2001)f=-s/(s-a),m=-s*a/(s-a);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,r,a,s,o=2e3){const l=this.elements,c=1/(e-t),h=1/(i-r),u=1/(s-a),d=(e+t)*c,f=(i+r)*h;let m,_;if(o===2e3)m=(s+a)*u,_=-2*u;else if(o===2001)m=a*u,_=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=_,l[14]=-m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let r=0;r<16;r++)if(e[r]!==i[r])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const Nr=new F,Hn=new re,lp=new F(0,0,0),cp=new F(1,1,1),ki=new F,Is=new F,yn=new F,Th=new re,Ah=new Yn;class $n{constructor(t=0,e=0,i=0,r=$n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=r}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,r=this._order){return this._x=t,this._y=e,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const r=t.elements,a=r[0],s=r[4],o=r[8],l=r[1],c=r[5],h=r[9],u=r[2],d=r[6],f=r[10];switch(e){case"XYZ":this._y=Math.asin(Je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-s,a)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Je(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,a),this._z=0);break;case"ZXY":this._x=Math.asin(Je(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-s,c)):(this._y=0,this._z=Math.atan2(l,a));break;case"ZYX":this._y=Math.asin(-Je(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,a)):(this._x=0,this._z=Math.atan2(-s,c));break;case"YZX":this._z=Math.asin(Je(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,a)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Je(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,a)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Th.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Th,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ah.setFromEuler(this),this.setFromQuaternion(Ah,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}$n.DEFAULT_ORDER="XYZ";class Ac{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let hp=0;const Rh=new F,kr=new Yn,mi=new re,Ns=new F,Ua=new F,up=new F,fp=new Yn,Ch=new F(1,0,0),Ph=new F(0,1,0),Dh=new F(0,0,1),Lh={type:"added"},dp={type:"removed"},Or={type:"childadded",child:null},hl={type:"childremoved",child:null};class je extends ya{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:hp++}),this.uuid=wi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=je.DEFAULT_UP.clone();const t=new F,e=new $n,i=new Yn,r=new F(1,1,1);function a(){i.setFromEuler(e,!1)}function s(){e.setFromQuaternion(i,void 0,!1)}e._onChange(a),i._onChange(s),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new re},normalMatrix:{value:new Wt}}),this.matrix=new re,this.matrixWorld=new re,this.matrixAutoUpdate=je.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=je.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ac,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return kr.setFromAxisAngle(t,e),this.quaternion.multiply(kr),this}rotateOnWorldAxis(t,e){return kr.setFromAxisAngle(t,e),this.quaternion.premultiply(kr),this}rotateX(t){return this.rotateOnAxis(Ch,t)}rotateY(t){return this.rotateOnAxis(Ph,t)}rotateZ(t){return this.rotateOnAxis(Dh,t)}translateOnAxis(t,e){return Rh.copy(t).applyQuaternion(this.quaternion),this.position.add(Rh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Ch,t)}translateY(t){return this.translateOnAxis(Ph,t)}translateZ(t){return this.translateOnAxis(Dh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(mi.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Ns.copy(t):Ns.set(t,e,i);const r=this.parent;this.updateWorldMatrix(!0,!1),Ua.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?mi.lookAt(Ua,Ns,this.up):mi.lookAt(Ns,Ua,this.up),this.quaternion.setFromRotationMatrix(mi),r&&(mi.extractRotation(r.matrixWorld),kr.setFromRotationMatrix(mi),this.quaternion.premultiply(kr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Lh),Or.child=t,this.dispatchEvent(Or),Or.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(dp),hl.child=t,this.dispatchEvent(hl),hl.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),mi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),mi.multiply(t.parent.matrixWorld)),t.applyMatrix4(mi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Lh),Or.child=t,this.dispatchEvent(Or),Or.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,r=this.children.length;i<r;i++){const s=this.children[i].getObjectByProperty(t,e);if(s!==void 0)return s}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const r=this.children;for(let a=0,s=r.length;a<s;a++)r[a].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ua,t,up),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ua,fp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const r=this.children;for(let a=0,s=r.length;a<s;a++)r[a].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function a(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=a(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];a(t.shapes,u)}else a(t.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(a(t.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(a(t.materials,this.material[l]));r.material=o}else r.material=a(t.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];r.animations.push(a(t.animations,l))}}if(e){const o=s(t.geometries),l=s(t.materials),c=s(t.textures),h=s(t.images),u=s(t.shapes),d=s(t.skeletons),f=s(t.animations),m=s(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),m.length>0&&(i.nodes=m)}return i.object=r,i;function s(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const r=t.children[i];this.add(r.clone())}return this}}je.DEFAULT_UP=new F(0,1,0);je.DEFAULT_MATRIX_AUTO_UPDATE=!0;je.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Vn=new F,gi=new F,ul=new F,bi=new F,zr=new F,Br=new F,Fh=new F,fl=new F,dl=new F,pl=new F,ml=new Me,gl=new Me,bl=new Me;class qn{constructor(t=new F,e=new F,i=new F){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,r){r.subVectors(i,e),Vn.subVectors(t,e),r.cross(Vn);const a=r.lengthSq();return a>0?r.multiplyScalar(1/Math.sqrt(a)):r.set(0,0,0)}static getBarycoord(t,e,i,r,a){Vn.subVectors(r,e),gi.subVectors(i,e),ul.subVectors(t,e);const s=Vn.dot(Vn),o=Vn.dot(gi),l=Vn.dot(ul),c=gi.dot(gi),h=gi.dot(ul),u=s*c-o*o;if(u===0)return a.set(0,0,0),null;const d=1/u,f=(c*l-o*h)*d,m=(s*h-o*l)*d;return a.set(1-f-m,m,f)}static containsPoint(t,e,i,r){return this.getBarycoord(t,e,i,r,bi)===null?!1:bi.x>=0&&bi.y>=0&&bi.x+bi.y<=1}static getInterpolation(t,e,i,r,a,s,o,l){return this.getBarycoord(t,e,i,r,bi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(a,bi.x),l.addScaledVector(s,bi.y),l.addScaledVector(o,bi.z),l)}static getInterpolatedAttribute(t,e,i,r,a,s){return ml.setScalar(0),gl.setScalar(0),bl.setScalar(0),ml.fromBufferAttribute(t,e),gl.fromBufferAttribute(t,i),bl.fromBufferAttribute(t,r),s.setScalar(0),s.addScaledVector(ml,a.x),s.addScaledVector(gl,a.y),s.addScaledVector(bl,a.z),s}static isFrontFacing(t,e,i,r){return Vn.subVectors(i,e),gi.subVectors(t,e),Vn.cross(gi).dot(r)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,r){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[r]),this}setFromAttributeAndIndices(t,e,i,r){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,r),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Vn.subVectors(this.c,this.b),gi.subVectors(this.a,this.b),Vn.cross(gi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return qn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return qn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,r,a){return qn.getInterpolation(t,this.a,this.b,this.c,e,i,r,a)}containsPoint(t){return qn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return qn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,r=this.b,a=this.c;let s,o;zr.subVectors(r,i),Br.subVectors(a,i),fl.subVectors(t,i);const l=zr.dot(fl),c=Br.dot(fl);if(l<=0&&c<=0)return e.copy(i);dl.subVectors(t,r);const h=zr.dot(dl),u=Br.dot(dl);if(h>=0&&u<=h)return e.copy(r);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return s=l/(l-h),e.copy(i).addScaledVector(zr,s);pl.subVectors(t,a);const f=zr.dot(pl),m=Br.dot(pl);if(m>=0&&f<=m)return e.copy(a);const _=f*c-l*m;if(_<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(i).addScaledVector(Br,o);const g=h*m-f*u;if(g<=0&&u-h>=0&&f-m>=0)return Fh.subVectors(a,r),o=(u-h)/(u-h+(f-m)),e.copy(r).addScaledVector(Fh,o);const p=1/(g+_+d);return s=_*p,o=d*p,e.copy(i).addScaledVector(zr,s).addScaledVector(Br,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const sf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Oi={h:0,s:0,l:0},ks={h:0,s:0,l:0};function _l(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class Xt{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const r=t;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ve){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,te.toWorkingColorSpace(this,e),this}setRGB(t,e,i,r=te.workingColorSpace){return this.r=t,this.g=e,this.b=i,te.toWorkingColorSpace(this,r),this}setHSL(t,e,i,r=te.workingColorSpace){if(t=Jd(t,1),e=Je(e,0,1),i=Je(i,0,1),e===0)this.r=this.g=this.b=i;else{const a=i<=.5?i*(1+e):i+e-i*e,s=2*i-a;this.r=_l(s,a,t+1/3),this.g=_l(s,a,t),this.b=_l(s,a,t-1/3)}return te.toWorkingColorSpace(this,r),this}setStyle(t,e=Ve){function i(a){a!==void 0&&parseFloat(a)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(t)){let a;const s=r[1],o=r[2];switch(s){case"rgb":case"rgba":if(a=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(a[4]),this.setRGB(Math.min(255,parseInt(a[1],10))/255,Math.min(255,parseInt(a[2],10))/255,Math.min(255,parseInt(a[3],10))/255,e);if(a=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(a[4]),this.setRGB(Math.min(100,parseInt(a[1],10))/100,Math.min(100,parseInt(a[2],10))/100,Math.min(100,parseInt(a[3],10))/100,e);break;case"hsl":case"hsla":if(a=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(a[4]),this.setHSL(parseFloat(a[1])/360,parseFloat(a[2])/100,parseFloat(a[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(t)){const a=r[1],s=a.length;if(s===3)return this.setRGB(parseInt(a.charAt(0),16)/15,parseInt(a.charAt(1),16)/15,parseInt(a.charAt(2),16)/15,e);if(s===6)return this.setHex(parseInt(a,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ve){const i=sf[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ei(t.r),this.g=Ei(t.g),this.b=Ei(t.b),this}copyLinearToSRGB(t){return this.r=sa(t.r),this.g=sa(t.g),this.b=sa(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ve){return te.fromWorkingColorSpace(en.copy(this),t),Math.round(Je(en.r*255,0,255))*65536+Math.round(Je(en.g*255,0,255))*256+Math.round(Je(en.b*255,0,255))}getHexString(t=Ve){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=te.workingColorSpace){te.fromWorkingColorSpace(en.copy(this),e);const i=en.r,r=en.g,a=en.b,s=Math.max(i,r,a),o=Math.min(i,r,a);let l,c;const h=(o+s)/2;if(o===s)l=0,c=0;else{const u=s-o;switch(c=h<=.5?u/(s+o):u/(2-s-o),s){case i:l=(r-a)/u+(r<a?6:0);break;case r:l=(a-i)/u+2;break;case a:l=(i-r)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=te.workingColorSpace){return te.fromWorkingColorSpace(en.copy(this),e),t.r=en.r,t.g=en.g,t.b=en.b,t}getStyle(t=Ve){te.fromWorkingColorSpace(en.copy(this),t);const e=en.r,i=en.g,r=en.b;return t!==Ve?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(t,e,i){return this.getHSL(Oi),this.setHSL(Oi.h+t,Oi.s+e,Oi.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Oi),t.getHSL(ks);const i=el(Oi.h,ks.h,e),r=el(Oi.s,ks.s,e),a=el(Oi.l,ks.l,e);return this.setHSL(i,r,a),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,r=this.b,a=t.elements;return this.r=a[0]*e+a[3]*i+a[6]*r,this.g=a[1]*e+a[4]*i+a[7]*r,this.b=a[2]*e+a[5]*i+a[8]*r,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const en=new Xt;Xt.NAMES=sf;let pp=0;class Ma extends ya{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:pp++}),this.uuid=wi(),this.name="",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Xt(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const r=this[e];if(r===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(i.blending=this.blending),this.side!==0&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==204&&(i.blendSrc=this.blendSrc),this.blendDst!==205&&(i.blendDst=this.blendDst),this.blendEquation!==100&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(i.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(a){const s=[];for(const o in a){const l=a[o];delete l.metadata,s.push(l)}return s}if(e){const a=r(t.textures),s=r(t.images);a.length>0&&(i.textures=a),s.length>0&&(i.images=s)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const r=e.length;i=new Array(r);for(let a=0;a!==r;++a)i[a]=e[a].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Rc extends Ma{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Xt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $n,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Os=mp();function mp(){const n=new ArrayBuffer(4),t=new Float32Array(n),e=new Uint32Array(n),i=new Uint32Array(512),r=new Uint32Array(512);for(let l=0;l<256;++l){const c=l-127;c<-27?(i[l]=0,i[l|256]=32768,r[l]=24,r[l|256]=24):c<-14?(i[l]=1024>>-c-14,i[l|256]=1024>>-c-14|32768,r[l]=-c-1,r[l|256]=-c-1):c<=15?(i[l]=c+15<<10,i[l|256]=c+15<<10|32768,r[l]=13,r[l|256]=13):c<128?(i[l]=31744,i[l|256]=64512,r[l]=24,r[l|256]=24):(i[l]=31744,i[l|256]=64512,r[l]=13,r[l|256]=13)}const a=new Uint32Array(2048),s=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;!(c&8388608);)c<<=1,h-=8388608;c&=-8388609,h+=947912704,a[l]=c|h}for(let l=1024;l<2048;++l)a[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)s[l]=l<<23;s[31]=1199570944,s[32]=2147483648;for(let l=33;l<63;++l)s[l]=2147483648+(l-32<<23);s[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:t,uint32View:e,baseTable:i,shiftTable:r,mantissaTable:a,exponentTable:s,offsetTable:o}}function gp(n){Math.abs(n)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),n=Je(n,-65504,65504),Os.floatView[0]=n;const t=Os.uint32View[0],e=t>>23&511;return Os.baseTable[e]+((t&8388607)>>Os.shiftTable[e])}const of={toHalfFloat:gp},Ae=new F,zs=new ct;class gn{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let r=0,a=this.itemSize;r<a;r++)this.array[t+r]=e.array[i+r];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)zs.fromBufferAttribute(this,e),zs.applyMatrix3(t),this.setXY(e,zs.x,zs.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ae.fromBufferAttribute(this,e),Ae.applyMatrix3(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ae.fromBufferAttribute(this,e),Ae.applyMatrix4(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ae.fromBufferAttribute(this,e),Ae.applyNormalMatrix(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ae.fromBufferAttribute(this,e),Ae.transformDirection(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=ni(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=ue(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ni(e,this.array)),e}setX(t,e){return this.normalized&&(e=ue(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ni(e,this.array)),e}setY(t,e){return this.normalized&&(e=ue(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ni(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ue(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ni(e,this.array)),e}setW(t,e){return this.normalized&&(e=ue(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=ue(e,this.array),i=ue(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,r){return t*=this.itemSize,this.normalized&&(e=ue(e,this.array),i=ue(i,this.array),r=ue(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=r,this}setXYZW(t,e,i,r,a){return t*=this.itemSize,this.normalized&&(e=ue(e,this.array),i=ue(i,this.array),r=ue(r,this.array),a=ue(a,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=r,this.array[t+3]=a,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==35044&&(t.usage=this.usage),t}}class lf extends gn{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class cf extends gn{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class Nt extends gn{constructor(t,e,i){super(new Float32Array(t),e,i)}}let bp=0;const Pn=new re,vl=new je,Gr=new F,Mn=new Er,Ia=new Er,Be=new F;class ve extends ya{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:bp++}),this.uuid=wi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(nf(t)?cf:lf)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const a=new Wt().getNormalMatrix(t);i.applyNormalMatrix(a),i.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(t),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Pn.makeRotationFromQuaternion(t),this.applyMatrix4(Pn),this}rotateX(t){return Pn.makeRotationX(t),this.applyMatrix4(Pn),this}rotateY(t){return Pn.makeRotationY(t),this.applyMatrix4(Pn),this}rotateZ(t){return Pn.makeRotationZ(t),this.applyMatrix4(Pn),this}translate(t,e,i){return Pn.makeTranslation(t,e,i),this.applyMatrix4(Pn),this}scale(t,e,i){return Pn.makeScale(t,e,i),this.applyMatrix4(Pn),this}lookAt(t){return vl.lookAt(t),vl.updateMatrix(),this.applyMatrix4(vl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Gr).negate(),this.translate(Gr.x,Gr.y,Gr.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let r=0,a=t.length;r<a;r++){const s=t[r];i.push(s.x,s.y,s.z||0)}this.setAttribute("position",new Nt(i,3))}else{for(let i=0,r=e.count;i<r;i++){const a=t[i];e.setXYZ(i,a.x,a.y,a.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Er);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,r=e.length;i<r;i++){const a=e[i];Mn.setFromBufferAttribute(a),this.morphTargetsRelative?(Be.addVectors(this.boundingBox.min,Mn.min),this.boundingBox.expandByPoint(Be),Be.addVectors(this.boundingBox.max,Mn.max),this.boundingBox.expandByPoint(Be)):(this.boundingBox.expandByPoint(Mn.min),this.boundingBox.expandByPoint(Mn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Tr);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(t){const i=this.boundingSphere.center;if(Mn.setFromBufferAttribute(t),e)for(let a=0,s=e.length;a<s;a++){const o=e[a];Ia.setFromBufferAttribute(o),this.morphTargetsRelative?(Be.addVectors(Mn.min,Ia.min),Mn.expandByPoint(Be),Be.addVectors(Mn.max,Ia.max),Mn.expandByPoint(Be)):(Mn.expandByPoint(Ia.min),Mn.expandByPoint(Ia.max))}Mn.getCenter(i);let r=0;for(let a=0,s=t.count;a<s;a++)Be.fromBufferAttribute(t,a),r=Math.max(r,i.distanceToSquared(Be));if(e)for(let a=0,s=e.length;a<s;a++){const o=e[a],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Be.fromBufferAttribute(o,c),l&&(Gr.fromBufferAttribute(t,c),Be.add(Gr)),r=Math.max(r,i.distanceToSquared(Be))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,r=e.normal,a=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new gn(new Float32Array(4*i.count),4));const s=this.getAttribute("tangent"),o=[],l=[];for(let R=0;R<i.count;R++)o[R]=new F,l[R]=new F;const c=new F,h=new F,u=new F,d=new ct,f=new ct,m=new ct,_=new F,g=new F;function p(R,M,y){c.fromBufferAttribute(i,R),h.fromBufferAttribute(i,M),u.fromBufferAttribute(i,y),d.fromBufferAttribute(a,R),f.fromBufferAttribute(a,M),m.fromBufferAttribute(a,y),h.sub(c),u.sub(c),f.sub(d),m.sub(d);const D=1/(f.x*m.y-m.x*f.y);isFinite(D)&&(_.copy(h).multiplyScalar(m.y).addScaledVector(u,-f.y).multiplyScalar(D),g.copy(u).multiplyScalar(f.x).addScaledVector(h,-m.x).multiplyScalar(D),o[R].add(_),o[M].add(_),o[y].add(_),l[R].add(g),l[M].add(g),l[y].add(g))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let R=0,M=b.length;R<M;++R){const y=b[R],D=y.start,z=y.count;for(let O=D,H=D+z;O<H;O+=3)p(t.getX(O+0),t.getX(O+1),t.getX(O+2))}const x=new F,v=new F,E=new F,T=new F;function C(R){E.fromBufferAttribute(r,R),T.copy(E);const M=o[R];x.copy(M),x.sub(E.multiplyScalar(E.dot(M))).normalize(),v.crossVectors(T,M);const D=v.dot(l[R])<0?-1:1;s.setXYZW(R,x.x,x.y,x.z,D)}for(let R=0,M=b.length;R<M;++R){const y=b[R],D=y.start,z=y.count;for(let O=D,H=D+z;O<H;O+=3)C(t.getX(O+0)),C(t.getX(O+1)),C(t.getX(O+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new gn(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);const r=new F,a=new F,s=new F,o=new F,l=new F,c=new F,h=new F,u=new F;if(t)for(let d=0,f=t.count;d<f;d+=3){const m=t.getX(d+0),_=t.getX(d+1),g=t.getX(d+2);r.fromBufferAttribute(e,m),a.fromBufferAttribute(e,_),s.fromBufferAttribute(e,g),h.subVectors(s,a),u.subVectors(r,a),h.cross(u),o.fromBufferAttribute(i,m),l.fromBufferAttribute(i,_),c.fromBufferAttribute(i,g),o.add(h),l.add(h),c.add(h),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(_,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)r.fromBufferAttribute(e,d+0),a.fromBufferAttribute(e,d+1),s.fromBufferAttribute(e,d+2),h.subVectors(s,a),u.subVectors(r,a),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Be.fromBufferAttribute(t,e),Be.normalize(),t.setXYZ(e,Be.x,Be.y,Be.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h);let f=0,m=0;for(let _=0,g=l.length;_<g;_++){o.isInterleavedBufferAttribute?f=l[_]*o.data.stride+o.offset:f=l[_]*h;for(let p=0;p<h;p++)d[m++]=c[f++]}return new gn(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new ve,i=this.index.array,r=this.attributes;for(const o in r){const l=r[o],c=t(l,i);e.setAttribute(o,c)}const a=this.morphAttributes;for(const o in a){const l=[],c=a[o];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=t(d,i);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const s=this.groups;for(let o=0,l=s.length;o<l;o++){const c=s[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const l in i){const c=i[l];t.data.attributes[l]=c.toJSON(t.data)}const r={};let a=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(r[l]=h,a=!0)}a&&(t.data.morphAttributes=r,t.data.morphTargetsRelative=this.morphTargetsRelative);const s=this.groups;s.length>0&&(t.data.groups=JSON.parse(JSON.stringify(s)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone(e));const r=t.attributes;for(const c in r){const h=r[c];this.setAttribute(c,h.clone(e))}const a=t.morphAttributes;for(const c in a){const h=[],u=a[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const s=t.groups;for(let c=0,h=s.length;c<h;c++){const u=s[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Uh=new re,tr=new Tc,Bs=new Tr,Ih=new F,Gs=new F,Hs=new F,Vs=new F,xl=new F,Ws=new F,Nh=new F,Xs=new F;class Pe extends je{constructor(t=new ve,e=new Rc){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,s=r.length;a<s;a++){const o=r[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=a}}}}getVertexPosition(t,e){const i=this.geometry,r=i.attributes.position,a=i.morphAttributes.position,s=i.morphTargetsRelative;e.fromBufferAttribute(r,t);const o=this.morphTargetInfluences;if(a&&o){Ws.set(0,0,0);for(let l=0,c=a.length;l<c;l++){const h=o[l],u=a[l];h!==0&&(xl.fromBufferAttribute(u,t),s?Ws.addScaledVector(xl,h):Ws.addScaledVector(xl.sub(e),h))}e.add(Ws)}return e}raycast(t,e){const i=this.geometry,r=this.material,a=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Bs.copy(i.boundingSphere),Bs.applyMatrix4(a),tr.copy(t.ray).recast(t.near),!(Bs.containsPoint(tr.origin)===!1&&(tr.intersectSphere(Bs,Ih)===null||tr.origin.distanceToSquared(Ih)>(t.far-t.near)**2))&&(Uh.copy(a).invert(),tr.copy(t.ray).applyMatrix4(Uh),!(i.boundingBox!==null&&tr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,tr)))}_computeIntersections(t,e,i){let r;const a=this.geometry,s=this.material,o=a.index,l=a.attributes.position,c=a.attributes.uv,h=a.attributes.uv1,u=a.attributes.normal,d=a.groups,f=a.drawRange;if(o!==null)if(Array.isArray(s))for(let m=0,_=d.length;m<_;m++){const g=d[m],p=s[g.materialIndex],b=Math.max(g.start,f.start),x=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let v=b,E=x;v<E;v+=3){const T=o.getX(v),C=o.getX(v+1),R=o.getX(v+2);r=qs(this,p,t,i,c,h,u,T,C,R),r&&(r.faceIndex=Math.floor(v/3),r.face.materialIndex=g.materialIndex,e.push(r))}}else{const m=Math.max(0,f.start),_=Math.min(o.count,f.start+f.count);for(let g=m,p=_;g<p;g+=3){const b=o.getX(g),x=o.getX(g+1),v=o.getX(g+2);r=qs(this,s,t,i,c,h,u,b,x,v),r&&(r.faceIndex=Math.floor(g/3),e.push(r))}}else if(l!==void 0)if(Array.isArray(s))for(let m=0,_=d.length;m<_;m++){const g=d[m],p=s[g.materialIndex],b=Math.max(g.start,f.start),x=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let v=b,E=x;v<E;v+=3){const T=v,C=v+1,R=v+2;r=qs(this,p,t,i,c,h,u,T,C,R),r&&(r.faceIndex=Math.floor(v/3),r.face.materialIndex=g.materialIndex,e.push(r))}}else{const m=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let g=m,p=_;g<p;g+=3){const b=g,x=g+1,v=g+2;r=qs(this,s,t,i,c,h,u,b,x,v),r&&(r.faceIndex=Math.floor(g/3),e.push(r))}}}}function _p(n,t,e,i,r,a,s,o){let l;if(t.side===1?l=i.intersectTriangle(s,a,r,!0,o):l=i.intersectTriangle(r,a,s,t.side===0,o),l===null)return null;Xs.copy(o),Xs.applyMatrix4(n.matrixWorld);const c=e.ray.origin.distanceTo(Xs);return c<e.near||c>e.far?null:{distance:c,point:Xs.clone(),object:n}}function qs(n,t,e,i,r,a,s,o,l,c){n.getVertexPosition(o,Gs),n.getVertexPosition(l,Hs),n.getVertexPosition(c,Vs);const h=_p(n,t,e,i,Gs,Hs,Vs,Nh);if(h){const u=new F;qn.getBarycoord(Nh,Gs,Hs,Vs,u),r&&(h.uv=qn.getInterpolatedAttribute(r,o,l,c,u,new ct)),a&&(h.uv1=qn.getInterpolatedAttribute(a,o,l,c,u,new ct)),s&&(h.normal=qn.getInterpolatedAttribute(s,o,l,c,u,new F),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new F,materialIndex:0};qn.getNormal(Gs,Hs,Vs,d.normal),h.face=d,h.barycoord=u}return h}class Yi extends ve{constructor(t=1,e=1,i=1,r=1,a=1,s=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:r,heightSegments:a,depthSegments:s};const o=this;r=Math.floor(r),a=Math.floor(a),s=Math.floor(s);const l=[],c=[],h=[],u=[];let d=0,f=0;m("z","y","x",-1,-1,i,e,t,s,a,0),m("z","y","x",1,-1,i,e,-t,s,a,1),m("x","z","y",1,1,t,i,e,r,s,2),m("x","z","y",1,-1,t,i,-e,r,s,3),m("x","y","z",1,-1,t,e,i,r,a,4),m("x","y","z",-1,-1,t,e,-i,r,a,5),this.setIndex(l),this.setAttribute("position",new Nt(c,3)),this.setAttribute("normal",new Nt(h,3)),this.setAttribute("uv",new Nt(u,2));function m(_,g,p,b,x,v,E,T,C,R,M){const y=v/C,D=E/R,z=v/2,O=E/2,H=T/2,J=C+1,W=R+1;let it=0,X=0;const ht=new F;for(let bt=0;bt<W;bt++){const St=bt*D-O;for(let Gt=0;Gt<J;Gt++){const ae=Gt*y-z;ht[_]=ae*b,ht[g]=St*x,ht[p]=H,c.push(ht.x,ht.y,ht.z),ht[_]=0,ht[g]=0,ht[p]=T>0?1:-1,h.push(ht.x,ht.y,ht.z),u.push(Gt/C),u.push(1-bt/R),it+=1}}for(let bt=0;bt<R;bt++)for(let St=0;St<C;St++){const Gt=d+St+J*bt,ae=d+St+J*(bt+1),$=d+(St+1)+J*(bt+1),at=d+(St+1)+J*bt;l.push(Gt,ae,at),l.push(ae,$,at),X+=6}o.addGroup(f,X,M),f+=X,d+=it}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Yi(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function fa(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const r=n[e][i];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=r.clone():Array.isArray(r)?t[e][i]=r.slice():t[e][i]=r}}return t}function fn(n){const t={};for(let e=0;e<n.length;e++){const i=fa(n[e]);for(const r in i)t[r]=i[r]}return t}function vp(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function hf(n){const t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:te.workingColorSpace}const uf={clone:fa,merge:fn};var xp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,yp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class On extends Ma{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=xp,this.fragmentShader=yp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=fa(t.uniforms),this.uniformsGroups=vp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const r in this.uniforms){const s=this.uniforms[r].value;s&&s.isTexture?e.uniforms[r]={type:"t",value:s.toJSON(t).uuid}:s&&s.isColor?e.uniforms[r]={type:"c",value:s.getHex()}:s&&s.isVector2?e.uniforms[r]={type:"v2",value:s.toArray()}:s&&s.isVector3?e.uniforms[r]={type:"v3",value:s.toArray()}:s&&s.isVector4?e.uniforms[r]={type:"v4",value:s.toArray()}:s&&s.isMatrix3?e.uniforms[r]={type:"m3",value:s.toArray()}:s&&s.isMatrix4?e.uniforms[r]={type:"m4",value:s.toArray()}:e.uniforms[r]={value:s}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}}class ff extends je{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new re,this.projectionMatrix=new re,this.projectionMatrixInverse=new re,this.coordinateSystem=2e3}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const zi=new F,kh=new ct,Oh=new ct;class Un extends ff{constructor(t=50,e=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Jl*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(tl*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Jl*2*Math.atan(Math.tan(tl*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){zi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(zi.x,zi.y).multiplyScalar(-t/zi.z),zi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(zi.x,zi.y).multiplyScalar(-t/zi.z)}getViewSize(t,e){return this.getViewBounds(t,kh,Oh),e.subVectors(Oh,kh)}setViewOffset(t,e,i,r,a,s){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=r,this.view.width=a,this.view.height=s,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(tl*.5*this.fov)/this.zoom,i=2*e,r=this.aspect*i,a=-.5*r;const s=this.view;if(this.view!==null&&this.view.enabled){const l=s.fullWidth,c=s.fullHeight;a+=s.offsetX*r/l,e-=s.offsetY*i/c,r*=s.width/l,i*=s.height/c}const o=this.filmOffset;o!==0&&(a+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(a,a+r,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Hr=-90,Vr=1;class Mp extends je{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new Un(Hr,Vr,t,e);r.layers=this.layers,this.add(r);const a=new Un(Hr,Vr,t,e);a.layers=this.layers,this.add(a);const s=new Un(Hr,Vr,t,e);s.layers=this.layers,this.add(s);const o=new Un(Hr,Vr,t,e);o.layers=this.layers,this.add(o);const l=new Un(Hr,Vr,t,e);l.layers=this.layers,this.add(l);const c=new Un(Hr,Vr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,r,a,s,o,l]=e;for(const c of e)this.remove(c);if(t===2e3)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),a.up.set(0,0,-1),a.lookAt(0,1,0),s.up.set(0,0,1),s.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===2001)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),a.up.set(0,0,1),a.lookAt(0,1,0),s.up.set(0,0,-1),s.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[a,s,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;const _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,r),t.render(e,a),t.setRenderTarget(i,1,r),t.render(e,s),t.setRenderTarget(i,2,r),t.render(e,o),t.setRenderTarget(i,3,r),t.render(e,l),t.setRenderTarget(i,4,r),t.render(e,c),i.texture.generateMipmaps=_,t.setRenderTarget(i,5,r),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=m,i.texture.needsPMREMUpdate=!0}}class df extends cn{constructor(t,e,i,r,a,s,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:301,super(t,e,i,r,a,s,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Sp extends xr{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},r=[i,i,i,i,i,i];this.texture=new df(r,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:1006}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new Yi(5,5,5),a=new On({name:"CubemapFromEquirect",uniforms:fa(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:1,blending:0});a.uniforms.tEquirect.value=e;const s=new Pe(r,a),o=e.minFilter;return e.minFilter===1008&&(e.minFilter=1006),new Mp(1,10,this).update(t,s),e.minFilter=o,s.geometry.dispose(),s.material.dispose(),this}clear(t,e,i,r){const a=t.getRenderTarget();for(let s=0;s<6;s++)t.setRenderTarget(this,s),t.clear(e,i,r);t.setRenderTarget(a)}}const yl=new F,wp=new F,Ep=new Wt;class rr{constructor(t=new F(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,r){return this.normal.set(t,e,i),this.constant=r,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const r=yl.subVectors(i,e).cross(wp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(r,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const i=t.delta(yl),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const a=-(t.start.dot(this.normal)+this.constant)/r;return a<0||a>1?null:e.copy(t.start).addScaledVector(i,a)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||Ep.getNormalMatrix(t),r=this.coplanarPoint(yl).applyMatrix4(t),a=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(a),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const er=new Tr,js=new F;class Cc{constructor(t=new rr,e=new rr,i=new rr,r=new rr,a=new rr,s=new rr){this.planes=[t,e,i,r,a,s]}set(t,e,i,r,a,s){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(r),o[4].copy(a),o[5].copy(s),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=2e3){const i=this.planes,r=t.elements,a=r[0],s=r[1],o=r[2],l=r[3],c=r[4],h=r[5],u=r[6],d=r[7],f=r[8],m=r[9],_=r[10],g=r[11],p=r[12],b=r[13],x=r[14],v=r[15];if(i[0].setComponents(l-a,d-c,g-f,v-p).normalize(),i[1].setComponents(l+a,d+c,g+f,v+p).normalize(),i[2].setComponents(l+s,d+h,g+m,v+b).normalize(),i[3].setComponents(l-s,d-h,g-m,v-b).normalize(),i[4].setComponents(l-o,d-u,g-_,v-x).normalize(),e===2e3)i[5].setComponents(l+o,d+u,g+_,v+x).normalize();else if(e===2001)i[5].setComponents(o,u,_,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),er.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),er.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(er)}intersectsSprite(t){return er.center.set(0,0,0),er.radius=.7071067811865476,er.applyMatrix4(t.matrixWorld),this.intersectsSphere(er)}intersectsSphere(t){const e=this.planes,i=t.center,r=-t.radius;for(let a=0;a<6;a++)if(e[a].distanceToPoint(i)<r)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const r=e[i];if(js.x=r.normal.x>0?t.max.x:t.min.x,js.y=r.normal.y>0?t.max.y:t.min.y,js.z=r.normal.z>0?t.max.z:t.min.z,r.distanceToPoint(js)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function pf(){let n=null,t=!1,e=null,i=null;function r(a,s){e(a,s),i=n.requestAnimationFrame(r)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(r),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(a){e=a},setContext:function(a){n=a}}}function Tp(n){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,u=c.byteLength,d=n.createBuffer();n.bindBuffer(l,d),n.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=n.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=n.SHORT;else if(c instanceof Uint32Array)f=n.UNSIGNED_INT;else if(c instanceof Int32Array)f=n.INT;else if(c instanceof Int8Array)f=n.BYTE;else if(c instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,l,c){const h=l.array,u=l.updateRanges;if(n.bindBuffer(c,o),u.length===0)n.bufferSubData(c,0,h);else{u.sort((f,m)=>f.start-m.start);let d=0;for(let f=1;f<u.length;f++){const m=u[d],_=u[f];_.start<=m.start+m.count+1?m.count=Math.max(m.count,_.start+_.count-m.start):(++d,u[d]=_)}u.length=d+1;for(let f=0,m=u.length;f<m;f++){const _=u[f];n.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function a(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(n.deleteBuffer(l.buffer),t.delete(o))}function s(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:r,remove:a,update:s}}class Sa extends ve{constructor(t=1,e=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:r};const a=t/2,s=e/2,o=Math.floor(i),l=Math.floor(r),c=o+1,h=l+1,u=t/o,d=e/l,f=[],m=[],_=[],g=[];for(let p=0;p<h;p++){const b=p*d-s;for(let x=0;x<c;x++){const v=x*u-a;m.push(v,-b,0),_.push(0,0,1),g.push(x/o),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let b=0;b<o;b++){const x=b+c*p,v=b+c*(p+1),E=b+1+c*(p+1),T=b+1+c*p;f.push(x,v,T),f.push(v,E,T)}this.setIndex(f),this.setAttribute("position",new Nt(m,3)),this.setAttribute("normal",new Nt(_,3)),this.setAttribute("uv",new Nt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Sa(t.width,t.height,t.widthSegments,t.heightSegments)}}var Ap=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Rp=`#ifdef USE_ALPHAHASH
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
#endif`,Cp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Pp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Dp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Lp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Fp=`#ifdef USE_AOMAP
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
#endif`,Up=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ip=`#ifdef USE_BATCHING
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
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Np=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,kp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Op=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,zp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Bp=`#ifdef USE_IRIDESCENCE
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
#endif`,Gp=`#ifdef USE_BUMPMAP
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
#endif`,Hp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Vp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Wp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Xp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,qp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,jp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Yp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,$p=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Kp=`#define PI 3.141592653589793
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
} // validated`,Jp=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Zp=`vec3 transformedNormal = objectNormal;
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
#endif`,Qp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,tm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,em=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,nm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,im="gl_FragColor = linearToOutputTexel( gl_FragColor );",rm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,am=`#ifdef USE_ENVMAP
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
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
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
#endif`,sm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,om=`#ifdef USE_ENVMAP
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
#endif`,lm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,cm=`#ifdef USE_ENVMAP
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
#endif`,hm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,um=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,dm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,pm=`#ifdef USE_GRADIENTMAP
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
}`,mm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,gm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,bm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,_m=`uniform bool receiveShadow;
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
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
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
#endif`,vm=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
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
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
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
#endif`,xm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ym=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Mm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Sm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,wm=`PhysicalMaterial material;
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
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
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
#endif`,Em=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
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
}`,Tm=`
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
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Am=`#if defined( RE_IndirectDiffuse )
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
#endif`,Rm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Cm=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Pm=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Dm=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Lm=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Fm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Um=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Im=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Nm=`#if defined( USE_POINTS_UV )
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
#endif`,km=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Om=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,zm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Bm=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Gm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hm=`#ifdef USE_MORPHTARGETS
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
#endif`,Vm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Wm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Xm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,qm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,jm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ym=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,$m=`#ifdef USE_NORMALMAP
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
#endif`,Km=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Jm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Zm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Qm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,t0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,e0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,n0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,i0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,r0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,a0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,s0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,o0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,l0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
			float shadowIntensity;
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
			float shadowIntensity;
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
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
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
		return mix( 1.0, shadow, shadowIntensity );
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
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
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
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,c0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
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
#endif`,h0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,u0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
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
	#if NUM_POINT_LIGHT_SHADOWS > 0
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
}`,f0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,d0=`#ifdef USE_SKINNING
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
#endif`,p0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,m0=`#ifdef USE_SKINNING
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
#endif`,g0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,b0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,_0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,v0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,x0=`#ifdef USE_TRANSMISSION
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
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,y0=`#ifdef USE_TRANSMISSION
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
#endif`,M0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,S0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,w0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,E0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const T0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,A0=`uniform sampler2D t2D;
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
}`,R0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,C0=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,P0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,D0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,L0=`#include <common>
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
}`,F0=`#if DEPTH_PACKING == 3200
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
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,U0=`#define DISTANCE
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
}`,I0=`#define DISTANCE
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
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,N0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,k0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,O0=`uniform float scale;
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
}`,z0=`uniform vec3 diffuse;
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
}`,B0=`#include <common>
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
}`,G0=`uniform vec3 diffuse;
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
}`,H0=`#define LAMBERT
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
}`,V0=`#define LAMBERT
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
}`,W0=`#define MATCAP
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
}`,X0=`#define MATCAP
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
}`,q0=`#define NORMAL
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
}`,j0=`#define NORMAL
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
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Y0=`#define PHONG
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
}`,$0=`#define PHONG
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
}`,K0=`#define STANDARD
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
}`,J0=`#define STANDARD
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
}`,Z0=`#define TOON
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
}`,Q0=`#define TOON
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
}`,tg=`uniform float size;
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
}`,eg=`uniform vec3 diffuse;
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
}`,ng=`#include <common>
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
}`,ig=`uniform vec3 color;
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
}`,rg=`uniform float rotation;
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
}`,ag=`uniform vec3 diffuse;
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
}`,jt={alphahash_fragment:Ap,alphahash_pars_fragment:Rp,alphamap_fragment:Cp,alphamap_pars_fragment:Pp,alphatest_fragment:Dp,alphatest_pars_fragment:Lp,aomap_fragment:Fp,aomap_pars_fragment:Up,batching_pars_vertex:Ip,batching_vertex:Np,begin_vertex:kp,beginnormal_vertex:Op,bsdfs:zp,iridescence_fragment:Bp,bumpmap_pars_fragment:Gp,clipping_planes_fragment:Hp,clipping_planes_pars_fragment:Vp,clipping_planes_pars_vertex:Wp,clipping_planes_vertex:Xp,color_fragment:qp,color_pars_fragment:jp,color_pars_vertex:Yp,color_vertex:$p,common:Kp,cube_uv_reflection_fragment:Jp,defaultnormal_vertex:Zp,displacementmap_pars_vertex:Qp,displacementmap_vertex:tm,emissivemap_fragment:em,emissivemap_pars_fragment:nm,colorspace_fragment:im,colorspace_pars_fragment:rm,envmap_fragment:am,envmap_common_pars_fragment:sm,envmap_pars_fragment:om,envmap_pars_vertex:lm,envmap_physical_pars_fragment:vm,envmap_vertex:cm,fog_vertex:hm,fog_pars_vertex:um,fog_fragment:fm,fog_pars_fragment:dm,gradientmap_pars_fragment:pm,lightmap_pars_fragment:mm,lights_lambert_fragment:gm,lights_lambert_pars_fragment:bm,lights_pars_begin:_m,lights_toon_fragment:xm,lights_toon_pars_fragment:ym,lights_phong_fragment:Mm,lights_phong_pars_fragment:Sm,lights_physical_fragment:wm,lights_physical_pars_fragment:Em,lights_fragment_begin:Tm,lights_fragment_maps:Am,lights_fragment_end:Rm,logdepthbuf_fragment:Cm,logdepthbuf_pars_fragment:Pm,logdepthbuf_pars_vertex:Dm,logdepthbuf_vertex:Lm,map_fragment:Fm,map_pars_fragment:Um,map_particle_fragment:Im,map_particle_pars_fragment:Nm,metalnessmap_fragment:km,metalnessmap_pars_fragment:Om,morphinstance_vertex:zm,morphcolor_vertex:Bm,morphnormal_vertex:Gm,morphtarget_pars_vertex:Hm,morphtarget_vertex:Vm,normal_fragment_begin:Wm,normal_fragment_maps:Xm,normal_pars_fragment:qm,normal_pars_vertex:jm,normal_vertex:Ym,normalmap_pars_fragment:$m,clearcoat_normal_fragment_begin:Km,clearcoat_normal_fragment_maps:Jm,clearcoat_pars_fragment:Zm,iridescence_pars_fragment:Qm,opaque_fragment:t0,packing:e0,premultiplied_alpha_fragment:n0,project_vertex:i0,dithering_fragment:r0,dithering_pars_fragment:a0,roughnessmap_fragment:s0,roughnessmap_pars_fragment:o0,shadowmap_pars_fragment:l0,shadowmap_pars_vertex:c0,shadowmap_vertex:h0,shadowmask_pars_fragment:u0,skinbase_vertex:f0,skinning_pars_vertex:d0,skinning_vertex:p0,skinnormal_vertex:m0,specularmap_fragment:g0,specularmap_pars_fragment:b0,tonemapping_fragment:_0,tonemapping_pars_fragment:v0,transmission_fragment:x0,transmission_pars_fragment:y0,uv_pars_fragment:M0,uv_pars_vertex:S0,uv_vertex:w0,worldpos_vertex:E0,background_vert:T0,background_frag:A0,backgroundCube_vert:R0,backgroundCube_frag:C0,cube_vert:P0,cube_frag:D0,depth_vert:L0,depth_frag:F0,distanceRGBA_vert:U0,distanceRGBA_frag:I0,equirect_vert:N0,equirect_frag:k0,linedashed_vert:O0,linedashed_frag:z0,meshbasic_vert:B0,meshbasic_frag:G0,meshlambert_vert:H0,meshlambert_frag:V0,meshmatcap_vert:W0,meshmatcap_frag:X0,meshnormal_vert:q0,meshnormal_frag:j0,meshphong_vert:Y0,meshphong_frag:$0,meshphysical_vert:K0,meshphysical_frag:J0,meshtoon_vert:Z0,meshtoon_frag:Q0,points_vert:tg,points_frag:eg,shadow_vert:ng,shadow_frag:ig,sprite_vert:rg,sprite_frag:ag},ut={common:{diffuse:{value:new Xt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Wt}},envmap:{envMap:{value:null},envMapRotation:{value:new Wt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Wt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Wt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Wt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Wt},normalScale:{value:new ct(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Wt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Wt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Wt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Wt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Xt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Xt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0},uvTransform:{value:new Wt}},sprite:{diffuse:{value:new Xt(16777215)},opacity:{value:1},center:{value:new ct(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}}},ti={basic:{uniforms:fn([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.fog]),vertexShader:jt.meshbasic_vert,fragmentShader:jt.meshbasic_frag},lambert:{uniforms:fn([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,ut.lights,{emissive:{value:new Xt(0)}}]),vertexShader:jt.meshlambert_vert,fragmentShader:jt.meshlambert_frag},phong:{uniforms:fn([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,ut.lights,{emissive:{value:new Xt(0)},specular:{value:new Xt(1118481)},shininess:{value:30}}]),vertexShader:jt.meshphong_vert,fragmentShader:jt.meshphong_frag},standard:{uniforms:fn([ut.common,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.roughnessmap,ut.metalnessmap,ut.fog,ut.lights,{emissive:{value:new Xt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:jt.meshphysical_vert,fragmentShader:jt.meshphysical_frag},toon:{uniforms:fn([ut.common,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.gradientmap,ut.fog,ut.lights,{emissive:{value:new Xt(0)}}]),vertexShader:jt.meshtoon_vert,fragmentShader:jt.meshtoon_frag},matcap:{uniforms:fn([ut.common,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,{matcap:{value:null}}]),vertexShader:jt.meshmatcap_vert,fragmentShader:jt.meshmatcap_frag},points:{uniforms:fn([ut.points,ut.fog]),vertexShader:jt.points_vert,fragmentShader:jt.points_frag},dashed:{uniforms:fn([ut.common,ut.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:jt.linedashed_vert,fragmentShader:jt.linedashed_frag},depth:{uniforms:fn([ut.common,ut.displacementmap]),vertexShader:jt.depth_vert,fragmentShader:jt.depth_frag},normal:{uniforms:fn([ut.common,ut.bumpmap,ut.normalmap,ut.displacementmap,{opacity:{value:1}}]),vertexShader:jt.meshnormal_vert,fragmentShader:jt.meshnormal_frag},sprite:{uniforms:fn([ut.sprite,ut.fog]),vertexShader:jt.sprite_vert,fragmentShader:jt.sprite_frag},background:{uniforms:{uvTransform:{value:new Wt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:jt.background_vert,fragmentShader:jt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Wt}},vertexShader:jt.backgroundCube_vert,fragmentShader:jt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:jt.cube_vert,fragmentShader:jt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:jt.equirect_vert,fragmentShader:jt.equirect_frag},distanceRGBA:{uniforms:fn([ut.common,ut.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:jt.distanceRGBA_vert,fragmentShader:jt.distanceRGBA_frag},shadow:{uniforms:fn([ut.lights,ut.fog,{color:{value:new Xt(0)},opacity:{value:1}}]),vertexShader:jt.shadow_vert,fragmentShader:jt.shadow_frag}};ti.physical={uniforms:fn([ti.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Wt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Wt},clearcoatNormalScale:{value:new ct(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Wt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Wt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Wt},sheen:{value:0},sheenColor:{value:new Xt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Wt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Wt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Wt},transmissionSamplerSize:{value:new ct},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Wt},attenuationDistance:{value:0},attenuationColor:{value:new Xt(0)},specularColor:{value:new Xt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Wt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Wt},anisotropyVector:{value:new ct},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Wt}}]),vertexShader:jt.meshphysical_vert,fragmentShader:jt.meshphysical_frag};const Ys={r:0,b:0,g:0},nr=new $n,sg=new re;function og(n,t,e,i,r,a,s){const o=new Xt(0);let l=a===!0?0:1,c,h,u=null,d=0,f=null;function m(b){let x=b.isScene===!0?b.background:null;return x&&x.isTexture&&(x=(b.backgroundBlurriness>0?e:t).get(x)),x}function _(b){let x=!1;const v=m(b);v===null?p(o,l):v&&v.isColor&&(p(v,1),x=!0);const E=n.xr.getEnvironmentBlendMode();E==="additive"?i.buffers.color.setClear(0,0,0,1,s):E==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,s),(n.autoClear||x)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function g(b,x){const v=m(x);v&&(v.isCubeTexture||v.mapping===306)?(h===void 0&&(h=new Pe(new Yi(1,1,1),new On({name:"BackgroundCubeMaterial",uniforms:fa(ti.backgroundCube.uniforms),vertexShader:ti.backgroundCube.vertexShader,fragmentShader:ti.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(E,T,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(h)),nr.copy(x.backgroundRotation),nr.x*=-1,nr.y*=-1,nr.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(nr.y*=-1,nr.z*=-1),h.material.uniforms.envMap.value=v,h.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(sg.makeRotationFromEuler(nr)),h.material.toneMapped=te.getTransfer(v.colorSpace)!==he,(u!==v||d!==v.version||f!==n.toneMapping)&&(h.material.needsUpdate=!0,u=v,d=v.version,f=n.toneMapping),h.layers.enableAll(),b.unshift(h,h.geometry,h.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new Pe(new Sa(2,2),new On({name:"BackgroundMaterial",uniforms:fa(ti.background.uniforms),vertexShader:ti.background.vertexShader,fragmentShader:ti.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.toneMapped=te.getTransfer(v.colorSpace)!==he,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||d!==v.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,u=v,d=v.version,f=n.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null))}function p(b,x){b.getRGB(Ys,hf(n)),i.buffers.color.setClear(Ys.r,Ys.g,Ys.b,x,s)}return{getClearColor:function(){return o},setClearColor:function(b,x=1){o.set(b),l=x,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(b){l=b,p(o,l)},render:_,addToRenderList:g}}function lg(n,t){const e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=d(null);let a=r,s=!1;function o(y,D,z,O,H){let J=!1;const W=u(O,z,D);a!==W&&(a=W,c(a.object)),J=f(y,O,z,H),J&&m(y,O,z,H),H!==null&&t.update(H,n.ELEMENT_ARRAY_BUFFER),(J||s)&&(s=!1,v(y,D,z,O),H!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(H).buffer))}function l(){return n.createVertexArray()}function c(y){return n.bindVertexArray(y)}function h(y){return n.deleteVertexArray(y)}function u(y,D,z){const O=z.wireframe===!0;let H=i[y.id];H===void 0&&(H={},i[y.id]=H);let J=H[D.id];J===void 0&&(J={},H[D.id]=J);let W=J[O];return W===void 0&&(W=d(l()),J[O]=W),W}function d(y){const D=[],z=[],O=[];for(let H=0;H<e;H++)D[H]=0,z[H]=0,O[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:z,attributeDivisors:O,object:y,attributes:{},index:null}}function f(y,D,z,O){const H=a.attributes,J=D.attributes;let W=0;const it=z.getAttributes();for(const X in it)if(it[X].location>=0){const bt=H[X];let St=J[X];if(St===void 0&&(X==="instanceMatrix"&&y.instanceMatrix&&(St=y.instanceMatrix),X==="instanceColor"&&y.instanceColor&&(St=y.instanceColor)),bt===void 0||bt.attribute!==St||St&&bt.data!==St.data)return!0;W++}return a.attributesNum!==W||a.index!==O}function m(y,D,z,O){const H={},J=D.attributes;let W=0;const it=z.getAttributes();for(const X in it)if(it[X].location>=0){let bt=J[X];bt===void 0&&(X==="instanceMatrix"&&y.instanceMatrix&&(bt=y.instanceMatrix),X==="instanceColor"&&y.instanceColor&&(bt=y.instanceColor));const St={};St.attribute=bt,bt&&bt.data&&(St.data=bt.data),H[X]=St,W++}a.attributes=H,a.attributesNum=W,a.index=O}function _(){const y=a.newAttributes;for(let D=0,z=y.length;D<z;D++)y[D]=0}function g(y){p(y,0)}function p(y,D){const z=a.newAttributes,O=a.enabledAttributes,H=a.attributeDivisors;z[y]=1,O[y]===0&&(n.enableVertexAttribArray(y),O[y]=1),H[y]!==D&&(n.vertexAttribDivisor(y,D),H[y]=D)}function b(){const y=a.newAttributes,D=a.enabledAttributes;for(let z=0,O=D.length;z<O;z++)D[z]!==y[z]&&(n.disableVertexAttribArray(z),D[z]=0)}function x(y,D,z,O,H,J,W){W===!0?n.vertexAttribIPointer(y,D,z,H,J):n.vertexAttribPointer(y,D,z,O,H,J)}function v(y,D,z,O){_();const H=O.attributes,J=z.getAttributes(),W=D.defaultAttributeValues;for(const it in J){const X=J[it];if(X.location>=0){let ht=H[it];if(ht===void 0&&(it==="instanceMatrix"&&y.instanceMatrix&&(ht=y.instanceMatrix),it==="instanceColor"&&y.instanceColor&&(ht=y.instanceColor)),ht!==void 0){const bt=ht.normalized,St=ht.itemSize,Gt=t.get(ht);if(Gt===void 0)continue;const ae=Gt.buffer,$=Gt.type,at=Gt.bytesPerElement,wt=$===n.INT||$===n.UNSIGNED_INT||ht.gpuType===1013;if(ht.isInterleavedBufferAttribute){const ot=ht.data,Dt=ot.stride,zt=ht.offset;if(ot.isInstancedInterleavedBuffer){for(let kt=0;kt<X.locationSize;kt++)p(X.location+kt,ot.meshPerAttribute);y.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let kt=0;kt<X.locationSize;kt++)g(X.location+kt);n.bindBuffer(n.ARRAY_BUFFER,ae);for(let kt=0;kt<X.locationSize;kt++)x(X.location+kt,St/X.locationSize,$,bt,Dt*at,(zt+St/X.locationSize*kt)*at,wt)}else{if(ht.isInstancedBufferAttribute){for(let ot=0;ot<X.locationSize;ot++)p(X.location+ot,ht.meshPerAttribute);y.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=ht.meshPerAttribute*ht.count)}else for(let ot=0;ot<X.locationSize;ot++)g(X.location+ot);n.bindBuffer(n.ARRAY_BUFFER,ae);for(let ot=0;ot<X.locationSize;ot++)x(X.location+ot,St/X.locationSize,$,bt,St*at,St/X.locationSize*ot*at,wt)}}else if(W!==void 0){const bt=W[it];if(bt!==void 0)switch(bt.length){case 2:n.vertexAttrib2fv(X.location,bt);break;case 3:n.vertexAttrib3fv(X.location,bt);break;case 4:n.vertexAttrib4fv(X.location,bt);break;default:n.vertexAttrib1fv(X.location,bt)}}}}b()}function E(){R();for(const y in i){const D=i[y];for(const z in D){const O=D[z];for(const H in O)h(O[H].object),delete O[H];delete D[z]}delete i[y]}}function T(y){if(i[y.id]===void 0)return;const D=i[y.id];for(const z in D){const O=D[z];for(const H in O)h(O[H].object),delete O[H];delete D[z]}delete i[y.id]}function C(y){for(const D in i){const z=i[D];if(z[y.id]===void 0)continue;const O=z[y.id];for(const H in O)h(O[H].object),delete O[H];delete z[y.id]}}function R(){M(),s=!0,a!==r&&(a=r,c(a.object))}function M(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:R,resetDefaultState:M,dispose:E,releaseStatesOfGeometry:T,releaseStatesOfProgram:C,initAttributes:_,enableAttribute:g,disableUnusedAttributes:b}}function cg(n,t,e){let i;function r(c){i=c}function a(c,h){n.drawArrays(i,c,h),e.update(h,i,1)}function s(c,h,u){u!==0&&(n.drawArraysInstanced(i,c,h,u),e.update(h,i,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,u);let f=0;for(let m=0;m<u;m++)f+=h[m];e.update(f,i,1)}function l(c,h,u,d){if(u===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let m=0;m<c.length;m++)s(c[m],h[m],d[m]);else{f.multiDrawArraysInstancedWEBGL(i,c,0,h,0,d,0,u);let m=0;for(let _=0;_<u;_++)m+=h[_]*d[_];e.update(m,i,1)}}this.setMode=r,this.render=a,this.renderInstances=s,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function hg(n,t,e,i){let r;function a(){if(r!==void 0)return r;if(t.has("EXT_texture_filter_anisotropic")===!0){const C=t.get("EXT_texture_filter_anisotropic");r=n.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function s(C){return!(C!==1023&&i.convert(C)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(C){const R=C===1016&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(C!==1009&&i.convert(C)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==1015&&!R)}function l(C){if(C==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),b=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),x=n.getParameter(n.MAX_VARYING_VECTORS),v=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),E=m>0,T=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:l,textureFormatReadable:s,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:b,maxVaryings:x,maxFragmentUniforms:v,vertexTextures:E,maxSamples:T}}function ug(n){const t=this;let e=null,i=0,r=!1,a=!1;const s=new rr,o=new Wt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||i!==0||r;return r=d,i=u.length,f},this.beginShadows=function(){a=!0,h(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){const m=u.clippingPlanes,_=u.clipIntersection,g=u.clipShadows,p=n.get(u);if(!r||m===null||m.length===0||a&&!g)a?h(null):c();else{const b=a?0:i,x=b*4;let v=p.clippingState||null;l.value=v,v=h(m,d,x,f);for(let E=0;E!==x;++E)v[E]=e[E];p.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,d,f,m){const _=u!==null?u.length:0;let g=null;if(_!==0){if(g=l.value,m!==!0||g===null){const p=f+_*4,b=d.matrixWorldInverse;o.getNormalMatrix(b),(g===null||g.length<p)&&(g=new Float32Array(p));for(let x=0,v=f;x!==_;++x,v+=4)s.copy(u[x]).applyMatrix4(b,o),s.normal.toArray(g,v),g[v+3]=s.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,g}}function fg(n){let t=new WeakMap;function e(s,o){return o===303?s.mapping=301:o===304&&(s.mapping=302),s}function i(s){if(s&&s.isTexture){const o=s.mapping;if(o===303||o===304)if(t.has(s)){const l=t.get(s).texture;return e(l,s.mapping)}else{const l=s.image;if(l&&l.height>0){const c=new Sp(l.height);return c.fromEquirectangularTexture(n,s),t.set(s,c),s.addEventListener("dispose",r),e(c.texture,s.mapping)}else return null}}return s}function r(s){const o=s.target;o.removeEventListener("dispose",r);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function a(){t=new WeakMap}return{get:i,dispose:a}}class mf extends ff{constructor(t=-1,e=1,i=1,r=-1,a=.1,s=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=r,this.near=a,this.far=s,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,r,a,s){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=r,this.view.width=a,this.view.height=s,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let a=i-t,s=i+t,o=r+e,l=r-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;a+=c*this.view.offsetX,s=a+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(a,s,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Kr=4,zh=[.125,.215,.35,.446,.526,.582],lr=20,Ml=new mf,Bh=new Xt;let Sl=null,wl=0,El=0,Tl=!1;const ar=(1+Math.sqrt(5))/2,Wr=1/ar,Gh=[new F(-ar,Wr,0),new F(ar,Wr,0),new F(-Wr,0,ar),new F(Wr,0,ar),new F(0,ar,-Wr),new F(0,ar,Wr),new F(-1,1,-1),new F(1,1,-1),new F(-1,1,1),new F(1,1,1)];class Hh{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,r=100){Sl=this._renderer.getRenderTarget(),wl=this._renderer.getActiveCubeFace(),El=this._renderer.getActiveMipmapLevel(),Tl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const a=this._allocateTargets();return a.depthBuffer=!0,this._sceneToCubeUV(t,i,r,a),e>0&&this._blur(a,0,0,e),this._applyPMREM(a),this._cleanup(a),a}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Xh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Wh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Sl,wl,El),this._renderer.xr.enabled=Tl,t.scissorTest=!1,$s(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===301||t.mapping===302?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Sl=this._renderer.getRenderTarget(),wl=this._renderer.getActiveCubeFace(),El=this._renderer.getActiveMipmapLevel(),Tl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:1006,minFilter:1006,generateMipmaps:!1,type:1016,format:1023,colorSpace:xa,depthBuffer:!1},r=Vh(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Vh(t,e,i);const{_lodMax:a}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=dg(a)),this._blurMaterial=pg(a,t,e)}return r}_compileMaterial(t){const e=new Pe(this._lodPlanes[0],t);this._renderer.compile(e,Ml)}_sceneToCubeUV(t,e,i,r){const o=new Un(90,1,e,i),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(Bh),h.toneMapping=0,h.autoClear=!1;const f=new Rc({name:"PMREM.Background",side:1,depthWrite:!1,depthTest:!1}),m=new Pe(new Yi,f);let _=!1;const g=t.background;g?g.isColor&&(f.color.copy(g),t.background=null,_=!0):(f.color.copy(Bh),_=!0);for(let p=0;p<6;p++){const b=p%3;b===0?(o.up.set(0,l[p],0),o.lookAt(c[p],0,0)):b===1?(o.up.set(0,0,l[p]),o.lookAt(0,c[p],0)):(o.up.set(0,l[p],0),o.lookAt(0,0,c[p]));const x=this._cubeSize;$s(r,b*x,p>2?x:0,x,x),h.setRenderTarget(r),_&&h.render(m,o),h.render(t,o)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=d,h.autoClear=u,t.background=g}_textureToCubeUV(t,e){const i=this._renderer,r=t.mapping===301||t.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Xh()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Wh());const a=r?this._cubemapMaterial:this._equirectMaterial,s=new Pe(this._lodPlanes[0],a),o=a.uniforms;o.envMap.value=t;const l=this._cubeSize;$s(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(s,Ml)}_applyPMREM(t){const e=this._renderer,i=e.autoClear;e.autoClear=!1;const r=this._lodPlanes.length;for(let a=1;a<r;a++){const s=Math.sqrt(this._sigmas[a]*this._sigmas[a]-this._sigmas[a-1]*this._sigmas[a-1]),o=Gh[(r-a-1)%Gh.length];this._blur(t,a-1,a,s,o)}e.autoClear=i}_blur(t,e,i,r,a){const s=this._pingPongRenderTarget;this._halfBlur(t,s,e,i,r,"latitudinal",a),this._halfBlur(s,t,i,i,r,"longitudinal",a)}_halfBlur(t,e,i,r,a,s,o){const l=this._renderer,c=this._blurMaterial;s!=="latitudinal"&&s!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new Pe(this._lodPlanes[r],c),d=c.uniforms,f=this._sizeLods[i]-1,m=isFinite(a)?Math.PI/(2*f):2*Math.PI/(2*lr-1),_=a/m,g=isFinite(a)?1+Math.floor(h*_):lr;g>lr&&console.warn(`sigmaRadians, ${a}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${lr}`);const p=[];let b=0;for(let C=0;C<lr;++C){const R=C/_,M=Math.exp(-R*R/2);p.push(M),C===0?b+=M:C<g&&(b+=2*M)}for(let C=0;C<p.length;C++)p[C]=p[C]/b;d.envMap.value=t.texture,d.samples.value=g,d.weights.value=p,d.latitudinal.value=s==="latitudinal",o&&(d.poleAxis.value=o);const{_lodMax:x}=this;d.dTheta.value=m,d.mipInt.value=x-i;const v=this._sizeLods[r],E=3*v*(r>x-Kr?r-x+Kr:0),T=4*(this._cubeSize-v);$s(e,E,T,3*v,2*v),l.setRenderTarget(e),l.render(u,Ml)}}function dg(n){const t=[],e=[],i=[];let r=n;const a=n-Kr+1+zh.length;for(let s=0;s<a;s++){const o=Math.pow(2,r);e.push(o);let l=1/o;s>n-Kr?l=zh[s-n+Kr-1]:s===0&&(l=0),i.push(l);const c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,m=6,_=3,g=2,p=1,b=new Float32Array(_*m*f),x=new Float32Array(g*m*f),v=new Float32Array(p*m*f);for(let T=0;T<f;T++){const C=T%3*2/3-1,R=T>2?0:-1,M=[C,R,0,C+2/3,R,0,C+2/3,R+1,0,C,R,0,C+2/3,R+1,0,C,R+1,0];b.set(M,_*m*T),x.set(d,g*m*T);const y=[T,T,T,T,T,T];v.set(y,p*m*T)}const E=new ve;E.setAttribute("position",new gn(b,_)),E.setAttribute("uv",new gn(x,g)),E.setAttribute("faceIndex",new gn(v,p)),t.push(E),r>Kr&&r--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function Vh(n,t,e){const i=new xr(n,t,e);return i.texture.mapping=306,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function $s(n,t,e,i,r){n.viewport.set(t,e,i,r),n.scissor.set(t,e,i,r)}function pg(n,t,e){const i=new Float32Array(lr),r=new F(0,1,0);return new On({name:"SphericalGaussianBlur",defines:{n:lr,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:Pc(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function Wh(){return new On({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Pc(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function Xh(){return new On({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Pc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Pc(){return`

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
	`}function mg(n){let t=new WeakMap,e=null;function i(o){if(o&&o.isTexture){const l=o.mapping,c=l===303||l===304,h=l===301||l===302;if(c||h){let u=t.get(o);const d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return e===null&&(e=new Hh(n)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{const f=o.image;return c&&f&&f.height>0||h&&f&&r(f)?(e===null&&(e=new Hh(n)),u=c?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",a),u.texture):null}}}return o}function r(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function a(o){const l=o.target;l.removeEventListener("dispose",a);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function s(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:s}}function gg(n){const t={};function e(i){if(t[i]!==void 0)return t[i];let r;switch(i){case"WEBGL_depth_texture":r=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=n.getExtension(i)}return t[i]=r,r}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const r=e(i);return r===null&&Ha("THREE.WebGLRenderer: "+i+" extension not supported."),r}}}function bg(n,t,e,i){const r={},a=new WeakMap;function s(u){const d=u.target;d.index!==null&&t.remove(d.index);for(const m in d.attributes)t.remove(d.attributes[m]);for(const m in d.morphAttributes){const _=d.morphAttributes[m];for(let g=0,p=_.length;g<p;g++)t.remove(_[g])}d.removeEventListener("dispose",s),delete r[d.id];const f=a.get(d);f&&(t.remove(f),a.delete(d)),i.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function o(u,d){return r[d.id]===!0||(d.addEventListener("dispose",s),r[d.id]=!0,e.memory.geometries++),d}function l(u){const d=u.attributes;for(const m in d)t.update(d[m],n.ARRAY_BUFFER);const f=u.morphAttributes;for(const m in f){const _=f[m];for(let g=0,p=_.length;g<p;g++)t.update(_[g],n.ARRAY_BUFFER)}}function c(u){const d=[],f=u.index,m=u.attributes.position;let _=0;if(f!==null){const b=f.array;_=f.version;for(let x=0,v=b.length;x<v;x+=3){const E=b[x+0],T=b[x+1],C=b[x+2];d.push(E,T,T,C,C,E)}}else if(m!==void 0){const b=m.array;_=m.version;for(let x=0,v=b.length/3-1;x<v;x+=3){const E=x+0,T=x+1,C=x+2;d.push(E,T,T,C,C,E)}}else return;const g=new(nf(d)?cf:lf)(d,1);g.version=_;const p=a.get(u);p&&t.remove(p),a.set(u,g)}function h(u){const d=a.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return a.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function _g(n,t,e){let i;function r(d){i=d}let a,s;function o(d){a=d.type,s=d.bytesPerElement}function l(d,f){n.drawElements(i,f,a,d*s),e.update(f,i,1)}function c(d,f,m){m!==0&&(n.drawElementsInstanced(i,f,a,d*s,m),e.update(f,i,m))}function h(d,f,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,a,d,0,m);let g=0;for(let p=0;p<m;p++)g+=f[p];e.update(g,i,1)}function u(d,f,m,_){if(m===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<d.length;p++)c(d[p]/s,f[p],_[p]);else{g.multiDrawElementsInstancedWEBGL(i,f,0,a,d,0,_,0,m);let p=0;for(let b=0;b<m;b++)p+=f[b]*_[b];e.update(p,i,1)}}this.setMode=r,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function vg(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(a,s,o){switch(e.calls++,s){case n.TRIANGLES:e.triangles+=o*(a/3);break;case n.LINES:e.lines+=o*(a/2);break;case n.LINE_STRIP:e.lines+=o*(a-1);break;case n.LINE_LOOP:e.lines+=o*a;break;case n.POINTS:e.points+=o*a;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",s);break}}function r(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:r,update:i}}function xg(n,t,e){const i=new WeakMap,r=new Me;function a(s,o,l){const c=s.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let d=i.get(o);if(d===void 0||d.count!==u){let M=function(){C.dispose(),i.delete(o),o.removeEventListener("dispose",M)};d!==void 0&&d.texture.dispose();const f=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],b=o.morphAttributes.color||[];let x=0;f===!0&&(x=1),m===!0&&(x=2),_===!0&&(x=3);let v=o.attributes.position.count*x,E=1;v>t.maxTextureSize&&(E=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);const T=new Float32Array(v*E*4*u),C=new af(T,v,E,u);C.type=1015,C.needsUpdate=!0;const R=x*4;for(let y=0;y<u;y++){const D=g[y],z=p[y],O=b[y],H=v*E*4*y;for(let J=0;J<D.count;J++){const W=J*R;f===!0&&(r.fromBufferAttribute(D,J),T[H+W+0]=r.x,T[H+W+1]=r.y,T[H+W+2]=r.z,T[H+W+3]=0),m===!0&&(r.fromBufferAttribute(z,J),T[H+W+4]=r.x,T[H+W+5]=r.y,T[H+W+6]=r.z,T[H+W+7]=0),_===!0&&(r.fromBufferAttribute(O,J),T[H+W+8]=r.x,T[H+W+9]=r.y,T[H+W+10]=r.z,T[H+W+11]=O.itemSize===4?r.w:1)}}d={count:u,texture:C,size:new ct(v,E)},i.set(o,d),o.addEventListener("dispose",M)}if(s.isInstancedMesh===!0&&s.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",s.morphTexture,e);else{let f=0;for(let _=0;_<c.length;_++)f+=c[_];const m=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(n,"morphTargetBaseInfluence",m),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:a}}function yg(n,t,e,i){let r=new WeakMap;function a(l){const c=i.render.frame,h=l.geometry,u=t.get(l,h);if(r.get(u)!==c&&(t.update(u),r.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),r.get(l)!==c&&(e.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,n.ARRAY_BUFFER),r.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;r.get(d)!==c&&(d.update(),r.set(d,c))}return u}function s(){r=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:a,dispose:s}}class gf extends cn{constructor(t,e,i,r,a,s,o,l,c,h=1026){if(h!==1026&&h!==1027)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&h===1026&&(i=1014),i===void 0&&h===1027&&(i=1020),super(null,r,a,s,o,l,h,i,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:1003,this.minFilter=l!==void 0?l:1003,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const bf=new cn,qh=new gf(1,1),_f=new af,vf=new sp,xf=new df,jh=[],Yh=[],$h=new Float32Array(16),Kh=new Float32Array(9),Jh=new Float32Array(4);function wa(n,t,e){const i=n[0];if(i<=0||i>0)return n;const r=t*e;let a=jh[r];if(a===void 0&&(a=new Float32Array(r),jh[r]=a),t!==0){i.toArray(a,0);for(let s=1,o=0;s!==t;++s)o+=e,n[s].toArray(a,o)}return a}function Oe(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function ze(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function Lo(n,t){let e=Yh[t];e===void 0&&(e=new Int32Array(t),Yh[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function Mg(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function Sg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;n.uniform2fv(this.addr,t),ze(e,t)}}function wg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Oe(e,t))return;n.uniform3fv(this.addr,t),ze(e,t)}}function Eg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;n.uniform4fv(this.addr,t),ze(e,t)}}function Tg(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Oe(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),ze(e,t)}else{if(Oe(e,i))return;Jh.set(i),n.uniformMatrix2fv(this.addr,!1,Jh),ze(e,i)}}function Ag(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Oe(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),ze(e,t)}else{if(Oe(e,i))return;Kh.set(i),n.uniformMatrix3fv(this.addr,!1,Kh),ze(e,i)}}function Rg(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Oe(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),ze(e,t)}else{if(Oe(e,i))return;$h.set(i),n.uniformMatrix4fv(this.addr,!1,$h),ze(e,i)}}function Cg(n,t){const e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function Pg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;n.uniform2iv(this.addr,t),ze(e,t)}}function Dg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Oe(e,t))return;n.uniform3iv(this.addr,t),ze(e,t)}}function Lg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;n.uniform4iv(this.addr,t),ze(e,t)}}function Fg(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function Ug(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;n.uniform2uiv(this.addr,t),ze(e,t)}}function Ig(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Oe(e,t))return;n.uniform3uiv(this.addr,t),ze(e,t)}}function Ng(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;n.uniform4uiv(this.addr,t),ze(e,t)}}function kg(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let a;this.type===n.SAMPLER_2D_SHADOW?(qh.compareFunction=515,a=qh):a=bf,e.setTexture2D(t||a,r)}function Og(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTexture3D(t||vf,r)}function zg(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTextureCube(t||xf,r)}function Bg(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTexture2DArray(t||_f,r)}function Gg(n){switch(n){case 5126:return Mg;case 35664:return Sg;case 35665:return wg;case 35666:return Eg;case 35674:return Tg;case 35675:return Ag;case 35676:return Rg;case 5124:case 35670:return Cg;case 35667:case 35671:return Pg;case 35668:case 35672:return Dg;case 35669:case 35673:return Lg;case 5125:return Fg;case 36294:return Ug;case 36295:return Ig;case 36296:return Ng;case 35678:case 36198:case 36298:case 36306:case 35682:return kg;case 35679:case 36299:case 36307:return Og;case 35680:case 36300:case 36308:case 36293:return zg;case 36289:case 36303:case 36311:case 36292:return Bg}}function Hg(n,t){n.uniform1fv(this.addr,t)}function Vg(n,t){const e=wa(t,this.size,2);n.uniform2fv(this.addr,e)}function Wg(n,t){const e=wa(t,this.size,3);n.uniform3fv(this.addr,e)}function Xg(n,t){const e=wa(t,this.size,4);n.uniform4fv(this.addr,e)}function qg(n,t){const e=wa(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function jg(n,t){const e=wa(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function Yg(n,t){const e=wa(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function $g(n,t){n.uniform1iv(this.addr,t)}function Kg(n,t){n.uniform2iv(this.addr,t)}function Jg(n,t){n.uniform3iv(this.addr,t)}function Zg(n,t){n.uniform4iv(this.addr,t)}function Qg(n,t){n.uniform1uiv(this.addr,t)}function tb(n,t){n.uniform2uiv(this.addr,t)}function eb(n,t){n.uniform3uiv(this.addr,t)}function nb(n,t){n.uniform4uiv(this.addr,t)}function ib(n,t,e){const i=this.cache,r=t.length,a=Lo(e,r);Oe(i,a)||(n.uniform1iv(this.addr,a),ze(i,a));for(let s=0;s!==r;++s)e.setTexture2D(t[s]||bf,a[s])}function rb(n,t,e){const i=this.cache,r=t.length,a=Lo(e,r);Oe(i,a)||(n.uniform1iv(this.addr,a),ze(i,a));for(let s=0;s!==r;++s)e.setTexture3D(t[s]||vf,a[s])}function ab(n,t,e){const i=this.cache,r=t.length,a=Lo(e,r);Oe(i,a)||(n.uniform1iv(this.addr,a),ze(i,a));for(let s=0;s!==r;++s)e.setTextureCube(t[s]||xf,a[s])}function sb(n,t,e){const i=this.cache,r=t.length,a=Lo(e,r);Oe(i,a)||(n.uniform1iv(this.addr,a),ze(i,a));for(let s=0;s!==r;++s)e.setTexture2DArray(t[s]||_f,a[s])}function ob(n){switch(n){case 5126:return Hg;case 35664:return Vg;case 35665:return Wg;case 35666:return Xg;case 35674:return qg;case 35675:return jg;case 35676:return Yg;case 5124:case 35670:return $g;case 35667:case 35671:return Kg;case 35668:case 35672:return Jg;case 35669:case 35673:return Zg;case 5125:return Qg;case 36294:return tb;case 36295:return eb;case 36296:return nb;case 35678:case 36198:case 36298:case 36306:case 35682:return ib;case 35679:case 36299:case 36307:return rb;case 35680:case 36300:case 36308:case 36293:return ab;case 36289:case 36303:case 36311:case 36292:return sb}}class lb{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Gg(e.type)}}class cb{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=ob(e.type)}}class hb{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const r=this.seq;for(let a=0,s=r.length;a!==s;++a){const o=r[a];o.setValue(t,e[o.id],i)}}}const Al=/(\w+)(\])?(\[|\.)?/g;function Zh(n,t){n.seq.push(t),n.map[t.id]=t}function ub(n,t,e){const i=n.name,r=i.length;for(Al.lastIndex=0;;){const a=Al.exec(i),s=Al.lastIndex;let o=a[1];const l=a[2]==="]",c=a[3];if(l&&(o=o|0),c===void 0||c==="["&&s+2===r){Zh(e,c===void 0?new lb(o,n,t):new cb(o,n,t));break}else{let u=e.map[o];u===void 0&&(u=new hb(o),Zh(e,u)),e=u}}}class lo{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){const a=t.getActiveUniform(e,r),s=t.getUniformLocation(e,a.name);ub(a,s,this)}}setValue(t,e,i,r){const a=this.map[e];a!==void 0&&a.setValue(t,i,r)}setOptional(t,e,i){const r=e[i];r!==void 0&&this.setValue(t,i,r)}static upload(t,e,i,r){for(let a=0,s=e.length;a!==s;++a){const o=e[a],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,r)}}static seqWithValue(t,e){const i=[];for(let r=0,a=t.length;r!==a;++r){const s=t[r];s.id in e&&i.push(s)}return i}}function Qh(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const fb=37297;let db=0;function pb(n,t){const e=n.split(`
`),i=[],r=Math.max(t-6,0),a=Math.min(t+6,e.length);for(let s=r;s<a;s++){const o=s+1;i.push(`${o===t?">":" "} ${o}: ${e[s]}`)}return i.join(`
`)}const tu=new Wt;function mb(n){te._getMatrix(tu,te.workingColorSpace,n);const t=`mat3( ${tu.elements.map(e=>e.toFixed(4))} )`;switch(te.getTransfer(n)){case Do:return[t,"LinearTransferOETF"];case he:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function eu(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),r=n.getShaderInfoLog(t).trim();if(i&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const s=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+pb(n.getShaderSource(t),s)}else return r}function gb(n,t){const e=mb(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function bb(n,t){let e;switch(t){case 1:e="Linear";break;case 2:e="Reinhard";break;case 3:e="Cineon";break;case 4:e="ACESFilmic";break;case 6:e="AgX";break;case 7:e="Neutral";break;case 5:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Ks=new F;function _b(){te.getLuminanceCoefficients(Ks);const n=Ks.x.toFixed(4),t=Ks.y.toFixed(4),e=Ks.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function vb(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Va).join(`
`)}function xb(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function yb(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){const a=n.getActiveAttrib(t,r),s=a.name;let o=1;a.type===n.FLOAT_MAT2&&(o=2),a.type===n.FLOAT_MAT3&&(o=3),a.type===n.FLOAT_MAT4&&(o=4),e[s]={type:a.type,location:n.getAttribLocation(t,s),locationSize:o}}return e}function Va(n){return n!==""}function nu(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function iu(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Mb=/^[ \t]*#include +<([\w\d./]+)>/gm;function Zl(n){return n.replace(Mb,wb)}const Sb=new Map;function wb(n,t){let e=jt[t];if(e===void 0){const i=Sb.get(t);if(i!==void 0)e=jt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return Zl(e)}const Eb=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ru(n){return n.replace(Eb,Tb)}function Tb(n,t,e,i){let r="";for(let a=parseInt(t);a<parseInt(e);a++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+a+" ]").replace(/UNROLLED_LOOP_INDEX/g,a);return r}function au(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Ab(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===1?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===2?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===3&&(t="SHADOWMAP_TYPE_VSM"),t}function Rb(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case 301:case 302:t="ENVMAP_TYPE_CUBE";break;case 306:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Cb(n){let t="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case 302:t="ENVMAP_MODE_REFRACTION";break}return t}function Pb(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case 0:t="ENVMAP_BLENDING_MULTIPLY";break;case 1:t="ENVMAP_BLENDING_MIX";break;case 2:t="ENVMAP_BLENDING_ADD";break}return t}function Db(n){const t=n.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:i,maxMip:e}}function Lb(n,t,e,i){const r=n.getContext(),a=e.defines;let s=e.vertexShader,o=e.fragmentShader;const l=Ab(e),c=Rb(e),h=Cb(e),u=Pb(e),d=Db(e),f=vb(e),m=xb(a),_=r.createProgram();let g,p,b=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Va).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Va).join(`
`),p.length>0&&(p+=`
`)):(g=[au(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Va).join(`
`),p=[au(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==0?"#define TONE_MAPPING":"",e.toneMapping!==0?jt.tonemapping_pars_fragment:"",e.toneMapping!==0?bb("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",jt.colorspace_pars_fragment,gb("linearToOutputTexel",e.outputColorSpace),_b(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Va).join(`
`)),s=Zl(s),s=nu(s,e),s=iu(s,e),o=Zl(o),o=nu(o,e),o=iu(o,e),s=ru(s),o=ru(o),e.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",e.glslVersion===_h?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===_h?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const x=b+g+s,v=b+p+o,E=Qh(r,r.VERTEX_SHADER,x),T=Qh(r,r.FRAGMENT_SHADER,v);r.attachShader(_,E),r.attachShader(_,T),e.index0AttributeName!==void 0?r.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&r.bindAttribLocation(_,0,"position"),r.linkProgram(_);function C(D){if(n.debug.checkShaderErrors){const z=r.getProgramInfoLog(_).trim(),O=r.getShaderInfoLog(E).trim(),H=r.getShaderInfoLog(T).trim();let J=!0,W=!0;if(r.getProgramParameter(_,r.LINK_STATUS)===!1)if(J=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,_,E,T);else{const it=eu(r,E,"vertex"),X=eu(r,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(_,r.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+z+`
`+it+`
`+X)}else z!==""?console.warn("THREE.WebGLProgram: Program Info Log:",z):(O===""||H==="")&&(W=!1);W&&(D.diagnostics={runnable:J,programLog:z,vertexShader:{log:O,prefix:g},fragmentShader:{log:H,prefix:p}})}r.deleteShader(E),r.deleteShader(T),R=new lo(r,_),M=yb(r,_)}let R;this.getUniforms=function(){return R===void 0&&C(this),R};let M;this.getAttributes=function(){return M===void 0&&C(this),M};let y=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=r.getProgramParameter(_,fb)),y},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=db++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=E,this.fragmentShader=T,this}let Fb=0;class Ub{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,i=t.fragmentShader,r=this._getShaderStage(e),a=this._getShaderStage(i),s=this._getShaderCacheForMaterial(t);return s.has(r)===!1&&(s.add(r),r.usedTimes++),s.has(a)===!1&&(s.add(a),a.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new Ib(t),e.set(t,i)),i}}class Ib{constructor(t){this.id=Fb++,this.code=t,this.usedTimes=0}}function Nb(n,t,e,i,r,a,s){const o=new Ac,l=new Ub,c=new Set,h=[],u=r.logarithmicDepthBuffer,d=r.vertexTextures;let f=r.precision;const m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(M){return c.add(M),M===0?"uv":`uv${M}`}function g(M,y,D,z,O){const H=z.fog,J=O.geometry,W=M.isMeshStandardMaterial?z.environment:null,it=(M.isMeshStandardMaterial?e:t).get(M.envMap||W),X=it&&it.mapping===306?it.image.height:null,ht=m[M.type];M.precision!==null&&(f=r.getMaxPrecision(M.precision),f!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",f,"instead."));const bt=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,St=bt!==void 0?bt.length:0;let Gt=0;J.morphAttributes.position!==void 0&&(Gt=1),J.morphAttributes.normal!==void 0&&(Gt=2),J.morphAttributes.color!==void 0&&(Gt=3);let ae,$,at,wt;if(ht){const le=ti[ht];ae=le.vertexShader,$=le.fragmentShader}else ae=M.vertexShader,$=M.fragmentShader,l.update(M),at=l.getVertexShaderID(M),wt=l.getFragmentShaderID(M);const ot=n.getRenderTarget(),Dt=n.state.buffers.depth.getReversed(),zt=O.isInstancedMesh===!0,kt=O.isBatchedMesh===!0,Qt=!!M.map,Q=!!M.matcap,rt=!!it,L=!!M.aoMap,Ct=!!M.lightMap,et=!!M.bumpMap,xt=!!M.normalMap,lt=!!M.displacementMap,Lt=!!M.emissiveMap,_t=!!M.metalnessMap,A=!!M.roughnessMap,S=M.anisotropy>0,k=M.clearcoat>0,j=M.dispersion>0,tt=M.iridescence>0,Y=M.sheen>0,Et=M.transmission>0,ft=S&&!!M.anisotropyMap,vt=k&&!!M.clearcoatMap,Kt=k&&!!M.clearcoatNormalMap,nt=k&&!!M.clearcoatRoughnessMap,yt=tt&&!!M.iridescenceMap,Ft=tt&&!!M.iridescenceThicknessMap,Ot=Y&&!!M.sheenColorMap,Mt=Y&&!!M.sheenRoughnessMap,Zt=!!M.specularMap,qt=!!M.specularColorMap,fe=!!M.specularIntensityMap,U=Et&&!!M.transmissionMap,dt=Et&&!!M.thicknessMap,q=!!M.gradientMap,Z=!!M.alphaMap,gt=M.alphaTest>0,pt=!!M.alphaHash,Ht=!!M.extensions;let Ee=0;M.toneMapped&&(ot===null||ot.isXRRenderTarget===!0)&&(Ee=n.toneMapping);const Qe={shaderID:ht,shaderType:M.type,shaderName:M.name,vertexShader:ae,fragmentShader:$,defines:M.defines,customVertexShaderID:at,customFragmentShaderID:wt,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:f,batching:kt,batchingColor:kt&&O._colorsTexture!==null,instancing:zt,instancingColor:zt&&O.instanceColor!==null,instancingMorph:zt&&O.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:ot===null?n.outputColorSpace:ot.isXRRenderTarget===!0?ot.texture.colorSpace:xa,alphaToCoverage:!!M.alphaToCoverage,map:Qt,matcap:Q,envMap:rt,envMapMode:rt&&it.mapping,envMapCubeUVHeight:X,aoMap:L,lightMap:Ct,bumpMap:et,normalMap:xt,displacementMap:d&&lt,emissiveMap:Lt,normalMapObjectSpace:xt&&M.normalMapType===1,normalMapTangentSpace:xt&&M.normalMapType===0,metalnessMap:_t,roughnessMap:A,anisotropy:S,anisotropyMap:ft,clearcoat:k,clearcoatMap:vt,clearcoatNormalMap:Kt,clearcoatRoughnessMap:nt,dispersion:j,iridescence:tt,iridescenceMap:yt,iridescenceThicknessMap:Ft,sheen:Y,sheenColorMap:Ot,sheenRoughnessMap:Mt,specularMap:Zt,specularColorMap:qt,specularIntensityMap:fe,transmission:Et,transmissionMap:U,thicknessMap:dt,gradientMap:q,opaque:M.transparent===!1&&M.blending===1&&M.alphaToCoverage===!1,alphaMap:Z,alphaTest:gt,alphaHash:pt,combine:M.combine,mapUv:Qt&&_(M.map.channel),aoMapUv:L&&_(M.aoMap.channel),lightMapUv:Ct&&_(M.lightMap.channel),bumpMapUv:et&&_(M.bumpMap.channel),normalMapUv:xt&&_(M.normalMap.channel),displacementMapUv:lt&&_(M.displacementMap.channel),emissiveMapUv:Lt&&_(M.emissiveMap.channel),metalnessMapUv:_t&&_(M.metalnessMap.channel),roughnessMapUv:A&&_(M.roughnessMap.channel),anisotropyMapUv:ft&&_(M.anisotropyMap.channel),clearcoatMapUv:vt&&_(M.clearcoatMap.channel),clearcoatNormalMapUv:Kt&&_(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:nt&&_(M.clearcoatRoughnessMap.channel),iridescenceMapUv:yt&&_(M.iridescenceMap.channel),iridescenceThicknessMapUv:Ft&&_(M.iridescenceThicknessMap.channel),sheenColorMapUv:Ot&&_(M.sheenColorMap.channel),sheenRoughnessMapUv:Mt&&_(M.sheenRoughnessMap.channel),specularMapUv:Zt&&_(M.specularMap.channel),specularColorMapUv:qt&&_(M.specularColorMap.channel),specularIntensityMapUv:fe&&_(M.specularIntensityMap.channel),transmissionMapUv:U&&_(M.transmissionMap.channel),thicknessMapUv:dt&&_(M.thicknessMap.channel),alphaMapUv:Z&&_(M.alphaMap.channel),vertexTangents:!!J.attributes.tangent&&(xt||S),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!J.attributes.uv&&(Qt||Z),fog:!!H,useFog:M.fog===!0,fogExp2:!!H&&H.isFogExp2,flatShading:M.flatShading===!0,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Dt,skinning:O.isSkinnedMesh===!0,morphTargets:J.morphAttributes.position!==void 0,morphNormals:J.morphAttributes.normal!==void 0,morphColors:J.morphAttributes.color!==void 0,morphTargetsCount:St,morphTextureStride:Gt,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:M.dithering,shadowMapEnabled:n.shadowMap.enabled&&D.length>0,shadowMapType:n.shadowMap.type,toneMapping:Ee,decodeVideoTexture:Qt&&M.map.isVideoTexture===!0&&te.getTransfer(M.map.colorSpace)===he,decodeVideoTextureEmissive:Lt&&M.emissiveMap.isVideoTexture===!0&&te.getTransfer(M.emissiveMap.colorSpace)===he,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===2,flipSided:M.side===1,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Ht&&M.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ht&&M.extensions.multiDraw===!0||kt)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return Qe.vertexUv1s=c.has(1),Qe.vertexUv2s=c.has(2),Qe.vertexUv3s=c.has(3),c.clear(),Qe}function p(M){const y=[];if(M.shaderID?y.push(M.shaderID):(y.push(M.customVertexShaderID),y.push(M.customFragmentShaderID)),M.defines!==void 0)for(const D in M.defines)y.push(D),y.push(M.defines[D]);return M.isRawShaderMaterial===!1&&(b(y,M),x(y,M),y.push(n.outputColorSpace)),y.push(M.customProgramCacheKey),y.join()}function b(M,y){M.push(y.precision),M.push(y.outputColorSpace),M.push(y.envMapMode),M.push(y.envMapCubeUVHeight),M.push(y.mapUv),M.push(y.alphaMapUv),M.push(y.lightMapUv),M.push(y.aoMapUv),M.push(y.bumpMapUv),M.push(y.normalMapUv),M.push(y.displacementMapUv),M.push(y.emissiveMapUv),M.push(y.metalnessMapUv),M.push(y.roughnessMapUv),M.push(y.anisotropyMapUv),M.push(y.clearcoatMapUv),M.push(y.clearcoatNormalMapUv),M.push(y.clearcoatRoughnessMapUv),M.push(y.iridescenceMapUv),M.push(y.iridescenceThicknessMapUv),M.push(y.sheenColorMapUv),M.push(y.sheenRoughnessMapUv),M.push(y.specularMapUv),M.push(y.specularColorMapUv),M.push(y.specularIntensityMapUv),M.push(y.transmissionMapUv),M.push(y.thicknessMapUv),M.push(y.combine),M.push(y.fogExp2),M.push(y.sizeAttenuation),M.push(y.morphTargetsCount),M.push(y.morphAttributeCount),M.push(y.numDirLights),M.push(y.numPointLights),M.push(y.numSpotLights),M.push(y.numSpotLightMaps),M.push(y.numHemiLights),M.push(y.numRectAreaLights),M.push(y.numDirLightShadows),M.push(y.numPointLightShadows),M.push(y.numSpotLightShadows),M.push(y.numSpotLightShadowsWithMaps),M.push(y.numLightProbes),M.push(y.shadowMapType),M.push(y.toneMapping),M.push(y.numClippingPlanes),M.push(y.numClipIntersection),M.push(y.depthPacking)}function x(M,y){o.disableAll(),y.supportsVertexTextures&&o.enable(0),y.instancing&&o.enable(1),y.instancingColor&&o.enable(2),y.instancingMorph&&o.enable(3),y.matcap&&o.enable(4),y.envMap&&o.enable(5),y.normalMapObjectSpace&&o.enable(6),y.normalMapTangentSpace&&o.enable(7),y.clearcoat&&o.enable(8),y.iridescence&&o.enable(9),y.alphaTest&&o.enable(10),y.vertexColors&&o.enable(11),y.vertexAlphas&&o.enable(12),y.vertexUv1s&&o.enable(13),y.vertexUv2s&&o.enable(14),y.vertexUv3s&&o.enable(15),y.vertexTangents&&o.enable(16),y.anisotropy&&o.enable(17),y.alphaHash&&o.enable(18),y.batching&&o.enable(19),y.dispersion&&o.enable(20),y.batchingColor&&o.enable(21),M.push(o.mask),o.disableAll(),y.fog&&o.enable(0),y.useFog&&o.enable(1),y.flatShading&&o.enable(2),y.logarithmicDepthBuffer&&o.enable(3),y.reverseDepthBuffer&&o.enable(4),y.skinning&&o.enable(5),y.morphTargets&&o.enable(6),y.morphNormals&&o.enable(7),y.morphColors&&o.enable(8),y.premultipliedAlpha&&o.enable(9),y.shadowMapEnabled&&o.enable(10),y.doubleSided&&o.enable(11),y.flipSided&&o.enable(12),y.useDepthPacking&&o.enable(13),y.dithering&&o.enable(14),y.transmission&&o.enable(15),y.sheen&&o.enable(16),y.opaque&&o.enable(17),y.pointsUvs&&o.enable(18),y.decodeVideoTexture&&o.enable(19),y.decodeVideoTextureEmissive&&o.enable(20),y.alphaToCoverage&&o.enable(21),M.push(o.mask)}function v(M){const y=m[M.type];let D;if(y){const z=ti[y];D=uf.clone(z.uniforms)}else D=M.uniforms;return D}function E(M,y){let D;for(let z=0,O=h.length;z<O;z++){const H=h[z];if(H.cacheKey===y){D=H,++D.usedTimes;break}}return D===void 0&&(D=new Lb(n,y,M,a),h.push(D)),D}function T(M){if(--M.usedTimes===0){const y=h.indexOf(M);h[y]=h[h.length-1],h.pop(),M.destroy()}}function C(M){l.remove(M)}function R(){l.dispose()}return{getParameters:g,getProgramCacheKey:p,getUniforms:v,acquireProgram:E,releaseProgram:T,releaseShaderCache:C,programs:h,dispose:R}}function kb(){let n=new WeakMap;function t(s){return n.has(s)}function e(s){let o=n.get(s);return o===void 0&&(o={},n.set(s,o)),o}function i(s){n.delete(s)}function r(s,o,l){n.get(s)[o]=l}function a(){n=new WeakMap}return{has:t,get:e,remove:i,update:r,dispose:a}}function Ob(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function su(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function ou(){const n=[];let t=0;const e=[],i=[],r=[];function a(){t=0,e.length=0,i.length=0,r.length=0}function s(u,d,f,m,_,g){let p=n[t];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:m,renderOrder:u.renderOrder,z:_,group:g},n[t]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=m,p.renderOrder=u.renderOrder,p.z=_,p.group=g),t++,p}function o(u,d,f,m,_,g){const p=s(u,d,f,m,_,g);f.transmission>0?i.push(p):f.transparent===!0?r.push(p):e.push(p)}function l(u,d,f,m,_,g){const p=s(u,d,f,m,_,g);f.transmission>0?i.unshift(p):f.transparent===!0?r.unshift(p):e.unshift(p)}function c(u,d){e.length>1&&e.sort(u||Ob),i.length>1&&i.sort(d||su),r.length>1&&r.sort(d||su)}function h(){for(let u=t,d=n.length;u<d;u++){const f=n[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:i,transparent:r,init:a,push:o,unshift:l,finish:h,sort:c}}function zb(){let n=new WeakMap;function t(i,r){const a=n.get(i);let s;return a===void 0?(s=new ou,n.set(i,[s])):r>=a.length?(s=new ou,a.push(s)):s=a[r],s}function e(){n=new WeakMap}return{get:t,dispose:e}}function Bb(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new F,color:new Xt};break;case"SpotLight":e={position:new F,direction:new F,color:new Xt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new F,color:new Xt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new F,skyColor:new Xt,groundColor:new Xt};break;case"RectAreaLight":e={color:new Xt,position:new F,halfWidth:new F,halfHeight:new F};break}return n[t.id]=e,e}}}function Gb(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let Hb=0;function Vb(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function Wb(n){const t=new Bb,e=Gb(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new F);const r=new F,a=new re,s=new re;function o(c){let h=0,u=0,d=0;for(let M=0;M<9;M++)i.probe[M].set(0,0,0);let f=0,m=0,_=0,g=0,p=0,b=0,x=0,v=0,E=0,T=0,C=0;c.sort(Vb);for(let M=0,y=c.length;M<y;M++){const D=c[M],z=D.color,O=D.intensity,H=D.distance,J=D.shadow&&D.shadow.map?D.shadow.map.texture:null;if(D.isAmbientLight)h+=z.r*O,u+=z.g*O,d+=z.b*O;else if(D.isLightProbe){for(let W=0;W<9;W++)i.probe[W].addScaledVector(D.sh.coefficients[W],O);C++}else if(D.isDirectionalLight){const W=t.get(D);if(W.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const it=D.shadow,X=e.get(D);X.shadowIntensity=it.intensity,X.shadowBias=it.bias,X.shadowNormalBias=it.normalBias,X.shadowRadius=it.radius,X.shadowMapSize=it.mapSize,i.directionalShadow[f]=X,i.directionalShadowMap[f]=J,i.directionalShadowMatrix[f]=D.shadow.matrix,b++}i.directional[f]=W,f++}else if(D.isSpotLight){const W=t.get(D);W.position.setFromMatrixPosition(D.matrixWorld),W.color.copy(z).multiplyScalar(O),W.distance=H,W.coneCos=Math.cos(D.angle),W.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),W.decay=D.decay,i.spot[_]=W;const it=D.shadow;if(D.map&&(i.spotLightMap[E]=D.map,E++,it.updateMatrices(D),D.castShadow&&T++),i.spotLightMatrix[_]=it.matrix,D.castShadow){const X=e.get(D);X.shadowIntensity=it.intensity,X.shadowBias=it.bias,X.shadowNormalBias=it.normalBias,X.shadowRadius=it.radius,X.shadowMapSize=it.mapSize,i.spotShadow[_]=X,i.spotShadowMap[_]=J,v++}_++}else if(D.isRectAreaLight){const W=t.get(D);W.color.copy(z).multiplyScalar(O),W.halfWidth.set(D.width*.5,0,0),W.halfHeight.set(0,D.height*.5,0),i.rectArea[g]=W,g++}else if(D.isPointLight){const W=t.get(D);if(W.color.copy(D.color).multiplyScalar(D.intensity),W.distance=D.distance,W.decay=D.decay,D.castShadow){const it=D.shadow,X=e.get(D);X.shadowIntensity=it.intensity,X.shadowBias=it.bias,X.shadowNormalBias=it.normalBias,X.shadowRadius=it.radius,X.shadowMapSize=it.mapSize,X.shadowCameraNear=it.camera.near,X.shadowCameraFar=it.camera.far,i.pointShadow[m]=X,i.pointShadowMap[m]=J,i.pointShadowMatrix[m]=D.shadow.matrix,x++}i.point[m]=W,m++}else if(D.isHemisphereLight){const W=t.get(D);W.skyColor.copy(D.color).multiplyScalar(O),W.groundColor.copy(D.groundColor).multiplyScalar(O),i.hemi[p]=W,p++}}g>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ut.LTC_FLOAT_1,i.rectAreaLTC2=ut.LTC_FLOAT_2):(i.rectAreaLTC1=ut.LTC_HALF_1,i.rectAreaLTC2=ut.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;const R=i.hash;(R.directionalLength!==f||R.pointLength!==m||R.spotLength!==_||R.rectAreaLength!==g||R.hemiLength!==p||R.numDirectionalShadows!==b||R.numPointShadows!==x||R.numSpotShadows!==v||R.numSpotMaps!==E||R.numLightProbes!==C)&&(i.directional.length=f,i.spot.length=_,i.rectArea.length=g,i.point.length=m,i.hemi.length=p,i.directionalShadow.length=b,i.directionalShadowMap.length=b,i.pointShadow.length=x,i.pointShadowMap.length=x,i.spotShadow.length=v,i.spotShadowMap.length=v,i.directionalShadowMatrix.length=b,i.pointShadowMatrix.length=x,i.spotLightMatrix.length=v+E-T,i.spotLightMap.length=E,i.numSpotLightShadowsWithMaps=T,i.numLightProbes=C,R.directionalLength=f,R.pointLength=m,R.spotLength=_,R.rectAreaLength=g,R.hemiLength=p,R.numDirectionalShadows=b,R.numPointShadows=x,R.numSpotShadows=v,R.numSpotMaps=E,R.numLightProbes=C,i.version=Hb++)}function l(c,h){let u=0,d=0,f=0,m=0,_=0;const g=h.matrixWorldInverse;for(let p=0,b=c.length;p<b;p++){const x=c[p];if(x.isDirectionalLight){const v=i.directional[u];v.direction.setFromMatrixPosition(x.matrixWorld),r.setFromMatrixPosition(x.target.matrixWorld),v.direction.sub(r),v.direction.transformDirection(g),u++}else if(x.isSpotLight){const v=i.spot[f];v.position.setFromMatrixPosition(x.matrixWorld),v.position.applyMatrix4(g),v.direction.setFromMatrixPosition(x.matrixWorld),r.setFromMatrixPosition(x.target.matrixWorld),v.direction.sub(r),v.direction.transformDirection(g),f++}else if(x.isRectAreaLight){const v=i.rectArea[m];v.position.setFromMatrixPosition(x.matrixWorld),v.position.applyMatrix4(g),s.identity(),a.copy(x.matrixWorld),a.premultiply(g),s.extractRotation(a),v.halfWidth.set(x.width*.5,0,0),v.halfHeight.set(0,x.height*.5,0),v.halfWidth.applyMatrix4(s),v.halfHeight.applyMatrix4(s),m++}else if(x.isPointLight){const v=i.point[d];v.position.setFromMatrixPosition(x.matrixWorld),v.position.applyMatrix4(g),d++}else if(x.isHemisphereLight){const v=i.hemi[_];v.direction.setFromMatrixPosition(x.matrixWorld),v.direction.transformDirection(g),_++}}}return{setup:o,setupView:l,state:i}}function lu(n){const t=new Wb(n),e=[],i=[];function r(h){c.camera=h,e.length=0,i.length=0}function a(h){e.push(h)}function s(h){i.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:r,state:c,setupLights:o,setupLightsView:l,pushLight:a,pushShadow:s}}function Xb(n){let t=new WeakMap;function e(r,a=0){const s=t.get(r);let o;return s===void 0?(o=new lu(n),t.set(r,[o])):a>=s.length?(o=new lu(n),s.push(o)):o=s[a],o}function i(){t=new WeakMap}return{get:e,dispose:i}}class yf extends Ma{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class qb extends Ma{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const jb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Yb=`uniform sampler2D shadow_pass;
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
}`;function $b(n,t,e){let i=new Cc;const r=new ct,a=new ct,s=new Me,o=new yf({depthPacking:3201}),l=new qb,c={},h=e.maxTextureSize,u={0:1,1:0,2:2},d=new On({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ct},radius:{value:4}},vertexShader:jb,fragmentShader:Yb}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const m=new ve;m.setAttribute("position",new gn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new Pe(m,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let p=this.type;this.render=function(T,C,R){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||T.length===0)return;const M=n.getRenderTarget(),y=n.getActiveCubeFace(),D=n.getActiveMipmapLevel(),z=n.state;z.setBlending(0),z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);const O=p!==3&&this.type===3,H=p===3&&this.type!==3;for(let J=0,W=T.length;J<W;J++){const it=T[J],X=it.shadow;if(X===void 0){console.warn("THREE.WebGLShadowMap:",it,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;r.copy(X.mapSize);const ht=X.getFrameExtents();if(r.multiply(ht),a.copy(X.mapSize),(r.x>h||r.y>h)&&(r.x>h&&(a.x=Math.floor(h/ht.x),r.x=a.x*ht.x,X.mapSize.x=a.x),r.y>h&&(a.y=Math.floor(h/ht.y),r.y=a.y*ht.y,X.mapSize.y=a.y)),X.map===null||O===!0||H===!0){const St=this.type!==3?{minFilter:1003,magFilter:1003}:{};X.map!==null&&X.map.dispose(),X.map=new xr(r.x,r.y,St),X.map.texture.name=it.name+".shadowMap",X.camera.updateProjectionMatrix()}n.setRenderTarget(X.map),n.clear();const bt=X.getViewportCount();for(let St=0;St<bt;St++){const Gt=X.getViewport(St);s.set(a.x*Gt.x,a.y*Gt.y,a.x*Gt.z,a.y*Gt.w),z.viewport(s),X.updateMatrices(it,St),i=X.getFrustum(),v(C,R,X.camera,it,this.type)}X.isPointLightShadow!==!0&&this.type===3&&b(X,R),X.needsUpdate=!1}p=this.type,g.needsUpdate=!1,n.setRenderTarget(M,y,D)};function b(T,C){const R=t.update(_);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new xr(r.x,r.y)),d.uniforms.shadow_pass.value=T.map.texture,d.uniforms.resolution.value=T.mapSize,d.uniforms.radius.value=T.radius,n.setRenderTarget(T.mapPass),n.clear(),n.renderBufferDirect(C,null,R,d,_,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,n.setRenderTarget(T.map),n.clear(),n.renderBufferDirect(C,null,R,f,_,null)}function x(T,C,R,M){let y=null;const D=R.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(D!==void 0)y=D;else if(y=R.isPointLight===!0?l:o,n.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0){const z=y.uuid,O=C.uuid;let H=c[z];H===void 0&&(H={},c[z]=H);let J=H[O];J===void 0&&(J=y.clone(),H[O]=J,C.addEventListener("dispose",E)),y=J}if(y.visible=C.visible,y.wireframe=C.wireframe,M===3?y.side=C.shadowSide!==null?C.shadowSide:C.side:y.side=C.shadowSide!==null?C.shadowSide:u[C.side],y.alphaMap=C.alphaMap,y.alphaTest=C.alphaTest,y.map=C.map,y.clipShadows=C.clipShadows,y.clippingPlanes=C.clippingPlanes,y.clipIntersection=C.clipIntersection,y.displacementMap=C.displacementMap,y.displacementScale=C.displacementScale,y.displacementBias=C.displacementBias,y.wireframeLinewidth=C.wireframeLinewidth,y.linewidth=C.linewidth,R.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const z=n.properties.get(y);z.light=R}return y}function v(T,C,R,M,y){if(T.visible===!1)return;if(T.layers.test(C.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&y===3)&&(!T.frustumCulled||i.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,T.matrixWorld);const O=t.update(T),H=T.material;if(Array.isArray(H)){const J=O.groups;for(let W=0,it=J.length;W<it;W++){const X=J[W],ht=H[X.materialIndex];if(ht&&ht.visible){const bt=x(T,ht,M,y);T.onBeforeShadow(n,T,C,R,O,bt,X),n.renderBufferDirect(R,null,O,bt,T,X),T.onAfterShadow(n,T,C,R,O,bt,X)}}}else if(H.visible){const J=x(T,H,M,y);T.onBeforeShadow(n,T,C,R,O,J,null),n.renderBufferDirect(R,null,O,J,T,null),T.onAfterShadow(n,T,C,R,O,J,null)}}const z=T.children;for(let O=0,H=z.length;O<H;O++)v(z[O],C,R,M,y)}function E(T){T.target.removeEventListener("dispose",E);for(const R in c){const M=c[R],y=T.target.uuid;y in M&&(M[y].dispose(),delete M[y])}}}const Kb={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function Jb(n,t){function e(){let U=!1;const dt=new Me;let q=null;const Z=new Me(0,0,0,0);return{setMask:function(gt){q!==gt&&!U&&(n.colorMask(gt,gt,gt,gt),q=gt)},setLocked:function(gt){U=gt},setClear:function(gt,pt,Ht,Ee,Qe){Qe===!0&&(gt*=Ee,pt*=Ee,Ht*=Ee),dt.set(gt,pt,Ht,Ee),Z.equals(dt)===!1&&(n.clearColor(gt,pt,Ht,Ee),Z.copy(dt))},reset:function(){U=!1,q=null,Z.set(-1,0,0,0)}}}function i(){let U=!1,dt=!1,q=null,Z=null,gt=null;return{setReversed:function(pt){if(dt!==pt){const Ht=t.get("EXT_clip_control");dt?Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.ZERO_TO_ONE_EXT):Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.NEGATIVE_ONE_TO_ONE_EXT);const Ee=gt;gt=null,this.setClear(Ee)}dt=pt},getReversed:function(){return dt},setTest:function(pt){pt?ot(n.DEPTH_TEST):Dt(n.DEPTH_TEST)},setMask:function(pt){q!==pt&&!U&&(n.depthMask(pt),q=pt)},setFunc:function(pt){if(dt&&(pt=Kb[pt]),Z!==pt){switch(pt){case 0:n.depthFunc(n.NEVER);break;case 1:n.depthFunc(n.ALWAYS);break;case 2:n.depthFunc(n.LESS);break;case 3:n.depthFunc(n.LEQUAL);break;case 4:n.depthFunc(n.EQUAL);break;case 5:n.depthFunc(n.GEQUAL);break;case 6:n.depthFunc(n.GREATER);break;case 7:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Z=pt}},setLocked:function(pt){U=pt},setClear:function(pt){gt!==pt&&(dt&&(pt=1-pt),n.clearDepth(pt),gt=pt)},reset:function(){U=!1,q=null,Z=null,gt=null,dt=!1}}}function r(){let U=!1,dt=null,q=null,Z=null,gt=null,pt=null,Ht=null,Ee=null,Qe=null;return{setTest:function(le){U||(le?ot(n.STENCIL_TEST):Dt(n.STENCIL_TEST))},setMask:function(le){dt!==le&&!U&&(n.stencilMask(le),dt=le)},setFunc:function(le,zn,ui){(q!==le||Z!==zn||gt!==ui)&&(n.stencilFunc(le,zn,ui),q=le,Z=zn,gt=ui)},setOp:function(le,zn,ui){(pt!==le||Ht!==zn||Ee!==ui)&&(n.stencilOp(le,zn,ui),pt=le,Ht=zn,Ee=ui)},setLocked:function(le){U=le},setClear:function(le){Qe!==le&&(n.clearStencil(le),Qe=le)},reset:function(){U=!1,dt=null,q=null,Z=null,gt=null,pt=null,Ht=null,Ee=null,Qe=null}}}const a=new e,s=new i,o=new r,l=new WeakMap,c=new WeakMap;let h={},u={},d=new WeakMap,f=[],m=null,_=!1,g=null,p=null,b=null,x=null,v=null,E=null,T=null,C=new Xt(0,0,0),R=0,M=!1,y=null,D=null,z=null,O=null,H=null;const J=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let W=!1,it=0;const X=n.getParameter(n.VERSION);X.indexOf("WebGL")!==-1?(it=parseFloat(/^WebGL (\d)/.exec(X)[1]),W=it>=1):X.indexOf("OpenGL ES")!==-1&&(it=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),W=it>=2);let ht=null,bt={};const St=n.getParameter(n.SCISSOR_BOX),Gt=n.getParameter(n.VIEWPORT),ae=new Me().fromArray(St),$=new Me().fromArray(Gt);function at(U,dt,q,Z){const gt=new Uint8Array(4),pt=n.createTexture();n.bindTexture(U,pt),n.texParameteri(U,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(U,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ht=0;Ht<q;Ht++)U===n.TEXTURE_3D||U===n.TEXTURE_2D_ARRAY?n.texImage3D(dt,0,n.RGBA,1,1,Z,0,n.RGBA,n.UNSIGNED_BYTE,gt):n.texImage2D(dt+Ht,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,gt);return pt}const wt={};wt[n.TEXTURE_2D]=at(n.TEXTURE_2D,n.TEXTURE_2D,1),wt[n.TEXTURE_CUBE_MAP]=at(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),wt[n.TEXTURE_2D_ARRAY]=at(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),wt[n.TEXTURE_3D]=at(n.TEXTURE_3D,n.TEXTURE_3D,1,1),a.setClear(0,0,0,1),s.setClear(1),o.setClear(0),ot(n.DEPTH_TEST),s.setFunc(3),et(!1),xt(1),ot(n.CULL_FACE),L(0);function ot(U){h[U]!==!0&&(n.enable(U),h[U]=!0)}function Dt(U){h[U]!==!1&&(n.disable(U),h[U]=!1)}function zt(U,dt){return u[U]!==dt?(n.bindFramebuffer(U,dt),u[U]=dt,U===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=dt),U===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=dt),!0):!1}function kt(U,dt){let q=f,Z=!1;if(U){q=d.get(dt),q===void 0&&(q=[],d.set(dt,q));const gt=U.textures;if(q.length!==gt.length||q[0]!==n.COLOR_ATTACHMENT0){for(let pt=0,Ht=gt.length;pt<Ht;pt++)q[pt]=n.COLOR_ATTACHMENT0+pt;q.length=gt.length,Z=!0}}else q[0]!==n.BACK&&(q[0]=n.BACK,Z=!0);Z&&n.drawBuffers(q)}function Qt(U){return m!==U?(n.useProgram(U),m=U,!0):!1}const Q={100:n.FUNC_ADD,101:n.FUNC_SUBTRACT,102:n.FUNC_REVERSE_SUBTRACT};Q[103]=n.MIN,Q[104]=n.MAX;const rt={200:n.ZERO,201:n.ONE,202:n.SRC_COLOR,204:n.SRC_ALPHA,210:n.SRC_ALPHA_SATURATE,208:n.DST_COLOR,206:n.DST_ALPHA,203:n.ONE_MINUS_SRC_COLOR,205:n.ONE_MINUS_SRC_ALPHA,209:n.ONE_MINUS_DST_COLOR,207:n.ONE_MINUS_DST_ALPHA,211:n.CONSTANT_COLOR,212:n.ONE_MINUS_CONSTANT_COLOR,213:n.CONSTANT_ALPHA,214:n.ONE_MINUS_CONSTANT_ALPHA};function L(U,dt,q,Z,gt,pt,Ht,Ee,Qe,le){if(U===0){_===!0&&(Dt(n.BLEND),_=!1);return}if(_===!1&&(ot(n.BLEND),_=!0),U!==5){if(U!==g||le!==M){if((p!==100||v!==100)&&(n.blendEquation(n.FUNC_ADD),p=100,v=100),le)switch(U){case 1:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case 2:n.blendFunc(n.ONE,n.ONE);break;case 3:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case 4:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case 1:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case 2:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case 3:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case 4:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}b=null,x=null,E=null,T=null,C.set(0,0,0),R=0,g=U,M=le}return}gt=gt||dt,pt=pt||q,Ht=Ht||Z,(dt!==p||gt!==v)&&(n.blendEquationSeparate(Q[dt],Q[gt]),p=dt,v=gt),(q!==b||Z!==x||pt!==E||Ht!==T)&&(n.blendFuncSeparate(rt[q],rt[Z],rt[pt],rt[Ht]),b=q,x=Z,E=pt,T=Ht),(Ee.equals(C)===!1||Qe!==R)&&(n.blendColor(Ee.r,Ee.g,Ee.b,Qe),C.copy(Ee),R=Qe),g=U,M=!1}function Ct(U,dt){U.side===2?Dt(n.CULL_FACE):ot(n.CULL_FACE);let q=U.side===1;dt&&(q=!q),et(q),U.blending===1&&U.transparent===!1?L(0):L(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),s.setFunc(U.depthFunc),s.setTest(U.depthTest),s.setMask(U.depthWrite),a.setMask(U.colorWrite);const Z=U.stencilWrite;o.setTest(Z),Z&&(o.setMask(U.stencilWriteMask),o.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),o.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),Lt(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?ot(n.SAMPLE_ALPHA_TO_COVERAGE):Dt(n.SAMPLE_ALPHA_TO_COVERAGE)}function et(U){y!==U&&(U?n.frontFace(n.CW):n.frontFace(n.CCW),y=U)}function xt(U){U!==0?(ot(n.CULL_FACE),U!==D&&(U===1?n.cullFace(n.BACK):U===2?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Dt(n.CULL_FACE),D=U}function lt(U){U!==z&&(W&&n.lineWidth(U),z=U)}function Lt(U,dt,q){U?(ot(n.POLYGON_OFFSET_FILL),(O!==dt||H!==q)&&(n.polygonOffset(dt,q),O=dt,H=q)):Dt(n.POLYGON_OFFSET_FILL)}function _t(U){U?ot(n.SCISSOR_TEST):Dt(n.SCISSOR_TEST)}function A(U){U===void 0&&(U=n.TEXTURE0+J-1),ht!==U&&(n.activeTexture(U),ht=U)}function S(U,dt,q){q===void 0&&(ht===null?q=n.TEXTURE0+J-1:q=ht);let Z=bt[q];Z===void 0&&(Z={type:void 0,texture:void 0},bt[q]=Z),(Z.type!==U||Z.texture!==dt)&&(ht!==q&&(n.activeTexture(q),ht=q),n.bindTexture(U,dt||wt[U]),Z.type=U,Z.texture=dt)}function k(){const U=bt[ht];U!==void 0&&U.type!==void 0&&(n.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function j(){try{n.compressedTexImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function tt(){try{n.compressedTexImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Y(){try{n.texSubImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Et(){try{n.texSubImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ft(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function vt(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Kt(){try{n.texStorage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function nt(){try{n.texStorage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function yt(){try{n.texImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ft(){try{n.texImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ot(U){ae.equals(U)===!1&&(n.scissor(U.x,U.y,U.z,U.w),ae.copy(U))}function Mt(U){$.equals(U)===!1&&(n.viewport(U.x,U.y,U.z,U.w),$.copy(U))}function Zt(U,dt){let q=c.get(dt);q===void 0&&(q=new WeakMap,c.set(dt,q));let Z=q.get(U);Z===void 0&&(Z=n.getUniformBlockIndex(dt,U.name),q.set(U,Z))}function qt(U,dt){const Z=c.get(dt).get(U);l.get(dt)!==Z&&(n.uniformBlockBinding(dt,Z,U.__bindingPointIndex),l.set(dt,Z))}function fe(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),s.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},ht=null,bt={},u={},d=new WeakMap,f=[],m=null,_=!1,g=null,p=null,b=null,x=null,v=null,E=null,T=null,C=new Xt(0,0,0),R=0,M=!1,y=null,D=null,z=null,O=null,H=null,ae.set(0,0,n.canvas.width,n.canvas.height),$.set(0,0,n.canvas.width,n.canvas.height),a.reset(),s.reset(),o.reset()}return{buffers:{color:a,depth:s,stencil:o},enable:ot,disable:Dt,bindFramebuffer:zt,drawBuffers:kt,useProgram:Qt,setBlending:L,setMaterial:Ct,setFlipSided:et,setCullFace:xt,setLineWidth:lt,setPolygonOffset:Lt,setScissorTest:_t,activeTexture:A,bindTexture:S,unbindTexture:k,compressedTexImage2D:j,compressedTexImage3D:tt,texImage2D:yt,texImage3D:Ft,updateUBOMapping:Zt,uniformBlockBinding:qt,texStorage2D:Kt,texStorage3D:nt,texSubImage2D:Y,texSubImage3D:Et,compressedTexSubImage2D:ft,compressedTexSubImage3D:vt,scissor:Ot,viewport:Mt,reset:fe}}function cu(n,t,e,i){const r=Zb(i);switch(e){case 1021:return n*t;case 1024:return n*t;case 1025:return n*t*2;case 1028:return n*t/r.components*r.byteLength;case 1029:return n*t/r.components*r.byteLength;case 1030:return n*t*2/r.components*r.byteLength;case 1031:return n*t*2/r.components*r.byteLength;case 1022:return n*t*3/r.components*r.byteLength;case 1023:return n*t*4/r.components*r.byteLength;case 1033:return n*t*4/r.components*r.byteLength;case 33776:case 33777:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case 33778:case 33779:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case 35841:case 35843:return Math.max(n,16)*Math.max(t,8)/4;case 35840:case 35842:return Math.max(n,8)*Math.max(t,8)/2;case 36196:case 37492:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case 37496:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case 37808:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case 37809:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case 37810:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case 37811:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case 37812:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case 37813:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case 37814:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case 37815:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case 37816:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case 37817:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case 37818:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case 37819:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case 37820:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case 37821:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(n/4)*Math.ceil(t/4)*16;case 36283:case 36284:return Math.ceil(n/4)*Math.ceil(t/4)*8;case 36285:case 36286:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Zb(n){switch(n){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}function Qb(n,t,e,i,r,a,s){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ct,h=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(A,S){return f?new OffscreenCanvas(A,S):mo("canvas")}function _(A,S,k){let j=1;const tt=_t(A);if((tt.width>k||tt.height>k)&&(j=k/Math.max(tt.width,tt.height)),j<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const Y=Math.floor(j*tt.width),Et=Math.floor(j*tt.height);u===void 0&&(u=m(Y,Et));const ft=S?m(Y,Et):u;return ft.width=Y,ft.height=Et,ft.getContext("2d").drawImage(A,0,0,Y,Et),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+tt.width+"x"+tt.height+") to ("+Y+"x"+Et+")."),ft}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+tt.width+"x"+tt.height+")."),A;return A}function g(A){return A.generateMipmaps}function p(A){n.generateMipmap(A)}function b(A){return A.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?n.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function x(A,S,k,j,tt=!1){if(A!==null){if(n[A]!==void 0)return n[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let Y=S;if(S===n.RED&&(k===n.FLOAT&&(Y=n.R32F),k===n.HALF_FLOAT&&(Y=n.R16F),k===n.UNSIGNED_BYTE&&(Y=n.R8)),S===n.RED_INTEGER&&(k===n.UNSIGNED_BYTE&&(Y=n.R8UI),k===n.UNSIGNED_SHORT&&(Y=n.R16UI),k===n.UNSIGNED_INT&&(Y=n.R32UI),k===n.BYTE&&(Y=n.R8I),k===n.SHORT&&(Y=n.R16I),k===n.INT&&(Y=n.R32I)),S===n.RG&&(k===n.FLOAT&&(Y=n.RG32F),k===n.HALF_FLOAT&&(Y=n.RG16F),k===n.UNSIGNED_BYTE&&(Y=n.RG8)),S===n.RG_INTEGER&&(k===n.UNSIGNED_BYTE&&(Y=n.RG8UI),k===n.UNSIGNED_SHORT&&(Y=n.RG16UI),k===n.UNSIGNED_INT&&(Y=n.RG32UI),k===n.BYTE&&(Y=n.RG8I),k===n.SHORT&&(Y=n.RG16I),k===n.INT&&(Y=n.RG32I)),S===n.RGB_INTEGER&&(k===n.UNSIGNED_BYTE&&(Y=n.RGB8UI),k===n.UNSIGNED_SHORT&&(Y=n.RGB16UI),k===n.UNSIGNED_INT&&(Y=n.RGB32UI),k===n.BYTE&&(Y=n.RGB8I),k===n.SHORT&&(Y=n.RGB16I),k===n.INT&&(Y=n.RGB32I)),S===n.RGBA_INTEGER&&(k===n.UNSIGNED_BYTE&&(Y=n.RGBA8UI),k===n.UNSIGNED_SHORT&&(Y=n.RGBA16UI),k===n.UNSIGNED_INT&&(Y=n.RGBA32UI),k===n.BYTE&&(Y=n.RGBA8I),k===n.SHORT&&(Y=n.RGBA16I),k===n.INT&&(Y=n.RGBA32I)),S===n.RGB&&k===n.UNSIGNED_INT_5_9_9_9_REV&&(Y=n.RGB9_E5),S===n.RGBA){const Et=tt?Do:te.getTransfer(j);k===n.FLOAT&&(Y=n.RGBA32F),k===n.HALF_FLOAT&&(Y=n.RGBA16F),k===n.UNSIGNED_BYTE&&(Y=Et===he?n.SRGB8_ALPHA8:n.RGBA8),k===n.UNSIGNED_SHORT_4_4_4_4&&(Y=n.RGBA4),k===n.UNSIGNED_SHORT_5_5_5_1&&(Y=n.RGB5_A1)}return(Y===n.R16F||Y===n.R32F||Y===n.RG16F||Y===n.RG32F||Y===n.RGBA16F||Y===n.RGBA32F)&&t.get("EXT_color_buffer_float"),Y}function v(A,S){let k;return A?S===null||S===1014||S===1020?k=n.DEPTH24_STENCIL8:S===1015?k=n.DEPTH32F_STENCIL8:S===1012&&(k=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===1014||S===1020?k=n.DEPTH_COMPONENT24:S===1015?k=n.DEPTH_COMPONENT32F:S===1012&&(k=n.DEPTH_COMPONENT16),k}function E(A,S){return g(A)===!0||A.isFramebufferTexture&&A.minFilter!==1003&&A.minFilter!==1006?Math.log2(Math.max(S.width,S.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?S.mipmaps.length:1}function T(A){const S=A.target;S.removeEventListener("dispose",T),R(S),S.isVideoTexture&&h.delete(S)}function C(A){const S=A.target;S.removeEventListener("dispose",C),y(S)}function R(A){const S=i.get(A);if(S.__webglInit===void 0)return;const k=A.source,j=d.get(k);if(j){const tt=j[S.__cacheKey];tt.usedTimes--,tt.usedTimes===0&&M(A),Object.keys(j).length===0&&d.delete(k)}i.remove(A)}function M(A){const S=i.get(A);n.deleteTexture(S.__webglTexture);const k=A.source,j=d.get(k);delete j[S.__cacheKey],s.memory.textures--}function y(A){const S=i.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),i.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(S.__webglFramebuffer[j]))for(let tt=0;tt<S.__webglFramebuffer[j].length;tt++)n.deleteFramebuffer(S.__webglFramebuffer[j][tt]);else n.deleteFramebuffer(S.__webglFramebuffer[j]);S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer[j])}else{if(Array.isArray(S.__webglFramebuffer))for(let j=0;j<S.__webglFramebuffer.length;j++)n.deleteFramebuffer(S.__webglFramebuffer[j]);else n.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&n.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let j=0;j<S.__webglColorRenderbuffer.length;j++)S.__webglColorRenderbuffer[j]&&n.deleteRenderbuffer(S.__webglColorRenderbuffer[j]);S.__webglDepthRenderbuffer&&n.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const k=A.textures;for(let j=0,tt=k.length;j<tt;j++){const Y=i.get(k[j]);Y.__webglTexture&&(n.deleteTexture(Y.__webglTexture),s.memory.textures--),i.remove(k[j])}i.remove(A)}let D=0;function z(){D=0}function O(){const A=D;return A>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+r.maxTextures),D+=1,A}function H(A){const S=[];return S.push(A.wrapS),S.push(A.wrapT),S.push(A.wrapR||0),S.push(A.magFilter),S.push(A.minFilter),S.push(A.anisotropy),S.push(A.internalFormat),S.push(A.format),S.push(A.type),S.push(A.generateMipmaps),S.push(A.premultiplyAlpha),S.push(A.flipY),S.push(A.unpackAlignment),S.push(A.colorSpace),S.join()}function J(A,S){const k=i.get(A);if(A.isVideoTexture&&lt(A),A.isRenderTargetTexture===!1&&A.version>0&&k.__version!==A.version){const j=A.image;if(j===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(j.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{$(k,A,S);return}}e.bindTexture(n.TEXTURE_2D,k.__webglTexture,n.TEXTURE0+S)}function W(A,S){const k=i.get(A);if(A.version>0&&k.__version!==A.version){$(k,A,S);return}e.bindTexture(n.TEXTURE_2D_ARRAY,k.__webglTexture,n.TEXTURE0+S)}function it(A,S){const k=i.get(A);if(A.version>0&&k.__version!==A.version){$(k,A,S);return}e.bindTexture(n.TEXTURE_3D,k.__webglTexture,n.TEXTURE0+S)}function X(A,S){const k=i.get(A);if(A.version>0&&k.__version!==A.version){at(k,A,S);return}e.bindTexture(n.TEXTURE_CUBE_MAP,k.__webglTexture,n.TEXTURE0+S)}const ht={1e3:n.REPEAT,1001:n.CLAMP_TO_EDGE,1002:n.MIRRORED_REPEAT},bt={1003:n.NEAREST,1004:n.NEAREST_MIPMAP_NEAREST,1005:n.NEAREST_MIPMAP_LINEAR,1006:n.LINEAR,1007:n.LINEAR_MIPMAP_NEAREST,1008:n.LINEAR_MIPMAP_LINEAR},St={512:n.NEVER,519:n.ALWAYS,513:n.LESS,515:n.LEQUAL,514:n.EQUAL,518:n.GEQUAL,516:n.GREATER,517:n.NOTEQUAL};function Gt(A,S){if(S.type===1015&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===1006||S.magFilter===1007||S.magFilter===1005||S.magFilter===1008||S.minFilter===1006||S.minFilter===1007||S.minFilter===1005||S.minFilter===1008)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(A,n.TEXTURE_WRAP_S,ht[S.wrapS]),n.texParameteri(A,n.TEXTURE_WRAP_T,ht[S.wrapT]),(A===n.TEXTURE_3D||A===n.TEXTURE_2D_ARRAY)&&n.texParameteri(A,n.TEXTURE_WRAP_R,ht[S.wrapR]),n.texParameteri(A,n.TEXTURE_MAG_FILTER,bt[S.magFilter]),n.texParameteri(A,n.TEXTURE_MIN_FILTER,bt[S.minFilter]),S.compareFunction&&(n.texParameteri(A,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(A,n.TEXTURE_COMPARE_FUNC,St[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===1003||S.minFilter!==1005&&S.minFilter!==1008||S.type===1015&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){const k=t.get("EXT_texture_filter_anisotropic");n.texParameterf(A,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,r.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function ae(A,S){let k=!1;A.__webglInit===void 0&&(A.__webglInit=!0,S.addEventListener("dispose",T));const j=S.source;let tt=d.get(j);tt===void 0&&(tt={},d.set(j,tt));const Y=H(S);if(Y!==A.__cacheKey){tt[Y]===void 0&&(tt[Y]={texture:n.createTexture(),usedTimes:0},s.memory.textures++,k=!0),tt[Y].usedTimes++;const Et=tt[A.__cacheKey];Et!==void 0&&(tt[A.__cacheKey].usedTimes--,Et.usedTimes===0&&M(S)),A.__cacheKey=Y,A.__webglTexture=tt[Y].texture}return k}function $(A,S,k){let j=n.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(j=n.TEXTURE_2D_ARRAY),S.isData3DTexture&&(j=n.TEXTURE_3D);const tt=ae(A,S),Y=S.source;e.bindTexture(j,A.__webglTexture,n.TEXTURE0+k);const Et=i.get(Y);if(Y.version!==Et.__version||tt===!0){e.activeTexture(n.TEXTURE0+k);const ft=te.getPrimaries(te.workingColorSpace),vt=S.colorSpace===Gi?null:te.getPrimaries(S.colorSpace),Kt=S.colorSpace===Gi||ft===vt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Kt);let nt=_(S.image,!1,r.maxTextureSize);nt=Lt(S,nt);const yt=a.convert(S.format,S.colorSpace),Ft=a.convert(S.type);let Ot=x(S.internalFormat,yt,Ft,S.colorSpace,S.isVideoTexture);Gt(j,S);let Mt;const Zt=S.mipmaps,qt=S.isVideoTexture!==!0,fe=Et.__version===void 0||tt===!0,U=Y.dataReady,dt=E(S,nt);if(S.isDepthTexture)Ot=v(S.format===1027,S.type),fe&&(qt?e.texStorage2D(n.TEXTURE_2D,1,Ot,nt.width,nt.height):e.texImage2D(n.TEXTURE_2D,0,Ot,nt.width,nt.height,0,yt,Ft,null));else if(S.isDataTexture)if(Zt.length>0){qt&&fe&&e.texStorage2D(n.TEXTURE_2D,dt,Ot,Zt[0].width,Zt[0].height);for(let q=0,Z=Zt.length;q<Z;q++)Mt=Zt[q],qt?U&&e.texSubImage2D(n.TEXTURE_2D,q,0,0,Mt.width,Mt.height,yt,Ft,Mt.data):e.texImage2D(n.TEXTURE_2D,q,Ot,Mt.width,Mt.height,0,yt,Ft,Mt.data);S.generateMipmaps=!1}else qt?(fe&&e.texStorage2D(n.TEXTURE_2D,dt,Ot,nt.width,nt.height),U&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,nt.width,nt.height,yt,Ft,nt.data)):e.texImage2D(n.TEXTURE_2D,0,Ot,nt.width,nt.height,0,yt,Ft,nt.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){qt&&fe&&e.texStorage3D(n.TEXTURE_2D_ARRAY,dt,Ot,Zt[0].width,Zt[0].height,nt.depth);for(let q=0,Z=Zt.length;q<Z;q++)if(Mt=Zt[q],S.format!==1023)if(yt!==null)if(qt){if(U)if(S.layerUpdates.size>0){const gt=cu(Mt.width,Mt.height,S.format,S.type);for(const pt of S.layerUpdates){const Ht=Mt.data.subarray(pt*gt/Mt.data.BYTES_PER_ELEMENT,(pt+1)*gt/Mt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,q,0,0,pt,Mt.width,Mt.height,1,yt,Ht)}S.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,q,0,0,0,Mt.width,Mt.height,nt.depth,yt,Mt.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,q,Ot,Mt.width,Mt.height,nt.depth,0,Mt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else qt?U&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,q,0,0,0,Mt.width,Mt.height,nt.depth,yt,Ft,Mt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,q,Ot,Mt.width,Mt.height,nt.depth,0,yt,Ft,Mt.data)}else{qt&&fe&&e.texStorage2D(n.TEXTURE_2D,dt,Ot,Zt[0].width,Zt[0].height);for(let q=0,Z=Zt.length;q<Z;q++)Mt=Zt[q],S.format!==1023?yt!==null?qt?U&&e.compressedTexSubImage2D(n.TEXTURE_2D,q,0,0,Mt.width,Mt.height,yt,Mt.data):e.compressedTexImage2D(n.TEXTURE_2D,q,Ot,Mt.width,Mt.height,0,Mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):qt?U&&e.texSubImage2D(n.TEXTURE_2D,q,0,0,Mt.width,Mt.height,yt,Ft,Mt.data):e.texImage2D(n.TEXTURE_2D,q,Ot,Mt.width,Mt.height,0,yt,Ft,Mt.data)}else if(S.isDataArrayTexture)if(qt){if(fe&&e.texStorage3D(n.TEXTURE_2D_ARRAY,dt,Ot,nt.width,nt.height,nt.depth),U)if(S.layerUpdates.size>0){const q=cu(nt.width,nt.height,S.format,S.type);for(const Z of S.layerUpdates){const gt=nt.data.subarray(Z*q/nt.data.BYTES_PER_ELEMENT,(Z+1)*q/nt.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Z,nt.width,nt.height,1,yt,Ft,gt)}S.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,nt.width,nt.height,nt.depth,yt,Ft,nt.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Ot,nt.width,nt.height,nt.depth,0,yt,Ft,nt.data);else if(S.isData3DTexture)qt?(fe&&e.texStorage3D(n.TEXTURE_3D,dt,Ot,nt.width,nt.height,nt.depth),U&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,nt.width,nt.height,nt.depth,yt,Ft,nt.data)):e.texImage3D(n.TEXTURE_3D,0,Ot,nt.width,nt.height,nt.depth,0,yt,Ft,nt.data);else if(S.isFramebufferTexture){if(fe)if(qt)e.texStorage2D(n.TEXTURE_2D,dt,Ot,nt.width,nt.height);else{let q=nt.width,Z=nt.height;for(let gt=0;gt<dt;gt++)e.texImage2D(n.TEXTURE_2D,gt,Ot,q,Z,0,yt,Ft,null),q>>=1,Z>>=1}}else if(Zt.length>0){if(qt&&fe){const q=_t(Zt[0]);e.texStorage2D(n.TEXTURE_2D,dt,Ot,q.width,q.height)}for(let q=0,Z=Zt.length;q<Z;q++)Mt=Zt[q],qt?U&&e.texSubImage2D(n.TEXTURE_2D,q,0,0,yt,Ft,Mt):e.texImage2D(n.TEXTURE_2D,q,Ot,yt,Ft,Mt);S.generateMipmaps=!1}else if(qt){if(fe){const q=_t(nt);e.texStorage2D(n.TEXTURE_2D,dt,Ot,q.width,q.height)}U&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,yt,Ft,nt)}else e.texImage2D(n.TEXTURE_2D,0,Ot,yt,Ft,nt);g(S)&&p(j),Et.__version=Y.version,S.onUpdate&&S.onUpdate(S)}A.__version=S.version}function at(A,S,k){if(S.image.length!==6)return;const j=ae(A,S),tt=S.source;e.bindTexture(n.TEXTURE_CUBE_MAP,A.__webglTexture,n.TEXTURE0+k);const Y=i.get(tt);if(tt.version!==Y.__version||j===!0){e.activeTexture(n.TEXTURE0+k);const Et=te.getPrimaries(te.workingColorSpace),ft=S.colorSpace===Gi?null:te.getPrimaries(S.colorSpace),vt=S.colorSpace===Gi||Et===ft?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,vt);const Kt=S.isCompressedTexture||S.image[0].isCompressedTexture,nt=S.image[0]&&S.image[0].isDataTexture,yt=[];for(let Z=0;Z<6;Z++)!Kt&&!nt?yt[Z]=_(S.image[Z],!0,r.maxCubemapSize):yt[Z]=nt?S.image[Z].image:S.image[Z],yt[Z]=Lt(S,yt[Z]);const Ft=yt[0],Ot=a.convert(S.format,S.colorSpace),Mt=a.convert(S.type),Zt=x(S.internalFormat,Ot,Mt,S.colorSpace),qt=S.isVideoTexture!==!0,fe=Y.__version===void 0||j===!0,U=tt.dataReady;let dt=E(S,Ft);Gt(n.TEXTURE_CUBE_MAP,S);let q;if(Kt){qt&&fe&&e.texStorage2D(n.TEXTURE_CUBE_MAP,dt,Zt,Ft.width,Ft.height);for(let Z=0;Z<6;Z++){q=yt[Z].mipmaps;for(let gt=0;gt<q.length;gt++){const pt=q[gt];S.format!==1023?Ot!==null?qt?U&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,gt,0,0,pt.width,pt.height,Ot,pt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,gt,Zt,pt.width,pt.height,0,pt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):qt?U&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,gt,0,0,pt.width,pt.height,Ot,Mt,pt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,gt,Zt,pt.width,pt.height,0,Ot,Mt,pt.data)}}}else{if(q=S.mipmaps,qt&&fe){q.length>0&&dt++;const Z=_t(yt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,dt,Zt,Z.width,Z.height)}for(let Z=0;Z<6;Z++)if(nt){qt?U&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,0,0,yt[Z].width,yt[Z].height,Ot,Mt,yt[Z].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,Zt,yt[Z].width,yt[Z].height,0,Ot,Mt,yt[Z].data);for(let gt=0;gt<q.length;gt++){const Ht=q[gt].image[Z].image;qt?U&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,gt+1,0,0,Ht.width,Ht.height,Ot,Mt,Ht.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,gt+1,Zt,Ht.width,Ht.height,0,Ot,Mt,Ht.data)}}else{qt?U&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,0,0,Ot,Mt,yt[Z]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,Zt,Ot,Mt,yt[Z]);for(let gt=0;gt<q.length;gt++){const pt=q[gt];qt?U&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,gt+1,0,0,Ot,Mt,pt.image[Z]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,gt+1,Zt,Ot,Mt,pt.image[Z])}}}g(S)&&p(n.TEXTURE_CUBE_MAP),Y.__version=tt.version,S.onUpdate&&S.onUpdate(S)}A.__version=S.version}function wt(A,S,k,j,tt,Y){const Et=a.convert(k.format,k.colorSpace),ft=a.convert(k.type),vt=x(k.internalFormat,Et,ft,k.colorSpace),Kt=i.get(S),nt=i.get(k);if(nt.__renderTarget=S,!Kt.__hasExternalTextures){const yt=Math.max(1,S.width>>Y),Ft=Math.max(1,S.height>>Y);tt===n.TEXTURE_3D||tt===n.TEXTURE_2D_ARRAY?e.texImage3D(tt,Y,vt,yt,Ft,S.depth,0,Et,ft,null):e.texImage2D(tt,Y,vt,yt,Ft,0,Et,ft,null)}e.bindFramebuffer(n.FRAMEBUFFER,A),xt(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,j,tt,nt.__webglTexture,0,et(S)):(tt===n.TEXTURE_2D||tt>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&tt<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,j,tt,nt.__webglTexture,Y),e.bindFramebuffer(n.FRAMEBUFFER,null)}function ot(A,S,k){if(n.bindRenderbuffer(n.RENDERBUFFER,A),S.depthBuffer){const j=S.depthTexture,tt=j&&j.isDepthTexture?j.type:null,Y=v(S.stencilBuffer,tt),Et=S.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ft=et(S);xt(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ft,Y,S.width,S.height):k?n.renderbufferStorageMultisample(n.RENDERBUFFER,ft,Y,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,Y,S.width,S.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Et,n.RENDERBUFFER,A)}else{const j=S.textures;for(let tt=0;tt<j.length;tt++){const Y=j[tt],Et=a.convert(Y.format,Y.colorSpace),ft=a.convert(Y.type),vt=x(Y.internalFormat,Et,ft,Y.colorSpace),Kt=et(S);k&&xt(S)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Kt,vt,S.width,S.height):xt(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Kt,vt,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,vt,S.width,S.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Dt(A,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,A),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const j=i.get(S.depthTexture);j.__renderTarget=S,(!j.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),J(S.depthTexture,0);const tt=j.__webglTexture,Y=et(S);if(S.depthTexture.format===1026)xt(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,tt,0,Y):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,tt,0);else if(S.depthTexture.format===1027)xt(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,tt,0,Y):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,tt,0);else throw new Error("Unknown depthTexture format")}function zt(A){const S=i.get(A),k=A.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==A.depthTexture){const j=A.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),j){const tt=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,j.removeEventListener("dispose",tt)};j.addEventListener("dispose",tt),S.__depthDisposeCallback=tt}S.__boundDepthTexture=j}if(A.depthTexture&&!S.__autoAllocateDepthBuffer){if(k)throw new Error("target.depthTexture not supported in Cube render targets");Dt(S.__webglFramebuffer,A)}else if(k){S.__webglDepthbuffer=[];for(let j=0;j<6;j++)if(e.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[j]),S.__webglDepthbuffer[j]===void 0)S.__webglDepthbuffer[j]=n.createRenderbuffer(),ot(S.__webglDepthbuffer[j],A,!1);else{const tt=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Y=S.__webglDepthbuffer[j];n.bindRenderbuffer(n.RENDERBUFFER,Y),n.framebufferRenderbuffer(n.FRAMEBUFFER,tt,n.RENDERBUFFER,Y)}}else if(e.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=n.createRenderbuffer(),ot(S.__webglDepthbuffer,A,!1);else{const j=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,tt=S.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,tt),n.framebufferRenderbuffer(n.FRAMEBUFFER,j,n.RENDERBUFFER,tt)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function kt(A,S,k){const j=i.get(A);S!==void 0&&wt(j.__webglFramebuffer,A,A.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),k!==void 0&&zt(A)}function Qt(A){const S=A.texture,k=i.get(A),j=i.get(S);A.addEventListener("dispose",C);const tt=A.textures,Y=A.isWebGLCubeRenderTarget===!0,Et=tt.length>1;if(Et||(j.__webglTexture===void 0&&(j.__webglTexture=n.createTexture()),j.__version=S.version,s.memory.textures++),Y){k.__webglFramebuffer=[];for(let ft=0;ft<6;ft++)if(S.mipmaps&&S.mipmaps.length>0){k.__webglFramebuffer[ft]=[];for(let vt=0;vt<S.mipmaps.length;vt++)k.__webglFramebuffer[ft][vt]=n.createFramebuffer()}else k.__webglFramebuffer[ft]=n.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){k.__webglFramebuffer=[];for(let ft=0;ft<S.mipmaps.length;ft++)k.__webglFramebuffer[ft]=n.createFramebuffer()}else k.__webglFramebuffer=n.createFramebuffer();if(Et)for(let ft=0,vt=tt.length;ft<vt;ft++){const Kt=i.get(tt[ft]);Kt.__webglTexture===void 0&&(Kt.__webglTexture=n.createTexture(),s.memory.textures++)}if(A.samples>0&&xt(A)===!1){k.__webglMultisampledFramebuffer=n.createFramebuffer(),k.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let ft=0;ft<tt.length;ft++){const vt=tt[ft];k.__webglColorRenderbuffer[ft]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,k.__webglColorRenderbuffer[ft]);const Kt=a.convert(vt.format,vt.colorSpace),nt=a.convert(vt.type),yt=x(vt.internalFormat,Kt,nt,vt.colorSpace,A.isXRRenderTarget===!0),Ft=et(A);n.renderbufferStorageMultisample(n.RENDERBUFFER,Ft,yt,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ft,n.RENDERBUFFER,k.__webglColorRenderbuffer[ft])}n.bindRenderbuffer(n.RENDERBUFFER,null),A.depthBuffer&&(k.__webglDepthRenderbuffer=n.createRenderbuffer(),ot(k.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Y){e.bindTexture(n.TEXTURE_CUBE_MAP,j.__webglTexture),Gt(n.TEXTURE_CUBE_MAP,S);for(let ft=0;ft<6;ft++)if(S.mipmaps&&S.mipmaps.length>0)for(let vt=0;vt<S.mipmaps.length;vt++)wt(k.__webglFramebuffer[ft][vt],A,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,vt);else wt(k.__webglFramebuffer[ft],A,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0);g(S)&&p(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Et){for(let ft=0,vt=tt.length;ft<vt;ft++){const Kt=tt[ft],nt=i.get(Kt);e.bindTexture(n.TEXTURE_2D,nt.__webglTexture),Gt(n.TEXTURE_2D,Kt),wt(k.__webglFramebuffer,A,Kt,n.COLOR_ATTACHMENT0+ft,n.TEXTURE_2D,0),g(Kt)&&p(n.TEXTURE_2D)}e.unbindTexture()}else{let ft=n.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(ft=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(ft,j.__webglTexture),Gt(ft,S),S.mipmaps&&S.mipmaps.length>0)for(let vt=0;vt<S.mipmaps.length;vt++)wt(k.__webglFramebuffer[vt],A,S,n.COLOR_ATTACHMENT0,ft,vt);else wt(k.__webglFramebuffer,A,S,n.COLOR_ATTACHMENT0,ft,0);g(S)&&p(ft),e.unbindTexture()}A.depthBuffer&&zt(A)}function Q(A){const S=A.textures;for(let k=0,j=S.length;k<j;k++){const tt=S[k];if(g(tt)){const Y=b(A),Et=i.get(tt).__webglTexture;e.bindTexture(Y,Et),p(Y),e.unbindTexture()}}}const rt=[],L=[];function Ct(A){if(A.samples>0){if(xt(A)===!1){const S=A.textures,k=A.width,j=A.height;let tt=n.COLOR_BUFFER_BIT;const Y=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Et=i.get(A),ft=S.length>1;if(ft)for(let vt=0;vt<S.length;vt++)e.bindFramebuffer(n.FRAMEBUFFER,Et.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+vt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,Et.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+vt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,Et.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Et.__webglFramebuffer);for(let vt=0;vt<S.length;vt++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(tt|=n.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(tt|=n.STENCIL_BUFFER_BIT)),ft){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Et.__webglColorRenderbuffer[vt]);const Kt=i.get(S[vt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Kt,0)}n.blitFramebuffer(0,0,k,j,0,0,k,j,tt,n.NEAREST),l===!0&&(rt.length=0,L.length=0,rt.push(n.COLOR_ATTACHMENT0+vt),A.depthBuffer&&A.resolveDepthBuffer===!1&&(rt.push(Y),L.push(Y),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,L)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,rt))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),ft)for(let vt=0;vt<S.length;vt++){e.bindFramebuffer(n.FRAMEBUFFER,Et.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+vt,n.RENDERBUFFER,Et.__webglColorRenderbuffer[vt]);const Kt=i.get(S[vt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,Et.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+vt,n.TEXTURE_2D,Kt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Et.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){const S=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[S])}}}function et(A){return Math.min(r.maxSamples,A.samples)}function xt(A){const S=i.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function lt(A){const S=s.render.frame;h.get(A)!==S&&(h.set(A,S),A.update())}function Lt(A,S){const k=A.colorSpace,j=A.format,tt=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||k!==xa&&k!==Gi&&(te.getTransfer(k)===he?(j!==1023||tt!==1009)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",k)),S}function _t(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=O,this.resetTextureUnits=z,this.setTexture2D=J,this.setTexture2DArray=W,this.setTexture3D=it,this.setTextureCube=X,this.rebindTextures=kt,this.setupRenderTarget=Qt,this.updateRenderTargetMipmap=Q,this.updateMultisampleRenderTarget=Ct,this.setupDepthRenderbuffer=zt,this.setupFrameBufferTexture=wt,this.useMultisampledRTT=xt}function t_(n,t){function e(i,r=Gi){let a;const s=te.getTransfer(r);if(i===1009)return n.UNSIGNED_BYTE;if(i===1017)return n.UNSIGNED_SHORT_4_4_4_4;if(i===1018)return n.UNSIGNED_SHORT_5_5_5_1;if(i===35902)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===1010)return n.BYTE;if(i===1011)return n.SHORT;if(i===1012)return n.UNSIGNED_SHORT;if(i===1013)return n.INT;if(i===1014)return n.UNSIGNED_INT;if(i===1015)return n.FLOAT;if(i===1016)return n.HALF_FLOAT;if(i===1021)return n.ALPHA;if(i===1022)return n.RGB;if(i===1023)return n.RGBA;if(i===1024)return n.LUMINANCE;if(i===1025)return n.LUMINANCE_ALPHA;if(i===1026)return n.DEPTH_COMPONENT;if(i===1027)return n.DEPTH_STENCIL;if(i===1028)return n.RED;if(i===1029)return n.RED_INTEGER;if(i===1030)return n.RG;if(i===1031)return n.RG_INTEGER;if(i===1033)return n.RGBA_INTEGER;if(i===33776||i===33777||i===33778||i===33779)if(s===he)if(a=t.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(i===33776)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===33777)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===33778)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===33779)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=t.get("WEBGL_compressed_texture_s3tc"),a!==null){if(i===33776)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===33777)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===33778)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===33779)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===35840||i===35841||i===35842||i===35843)if(a=t.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(i===35840)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===35841)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===35842)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===35843)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===36196||i===37492||i===37496)if(a=t.get("WEBGL_compressed_texture_etc"),a!==null){if(i===36196||i===37492)return s===he?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(i===37496)return s===he?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===37808||i===37809||i===37810||i===37811||i===37812||i===37813||i===37814||i===37815||i===37816||i===37817||i===37818||i===37819||i===37820||i===37821)if(a=t.get("WEBGL_compressed_texture_astc"),a!==null){if(i===37808)return s===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===37809)return s===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===37810)return s===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===37811)return s===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===37812)return s===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===37813)return s===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===37814)return s===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===37815)return s===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===37816)return s===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===37817)return s===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===37818)return s===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===37819)return s===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===37820)return s===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===37821)return s===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===36492||i===36494||i===36495)if(a=t.get("EXT_texture_compression_bptc"),a!==null){if(i===36492)return s===he?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===36494)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===36495)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===36283||i===36284||i===36285||i===36286)if(a=t.get("EXT_texture_compression_rgtc"),a!==null){if(i===36492)return a.COMPRESSED_RED_RGTC1_EXT;if(i===36284)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===36285)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===36286)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===1020?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}class e_ extends Un{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class Wa extends je{constructor(){super(),this.isGroup=!0,this.type="Group"}}const n_={type:"move"};class Rl{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Wa,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Wa,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Wa,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let r=null,a=null,s=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){s=!0;for(const _ of t.hand.values()){const g=e.getJointPose(_,i),p=this._getHandJoint(c,_);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,m=.005;c.inputState.pinching&&d>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(a=e.getPose(t.gripSpace,i),a!==null&&(l.matrix.fromArray(a.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,a.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(a.linearVelocity)):l.hasLinearVelocity=!1,a.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(a.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(r=e.getPose(t.targetRaySpace,i),r===null&&a!==null&&(r=a),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(n_)))}return o!==null&&(o.visible=r!==null),l!==null&&(l.visible=a!==null),c!==null&&(c.visible=s!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new Wa;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}const i_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,r_=`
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

}`;class a_{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,i){if(this.texture===null){const r=new cn,a=t.properties.get(r);a.__webglTexture=e.texture,(e.depthNear!=i.depthNear||e.depthFar!=i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=r}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new On({vertexShader:i_,fragmentShader:r_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Pe(new Sa(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class s_ extends ya{constructor(t,e){super();const i=this;let r=null,a=1,s=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,m=null;const _=new a_,g=e.getContextAttributes();let p=null,b=null;const x=[],v=[],E=new ct;let T=null;const C=new Un;C.viewport=new Me;const R=new Un;R.viewport=new Me;const M=[C,R],y=new e_;let D=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let at=x[$];return at===void 0&&(at=new Rl,x[$]=at),at.getTargetRaySpace()},this.getControllerGrip=function($){let at=x[$];return at===void 0&&(at=new Rl,x[$]=at),at.getGripSpace()},this.getHand=function($){let at=x[$];return at===void 0&&(at=new Rl,x[$]=at),at.getHandSpace()};function O($){const at=v.indexOf($.inputSource);if(at===-1)return;const wt=x[at];wt!==void 0&&(wt.update($.inputSource,$.frame,c||s),wt.dispatchEvent({type:$.type,data:$.inputSource}))}function H(){r.removeEventListener("select",O),r.removeEventListener("selectstart",O),r.removeEventListener("selectend",O),r.removeEventListener("squeeze",O),r.removeEventListener("squeezestart",O),r.removeEventListener("squeezeend",O),r.removeEventListener("end",H),r.removeEventListener("inputsourceschange",J);for(let $=0;$<x.length;$++){const at=v[$];at!==null&&(v[$]=null,x[$].disconnect(at))}D=null,z=null,_.reset(),t.setRenderTarget(p),f=null,d=null,u=null,r=null,b=null,ae.stop(),i.isPresenting=!1,t.setPixelRatio(T),t.setSize(E.width,E.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){a=$,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){o=$,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||s},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function($){if(r=$,r!==null){if(p=t.getRenderTarget(),r.addEventListener("select",O),r.addEventListener("selectstart",O),r.addEventListener("selectend",O),r.addEventListener("squeeze",O),r.addEventListener("squeezestart",O),r.addEventListener("squeezeend",O),r.addEventListener("end",H),r.addEventListener("inputsourceschange",J),g.xrCompatible!==!0&&await e.makeXRCompatible(),T=t.getPixelRatio(),t.getSize(E),r.renderState.layers===void 0){const at={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:a};f=new XRWebGLLayer(r,e,at),r.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new xr(f.framebufferWidth,f.framebufferHeight,{format:1023,type:1009,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let at=null,wt=null,ot=null;g.depth&&(ot=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,at=g.stencil?1027:1026,wt=g.stencil?1020:1014);const Dt={colorFormat:e.RGBA8,depthFormat:ot,scaleFactor:a};u=new XRWebGLBinding(r,e),d=u.createProjectionLayer(Dt),r.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),b=new xr(d.textureWidth,d.textureHeight,{format:1023,type:1009,depthTexture:new gf(d.textureWidth,d.textureHeight,wt,void 0,void 0,void 0,void 0,void 0,void 0,at),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,s=await r.requestReferenceSpace(o),ae.setContext(r),ae.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function J($){for(let at=0;at<$.removed.length;at++){const wt=$.removed[at],ot=v.indexOf(wt);ot>=0&&(v[ot]=null,x[ot].disconnect(wt))}for(let at=0;at<$.added.length;at++){const wt=$.added[at];let ot=v.indexOf(wt);if(ot===-1){for(let zt=0;zt<x.length;zt++)if(zt>=v.length){v.push(wt),ot=zt;break}else if(v[zt]===null){v[zt]=wt,ot=zt;break}if(ot===-1)break}const Dt=x[ot];Dt&&Dt.connect(wt)}}const W=new F,it=new F;function X($,at,wt){W.setFromMatrixPosition(at.matrixWorld),it.setFromMatrixPosition(wt.matrixWorld);const ot=W.distanceTo(it),Dt=at.projectionMatrix.elements,zt=wt.projectionMatrix.elements,kt=Dt[14]/(Dt[10]-1),Qt=Dt[14]/(Dt[10]+1),Q=(Dt[9]+1)/Dt[5],rt=(Dt[9]-1)/Dt[5],L=(Dt[8]-1)/Dt[0],Ct=(zt[8]+1)/zt[0],et=kt*L,xt=kt*Ct,lt=ot/(-L+Ct),Lt=lt*-L;if(at.matrixWorld.decompose($.position,$.quaternion,$.scale),$.translateX(Lt),$.translateZ(lt),$.matrixWorld.compose($.position,$.quaternion,$.scale),$.matrixWorldInverse.copy($.matrixWorld).invert(),Dt[10]===-1)$.projectionMatrix.copy(at.projectionMatrix),$.projectionMatrixInverse.copy(at.projectionMatrixInverse);else{const _t=kt+lt,A=Qt+lt,S=et-Lt,k=xt+(ot-Lt),j=Q*Qt/A*_t,tt=rt*Qt/A*_t;$.projectionMatrix.makePerspective(S,k,j,tt,_t,A),$.projectionMatrixInverse.copy($.projectionMatrix).invert()}}function ht($,at){at===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(at.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(r===null)return;let at=$.near,wt=$.far;_.texture!==null&&(_.depthNear>0&&(at=_.depthNear),_.depthFar>0&&(wt=_.depthFar)),y.near=R.near=C.near=at,y.far=R.far=C.far=wt,(D!==y.near||z!==y.far)&&(r.updateRenderState({depthNear:y.near,depthFar:y.far}),D=y.near,z=y.far),C.layers.mask=$.layers.mask|2,R.layers.mask=$.layers.mask|4,y.layers.mask=C.layers.mask|R.layers.mask;const ot=$.parent,Dt=y.cameras;ht(y,ot);for(let zt=0;zt<Dt.length;zt++)ht(Dt[zt],ot);Dt.length===2?X(y,C,R):y.projectionMatrix.copy(C.projectionMatrix),bt($,y,ot)};function bt($,at,wt){wt===null?$.matrix.copy(at.matrixWorld):($.matrix.copy(wt.matrixWorld),$.matrix.invert(),$.matrix.multiply(at.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(at.projectionMatrix),$.projectionMatrixInverse.copy(at.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=Jl*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function($){l=$,d!==null&&(d.fixedFoveation=$),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=$)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(y)};let St=null;function Gt($,at){if(h=at.getViewerPose(c||s),m=at,h!==null){const wt=h.views;f!==null&&(t.setRenderTargetFramebuffer(b,f.framebuffer),t.setRenderTarget(b));let ot=!1;wt.length!==y.cameras.length&&(y.cameras.length=0,ot=!0);for(let zt=0;zt<wt.length;zt++){const kt=wt[zt];let Qt=null;if(f!==null)Qt=f.getViewport(kt);else{const rt=u.getViewSubImage(d,kt);Qt=rt.viewport,zt===0&&(t.setRenderTargetTextures(b,rt.colorTexture,d.ignoreDepthValues?void 0:rt.depthStencilTexture),t.setRenderTarget(b))}let Q=M[zt];Q===void 0&&(Q=new Un,Q.layers.enable(zt),Q.viewport=new Me,M[zt]=Q),Q.matrix.fromArray(kt.transform.matrix),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.projectionMatrix.fromArray(kt.projectionMatrix),Q.projectionMatrixInverse.copy(Q.projectionMatrix).invert(),Q.viewport.set(Qt.x,Qt.y,Qt.width,Qt.height),zt===0&&(y.matrix.copy(Q.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),ot===!0&&y.cameras.push(Q)}const Dt=r.enabledFeatures;if(Dt&&Dt.includes("depth-sensing")){const zt=u.getDepthInformation(wt[0]);zt&&zt.isValid&&zt.texture&&_.init(t,zt,r.renderState)}}for(let wt=0;wt<x.length;wt++){const ot=v[wt],Dt=x[wt];ot!==null&&Dt!==void 0&&Dt.update(ot,at,c||s)}St&&St($,at),at.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:at}),m=null}const ae=new pf;ae.setAnimationLoop(Gt),this.setAnimationLoop=function($){St=$},this.dispose=function(){}}}const ir=new $n,o_=new re;function l_(n,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function i(g,p){p.color.getRGB(g.fogColor.value,hf(n)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function r(g,p,b,x,v){p.isMeshBasicMaterial||p.isMeshLambertMaterial?a(g,p):p.isMeshToonMaterial?(a(g,p),u(g,p)):p.isMeshPhongMaterial?(a(g,p),h(g,p)):p.isMeshStandardMaterial?(a(g,p),d(g,p),p.isMeshPhysicalMaterial&&f(g,p,v)):p.isMeshMatcapMaterial?(a(g,p),m(g,p)):p.isMeshDepthMaterial?a(g,p):p.isMeshDistanceMaterial?(a(g,p),_(g,p)):p.isMeshNormalMaterial?a(g,p):p.isLineBasicMaterial?(s(g,p),p.isLineDashedMaterial&&o(g,p)):p.isPointsMaterial?l(g,p,b,x):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function a(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===1&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===1&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);const b=t.get(p),x=b.envMap,v=b.envMapRotation;x&&(g.envMap.value=x,ir.copy(v),ir.x*=-1,ir.y*=-1,ir.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(ir.y*=-1,ir.z*=-1),g.envMapRotation.value.setFromMatrix4(o_.makeRotationFromEuler(ir)),g.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function s(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function o(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,b,x){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*b,g.scale.value=x*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function u(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function d(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function f(g,p,b){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===1&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=b.texture,g.transmissionSamplerSize.value.set(b.width,b.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function _(g,p){const b=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(b.matrixWorld),g.nearDistance.value=b.shadow.camera.near,g.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function c_(n,t,e,i){let r={},a={},s=[];const o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,x){const v=x.program;i.uniformBlockBinding(b,v)}function c(b,x){let v=r[b.id];v===void 0&&(m(b),v=h(b),r[b.id]=v,b.addEventListener("dispose",g));const E=x.program;i.updateUBOMapping(b,E);const T=t.render.frame;a[b.id]!==T&&(d(b),a[b.id]=T)}function h(b){const x=u();b.__bindingPointIndex=x;const v=n.createBuffer(),E=b.__size,T=b.usage;return n.bindBuffer(n.UNIFORM_BUFFER,v),n.bufferData(n.UNIFORM_BUFFER,E,T),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,x,v),v}function u(){for(let b=0;b<o;b++)if(s.indexOf(b)===-1)return s.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(b){const x=r[b.id],v=b.uniforms,E=b.__cache;n.bindBuffer(n.UNIFORM_BUFFER,x);for(let T=0,C=v.length;T<C;T++){const R=Array.isArray(v[T])?v[T]:[v[T]];for(let M=0,y=R.length;M<y;M++){const D=R[M];if(f(D,T,M,E)===!0){const z=D.__offset,O=Array.isArray(D.value)?D.value:[D.value];let H=0;for(let J=0;J<O.length;J++){const W=O[J],it=_(W);typeof W=="number"||typeof W=="boolean"?(D.__data[0]=W,n.bufferSubData(n.UNIFORM_BUFFER,z+H,D.__data)):W.isMatrix3?(D.__data[0]=W.elements[0],D.__data[1]=W.elements[1],D.__data[2]=W.elements[2],D.__data[3]=0,D.__data[4]=W.elements[3],D.__data[5]=W.elements[4],D.__data[6]=W.elements[5],D.__data[7]=0,D.__data[8]=W.elements[6],D.__data[9]=W.elements[7],D.__data[10]=W.elements[8],D.__data[11]=0):(W.toArray(D.__data,H),H+=it.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,z,D.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function f(b,x,v,E){const T=b.value,C=x+"_"+v;if(E[C]===void 0)return typeof T=="number"||typeof T=="boolean"?E[C]=T:E[C]=T.clone(),!0;{const R=E[C];if(typeof T=="number"||typeof T=="boolean"){if(R!==T)return E[C]=T,!0}else if(R.equals(T)===!1)return R.copy(T),!0}return!1}function m(b){const x=b.uniforms;let v=0;const E=16;for(let C=0,R=x.length;C<R;C++){const M=Array.isArray(x[C])?x[C]:[x[C]];for(let y=0,D=M.length;y<D;y++){const z=M[y],O=Array.isArray(z.value)?z.value:[z.value];for(let H=0,J=O.length;H<J;H++){const W=O[H],it=_(W),X=v%E,ht=X%it.boundary,bt=X+ht;v+=ht,bt!==0&&E-bt<it.storage&&(v+=E-bt),z.__data=new Float32Array(it.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=v,v+=it.storage}}}const T=v%E;return T>0&&(v+=E-T),b.__size=v,b.__cache={},this}function _(b){const x={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(x.boundary=4,x.storage=4):b.isVector2?(x.boundary=8,x.storage=8):b.isVector3||b.isColor?(x.boundary=16,x.storage=12):b.isVector4?(x.boundary=16,x.storage=16):b.isMatrix3?(x.boundary=48,x.storage=48):b.isMatrix4?(x.boundary=64,x.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),x}function g(b){const x=b.target;x.removeEventListener("dispose",g);const v=s.indexOf(x.__bindingPointIndex);s.splice(v,1),n.deleteBuffer(r[x.id]),delete r[x.id],delete a[x.id]}function p(){for(const b in r)n.deleteBuffer(r[b]);s=[],r={},a={}}return{bind:l,update:c,dispose:p}}class h_{constructor(t={}){const{canvas:e=Zd(),context:i=null,depth:r=!0,stencil:a=!1,alpha:s=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let f;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=i.getContextAttributes().alpha}else f=s;const m=new Uint32Array(4),_=new Int32Array(4);let g=null,p=null;const b=[],x=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ve,this.toneMapping=0,this.toneMappingExposure=1;const v=this;let E=!1,T=0,C=0,R=null,M=-1,y=null;const D=new Me,z=new Me;let O=null;const H=new Xt(0);let J=0,W=e.width,it=e.height,X=1,ht=null,bt=null;const St=new Me(0,0,W,it),Gt=new Me(0,0,W,it);let ae=!1;const $=new Cc;let at=!1,wt=!1;const ot=new re,Dt=new re,zt=new F,kt=new Me,Qt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Q=!1;function rt(){return R===null?X:1}let L=i;function Ct(w,I){return e.getContext(w,I)}try{const w={alpha:!0,depth:r,stencil:a,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Ec}`),e.addEventListener("webglcontextlost",Z,!1),e.addEventListener("webglcontextrestored",gt,!1),e.addEventListener("webglcontextcreationerror",pt,!1),L===null){const I="webgl2";if(L=Ct(I,w),L===null)throw Ct(I)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let et,xt,lt,Lt,_t,A,S,k,j,tt,Y,Et,ft,vt,Kt,nt,yt,Ft,Ot,Mt,Zt,qt,fe,U;function dt(){et=new gg(L),et.init(),qt=new t_(L,et),xt=new hg(L,et,t,qt),lt=new Jb(L,et),xt.reverseDepthBuffer&&d&&lt.buffers.depth.setReversed(!0),Lt=new vg(L),_t=new kb,A=new Qb(L,et,lt,_t,xt,qt,Lt),S=new fg(v),k=new mg(v),j=new Tp(L),fe=new lg(L,j),tt=new bg(L,j,Lt,fe),Y=new yg(L,tt,j,Lt),Ot=new xg(L,xt,A),nt=new ug(_t),Et=new Nb(v,S,k,et,xt,fe,nt),ft=new l_(v,_t),vt=new zb,Kt=new Xb(et),Ft=new og(v,S,k,lt,Y,f,l),yt=new $b(v,Y,xt),U=new c_(L,Lt,xt,lt),Mt=new cg(L,et,Lt),Zt=new _g(L,et,Lt),Lt.programs=Et.programs,v.capabilities=xt,v.extensions=et,v.properties=_t,v.renderLists=vt,v.shadowMap=yt,v.state=lt,v.info=Lt}dt();const q=new s_(v,L);this.xr=q,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const w=et.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=et.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return X},this.setPixelRatio=function(w){w!==void 0&&(X=w,this.setSize(W,it,!1))},this.getSize=function(w){return w.set(W,it)},this.setSize=function(w,I,B=!0){if(q.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}W=w,it=I,e.width=Math.floor(w*X),e.height=Math.floor(I*X),B===!0&&(e.style.width=w+"px",e.style.height=I+"px"),this.setViewport(0,0,w,I)},this.getDrawingBufferSize=function(w){return w.set(W*X,it*X).floor()},this.setDrawingBufferSize=function(w,I,B){W=w,it=I,X=B,e.width=Math.floor(w*B),e.height=Math.floor(I*B),this.setViewport(0,0,w,I)},this.getCurrentViewport=function(w){return w.copy(D)},this.getViewport=function(w){return w.copy(St)},this.setViewport=function(w,I,B,G){w.isVector4?St.set(w.x,w.y,w.z,w.w):St.set(w,I,B,G),lt.viewport(D.copy(St).multiplyScalar(X).round())},this.getScissor=function(w){return w.copy(Gt)},this.setScissor=function(w,I,B,G){w.isVector4?Gt.set(w.x,w.y,w.z,w.w):Gt.set(w,I,B,G),lt.scissor(z.copy(Gt).multiplyScalar(X).round())},this.getScissorTest=function(){return ae},this.setScissorTest=function(w){lt.setScissorTest(ae=w)},this.setOpaqueSort=function(w){ht=w},this.setTransparentSort=function(w){bt=w},this.getClearColor=function(w){return w.copy(Ft.getClearColor())},this.setClearColor=function(){Ft.setClearColor.apply(Ft,arguments)},this.getClearAlpha=function(){return Ft.getClearAlpha()},this.setClearAlpha=function(){Ft.setClearAlpha.apply(Ft,arguments)},this.clear=function(w=!0,I=!0,B=!0){let G=0;if(w){let N=!1;if(R!==null){const st=R.texture.format;N=st===1033||st===1031||st===1029}if(N){const st=R.texture.type,mt=st===1009||st===1014||st===1012||st===1020||st===1017||st===1018,Tt=Ft.getClearColor(),At=Ft.getClearAlpha(),Bt=Tt.r,Vt=Tt.g,Rt=Tt.b;mt?(m[0]=Bt,m[1]=Vt,m[2]=Rt,m[3]=At,L.clearBufferuiv(L.COLOR,0,m)):(_[0]=Bt,_[1]=Vt,_[2]=Rt,_[3]=At,L.clearBufferiv(L.COLOR,0,_))}else G|=L.COLOR_BUFFER_BIT}I&&(G|=L.DEPTH_BUFFER_BIT),B&&(G|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",Z,!1),e.removeEventListener("webglcontextrestored",gt,!1),e.removeEventListener("webglcontextcreationerror",pt,!1),vt.dispose(),Kt.dispose(),_t.dispose(),S.dispose(),k.dispose(),Y.dispose(),fe.dispose(),U.dispose(),Et.dispose(),q.dispose(),q.removeEventListener("sessionstart",hh),q.removeEventListener("sessionend",uh),Ji.stop()};function Z(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function gt(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;const w=Lt.autoReset,I=yt.enabled,B=yt.autoUpdate,G=yt.needsUpdate,N=yt.type;dt(),Lt.autoReset=w,yt.enabled=I,yt.autoUpdate=B,yt.needsUpdate=G,yt.type=N}function pt(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function Ht(w){const I=w.target;I.removeEventListener("dispose",Ht),Ee(I)}function Ee(w){Qe(w),_t.remove(w)}function Qe(w){const I=_t.get(w).programs;I!==void 0&&(I.forEach(function(B){Et.releaseProgram(B)}),w.isShaderMaterial&&Et.releaseShaderCache(w))}this.renderBufferDirect=function(w,I,B,G,N,st){I===null&&(I=Qt);const mt=N.isMesh&&N.matrixWorld.determinant()<0,Tt=Yd(w,I,B,G,N);lt.setMaterial(G,mt);let At=B.index,Bt=1;if(G.wireframe===!0){if(At=tt.getWireframeAttribute(B),At===void 0)return;Bt=2}const Vt=B.drawRange,Rt=B.attributes.position;let ee=Vt.start*Bt,de=(Vt.start+Vt.count)*Bt;st!==null&&(ee=Math.max(ee,st.start*Bt),de=Math.min(de,(st.start+st.count)*Bt)),At!==null?(ee=Math.max(ee,0),de=Math.min(de,At.count)):Rt!=null&&(ee=Math.max(ee,0),de=Math.min(de,Rt.count));const me=de-ee;if(me<0||me===1/0)return;fe.setup(N,G,Tt,B,At);let bn,se=Mt;if(At!==null&&(bn=j.get(At),se=Zt,se.setIndex(bn)),N.isMesh)G.wireframe===!0?(lt.setLineWidth(G.wireframeLinewidth*rt()),se.setMode(L.LINES)):se.setMode(L.TRIANGLES);else if(N.isLine){let Pt=G.linewidth;Pt===void 0&&(Pt=1),lt.setLineWidth(Pt*rt()),N.isLineSegments?se.setMode(L.LINES):N.isLineLoop?se.setMode(L.LINE_LOOP):se.setMode(L.LINE_STRIP)}else N.isPoints?se.setMode(L.POINTS):N.isSprite&&se.setMode(L.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)se.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(et.get("WEBGL_multi_draw"))se.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{const Pt=N._multiDrawStarts,fi=N._multiDrawCounts,oe=N._multiDrawCount,Bn=At?j.get(At).bytesPerElement:1,Dr=_t.get(G).currentProgram.getUniforms();for(let xn=0;xn<oe;xn++)Dr.setValue(L,"_gl_DrawID",xn),se.render(Pt[xn]/Bn,fi[xn])}else if(N.isInstancedMesh)se.renderInstances(ee,me,N.count);else if(B.isInstancedBufferGeometry){const Pt=B._maxInstanceCount!==void 0?B._maxInstanceCount:1/0,fi=Math.min(B.instanceCount,Pt);se.renderInstances(ee,me,fi)}else se.render(ee,me)};function le(w,I,B){w.transparent===!0&&w.side===2&&w.forceSinglePass===!1?(w.side=1,w.needsUpdate=!0,Cs(w,I,B),w.side=0,w.needsUpdate=!0,Cs(w,I,B),w.side=2):Cs(w,I,B)}this.compile=function(w,I,B=null){B===null&&(B=w),p=Kt.get(B),p.init(I),x.push(p),B.traverseVisible(function(N){N.isLight&&N.layers.test(I.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),w!==B&&w.traverseVisible(function(N){N.isLight&&N.layers.test(I.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),p.setupLights();const G=new Set;return w.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;const st=N.material;if(st)if(Array.isArray(st))for(let mt=0;mt<st.length;mt++){const Tt=st[mt];le(Tt,B,N),G.add(Tt)}else le(st,B,N),G.add(st)}),x.pop(),p=null,G},this.compileAsync=function(w,I,B=null){const G=this.compile(w,I,B);return new Promise(N=>{function st(){if(G.forEach(function(mt){_t.get(mt).currentProgram.isReady()&&G.delete(mt)}),G.size===0){N(w);return}setTimeout(st,10)}et.get("KHR_parallel_shader_compile")!==null?st():setTimeout(st,10)})};let zn=null;function ui(w){zn&&zn(w)}function hh(){Ji.stop()}function uh(){Ji.start()}const Ji=new pf;Ji.setAnimationLoop(ui),typeof self<"u"&&Ji.setContext(self),this.setAnimationLoop=function(w){zn=w,q.setAnimationLoop(w),w===null?Ji.stop():Ji.start()},q.addEventListener("sessionstart",hh),q.addEventListener("sessionend",uh),this.render=function(w,I){if(I!==void 0&&I.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),I.parent===null&&I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),q.enabled===!0&&q.isPresenting===!0&&(q.cameraAutoUpdate===!0&&q.updateCamera(I),I=q.getCamera()),w.isScene===!0&&w.onBeforeRender(v,w,I,R),p=Kt.get(w,x.length),p.init(I),x.push(p),Dt.multiplyMatrices(I.projectionMatrix,I.matrixWorldInverse),$.setFromProjectionMatrix(Dt),wt=this.localClippingEnabled,at=nt.init(this.clippingPlanes,wt),g=vt.get(w,b.length),g.init(),b.push(g),q.enabled===!0&&q.isPresenting===!0){const st=v.xr.getDepthSensingMesh();st!==null&&Qo(st,I,-1/0,v.sortObjects)}Qo(w,I,0,v.sortObjects),g.finish(),v.sortObjects===!0&&g.sort(ht,bt),Q=q.enabled===!1||q.isPresenting===!1||q.hasDepthSensing()===!1,Q&&Ft.addToRenderList(g,w),this.info.render.frame++,at===!0&&nt.beginShadows();const B=p.state.shadowsArray;yt.render(B,w,I),at===!0&&nt.endShadows(),this.info.autoReset===!0&&this.info.reset();const G=g.opaque,N=g.transmissive;if(p.setupLights(),I.isArrayCamera){const st=I.cameras;if(N.length>0)for(let mt=0,Tt=st.length;mt<Tt;mt++){const At=st[mt];dh(G,N,w,At)}Q&&Ft.render(w);for(let mt=0,Tt=st.length;mt<Tt;mt++){const At=st[mt];fh(g,w,At,At.viewport)}}else N.length>0&&dh(G,N,w,I),Q&&Ft.render(w),fh(g,w,I);R!==null&&(A.updateMultisampleRenderTarget(R),A.updateRenderTargetMipmap(R)),w.isScene===!0&&w.onAfterRender(v,w,I),fe.resetDefaultState(),M=-1,y=null,x.pop(),x.length>0?(p=x[x.length-1],at===!0&&nt.setGlobalState(v.clippingPlanes,p.state.camera)):p=null,b.pop(),b.length>0?g=b[b.length-1]:g=null};function Qo(w,I,B,G){if(w.visible===!1)return;if(w.layers.test(I.layers)){if(w.isGroup)B=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(I);else if(w.isLight)p.pushLight(w),w.castShadow&&p.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||$.intersectsSprite(w)){G&&kt.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Dt);const mt=Y.update(w),Tt=w.material;Tt.visible&&g.push(w,mt,Tt,B,kt.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||$.intersectsObject(w))){const mt=Y.update(w),Tt=w.material;if(G&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),kt.copy(w.boundingSphere.center)):(mt.boundingSphere===null&&mt.computeBoundingSphere(),kt.copy(mt.boundingSphere.center)),kt.applyMatrix4(w.matrixWorld).applyMatrix4(Dt)),Array.isArray(Tt)){const At=mt.groups;for(let Bt=0,Vt=At.length;Bt<Vt;Bt++){const Rt=At[Bt],ee=Tt[Rt.materialIndex];ee&&ee.visible&&g.push(w,mt,ee,B,kt.z,Rt)}}else Tt.visible&&g.push(w,mt,Tt,B,kt.z,null)}}const st=w.children;for(let mt=0,Tt=st.length;mt<Tt;mt++)Qo(st[mt],I,B,G)}function fh(w,I,B,G){const N=w.opaque,st=w.transmissive,mt=w.transparent;p.setupLightsView(B),at===!0&&nt.setGlobalState(v.clippingPlanes,B),G&&lt.viewport(D.copy(G)),N.length>0&&Rs(N,I,B),st.length>0&&Rs(st,I,B),mt.length>0&&Rs(mt,I,B),lt.buffers.depth.setTest(!0),lt.buffers.depth.setMask(!0),lt.buffers.color.setMask(!0),lt.setPolygonOffset(!1)}function dh(w,I,B,G){if((B.isScene===!0?B.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[G.id]===void 0&&(p.state.transmissionRenderTarget[G.id]=new xr(1,1,{generateMipmaps:!0,type:et.has("EXT_color_buffer_half_float")||et.has("EXT_color_buffer_float")?1016:1009,minFilter:1008,samples:4,stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:te.workingColorSpace}));const st=p.state.transmissionRenderTarget[G.id],mt=G.viewport||D;st.setSize(mt.z,mt.w);const Tt=v.getRenderTarget();v.setRenderTarget(st),v.getClearColor(H),J=v.getClearAlpha(),J<1&&v.setClearColor(16777215,.5),v.clear(),Q&&Ft.render(B);const At=v.toneMapping;v.toneMapping=0;const Bt=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),p.setupLightsView(G),at===!0&&nt.setGlobalState(v.clippingPlanes,G),Rs(w,B,G),A.updateMultisampleRenderTarget(st),A.updateRenderTargetMipmap(st),et.has("WEBGL_multisampled_render_to_texture")===!1){let Vt=!1;for(let Rt=0,ee=I.length;Rt<ee;Rt++){const de=I[Rt],me=de.object,bn=de.geometry,se=de.material,Pt=de.group;if(se.side===2&&me.layers.test(G.layers)){const fi=se.side;se.side=1,se.needsUpdate=!0,ph(me,B,G,bn,se,Pt),se.side=fi,se.needsUpdate=!0,Vt=!0}}Vt===!0&&(A.updateMultisampleRenderTarget(st),A.updateRenderTargetMipmap(st))}v.setRenderTarget(Tt),v.setClearColor(H,J),Bt!==void 0&&(G.viewport=Bt),v.toneMapping=At}function Rs(w,I,B){const G=I.isScene===!0?I.overrideMaterial:null;for(let N=0,st=w.length;N<st;N++){const mt=w[N],Tt=mt.object,At=mt.geometry,Bt=G===null?mt.material:G,Vt=mt.group;Tt.layers.test(B.layers)&&ph(Tt,I,B,At,Bt,Vt)}}function ph(w,I,B,G,N,st){w.onBeforeRender(v,I,B,G,N,st),w.modelViewMatrix.multiplyMatrices(B.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),N.onBeforeRender(v,I,B,G,w,st),N.transparent===!0&&N.side===2&&N.forceSinglePass===!1?(N.side=1,N.needsUpdate=!0,v.renderBufferDirect(B,I,G,N,w,st),N.side=0,N.needsUpdate=!0,v.renderBufferDirect(B,I,G,N,w,st),N.side=2):v.renderBufferDirect(B,I,G,N,w,st),w.onAfterRender(v,I,B,G,N,st)}function Cs(w,I,B){I.isScene!==!0&&(I=Qt);const G=_t.get(w),N=p.state.lights,st=p.state.shadowsArray,mt=N.state.version,Tt=Et.getParameters(w,N.state,st,I,B),At=Et.getProgramCacheKey(Tt);let Bt=G.programs;G.environment=w.isMeshStandardMaterial?I.environment:null,G.fog=I.fog,G.envMap=(w.isMeshStandardMaterial?k:S).get(w.envMap||G.environment),G.envMapRotation=G.environment!==null&&w.envMap===null?I.environmentRotation:w.envMapRotation,Bt===void 0&&(w.addEventListener("dispose",Ht),Bt=new Map,G.programs=Bt);let Vt=Bt.get(At);if(Vt!==void 0){if(G.currentProgram===Vt&&G.lightsStateVersion===mt)return gh(w,Tt),Vt}else Tt.uniforms=Et.getUniforms(w),w.onBeforeCompile(Tt,v),Vt=Et.acquireProgram(Tt,At),Bt.set(At,Vt),G.uniforms=Tt.uniforms;const Rt=G.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Rt.clippingPlanes=nt.uniform),gh(w,Tt),G.needsLights=Kd(w),G.lightsStateVersion=mt,G.needsLights&&(Rt.ambientLightColor.value=N.state.ambient,Rt.lightProbe.value=N.state.probe,Rt.directionalLights.value=N.state.directional,Rt.directionalLightShadows.value=N.state.directionalShadow,Rt.spotLights.value=N.state.spot,Rt.spotLightShadows.value=N.state.spotShadow,Rt.rectAreaLights.value=N.state.rectArea,Rt.ltc_1.value=N.state.rectAreaLTC1,Rt.ltc_2.value=N.state.rectAreaLTC2,Rt.pointLights.value=N.state.point,Rt.pointLightShadows.value=N.state.pointShadow,Rt.hemisphereLights.value=N.state.hemi,Rt.directionalShadowMap.value=N.state.directionalShadowMap,Rt.directionalShadowMatrix.value=N.state.directionalShadowMatrix,Rt.spotShadowMap.value=N.state.spotShadowMap,Rt.spotLightMatrix.value=N.state.spotLightMatrix,Rt.spotLightMap.value=N.state.spotLightMap,Rt.pointShadowMap.value=N.state.pointShadowMap,Rt.pointShadowMatrix.value=N.state.pointShadowMatrix),G.currentProgram=Vt,G.uniformsList=null,Vt}function mh(w){if(w.uniformsList===null){const I=w.currentProgram.getUniforms();w.uniformsList=lo.seqWithValue(I.seq,w.uniforms)}return w.uniformsList}function gh(w,I){const B=_t.get(w);B.outputColorSpace=I.outputColorSpace,B.batching=I.batching,B.batchingColor=I.batchingColor,B.instancing=I.instancing,B.instancingColor=I.instancingColor,B.instancingMorph=I.instancingMorph,B.skinning=I.skinning,B.morphTargets=I.morphTargets,B.morphNormals=I.morphNormals,B.morphColors=I.morphColors,B.morphTargetsCount=I.morphTargetsCount,B.numClippingPlanes=I.numClippingPlanes,B.numIntersection=I.numClipIntersection,B.vertexAlphas=I.vertexAlphas,B.vertexTangents=I.vertexTangents,B.toneMapping=I.toneMapping}function Yd(w,I,B,G,N){I.isScene!==!0&&(I=Qt),A.resetTextureUnits();const st=I.fog,mt=G.isMeshStandardMaterial?I.environment:null,Tt=R===null?v.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:xa,At=(G.isMeshStandardMaterial?k:S).get(G.envMap||mt),Bt=G.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,Vt=!!B.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Rt=!!B.morphAttributes.position,ee=!!B.morphAttributes.normal,de=!!B.morphAttributes.color;let me=0;G.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(me=v.toneMapping);const bn=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,se=bn!==void 0?bn.length:0,Pt=_t.get(G),fi=p.state.lights;if(at===!0&&(wt===!0||w!==y)){const Cn=w===y&&G.id===M;nt.setState(G,w,Cn)}let oe=!1;G.version===Pt.__version?(Pt.needsLights&&Pt.lightsStateVersion!==fi.state.version||Pt.outputColorSpace!==Tt||N.isBatchedMesh&&Pt.batching===!1||!N.isBatchedMesh&&Pt.batching===!0||N.isBatchedMesh&&Pt.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&Pt.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&Pt.instancing===!1||!N.isInstancedMesh&&Pt.instancing===!0||N.isSkinnedMesh&&Pt.skinning===!1||!N.isSkinnedMesh&&Pt.skinning===!0||N.isInstancedMesh&&Pt.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&Pt.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&Pt.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&Pt.instancingMorph===!1&&N.morphTexture!==null||Pt.envMap!==At||G.fog===!0&&Pt.fog!==st||Pt.numClippingPlanes!==void 0&&(Pt.numClippingPlanes!==nt.numPlanes||Pt.numIntersection!==nt.numIntersection)||Pt.vertexAlphas!==Bt||Pt.vertexTangents!==Vt||Pt.morphTargets!==Rt||Pt.morphNormals!==ee||Pt.morphColors!==de||Pt.toneMapping!==me||Pt.morphTargetsCount!==se)&&(oe=!0):(oe=!0,Pt.__version=G.version);let Bn=Pt.currentProgram;oe===!0&&(Bn=Cs(G,I,N));let Dr=!1,xn=!1,Pa=!1;const ge=Bn.getUniforms(),Zn=Pt.uniforms;if(lt.useProgram(Bn.program)&&(Dr=!0,xn=!0,Pa=!0),G.id!==M&&(M=G.id,xn=!0),Dr||y!==w){lt.buffers.depth.getReversed()?(ot.copy(w.projectionMatrix),tp(ot),ep(ot),ge.setValue(L,"projectionMatrix",ot)):ge.setValue(L,"projectionMatrix",w.projectionMatrix),ge.setValue(L,"viewMatrix",w.matrixWorldInverse);const Li=ge.map.cameraPosition;Li!==void 0&&Li.setValue(L,zt.setFromMatrixPosition(w.matrixWorld)),xt.logarithmicDepthBuffer&&ge.setValue(L,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&ge.setValue(L,"isOrthographic",w.isOrthographicCamera===!0),y!==w&&(y=w,xn=!0,Pa=!0)}if(N.isSkinnedMesh){ge.setOptional(L,N,"bindMatrix"),ge.setOptional(L,N,"bindMatrixInverse");const Cn=N.skeleton;Cn&&(Cn.boneTexture===null&&Cn.computeBoneTexture(),ge.setValue(L,"boneTexture",Cn.boneTexture,A))}N.isBatchedMesh&&(ge.setOptional(L,N,"batchingTexture"),ge.setValue(L,"batchingTexture",N._matricesTexture,A),ge.setOptional(L,N,"batchingIdTexture"),ge.setValue(L,"batchingIdTexture",N._indirectTexture,A),ge.setOptional(L,N,"batchingColorTexture"),N._colorsTexture!==null&&ge.setValue(L,"batchingColorTexture",N._colorsTexture,A));const Da=B.morphAttributes;if((Da.position!==void 0||Da.normal!==void 0||Da.color!==void 0)&&Ot.update(N,B,Bn),(xn||Pt.receiveShadow!==N.receiveShadow)&&(Pt.receiveShadow=N.receiveShadow,ge.setValue(L,"receiveShadow",N.receiveShadow)),G.isMeshGouraudMaterial&&G.envMap!==null&&(Zn.envMap.value=At,Zn.flipEnvMap.value=At.isCubeTexture&&At.isRenderTargetTexture===!1?-1:1),G.isMeshStandardMaterial&&G.envMap===null&&I.environment!==null&&(Zn.envMapIntensity.value=I.environmentIntensity),xn&&(ge.setValue(L,"toneMappingExposure",v.toneMappingExposure),Pt.needsLights&&$d(Zn,Pa),st&&G.fog===!0&&ft.refreshFogUniforms(Zn,st),ft.refreshMaterialUniforms(Zn,G,X,it,p.state.transmissionRenderTarget[w.id]),lo.upload(L,mh(Pt),Zn,A)),G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(lo.upload(L,mh(Pt),Zn,A),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&ge.setValue(L,"center",N.center),ge.setValue(L,"modelViewMatrix",N.modelViewMatrix),ge.setValue(L,"normalMatrix",N.normalMatrix),ge.setValue(L,"modelMatrix",N.matrixWorld),G.isShaderMaterial||G.isRawShaderMaterial){const Cn=G.uniformsGroups;for(let Li=0,Fi=Cn.length;Li<Fi;Li++){const bh=Cn[Li];U.update(bh,Bn),U.bind(bh,Bn)}}return Bn}function $d(w,I){w.ambientLightColor.needsUpdate=I,w.lightProbe.needsUpdate=I,w.directionalLights.needsUpdate=I,w.directionalLightShadows.needsUpdate=I,w.pointLights.needsUpdate=I,w.pointLightShadows.needsUpdate=I,w.spotLights.needsUpdate=I,w.spotLightShadows.needsUpdate=I,w.rectAreaLights.needsUpdate=I,w.hemisphereLights.needsUpdate=I}function Kd(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return T},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(w,I,B){_t.get(w.texture).__webglTexture=I,_t.get(w.depthTexture).__webglTexture=B;const G=_t.get(w);G.__hasExternalTextures=!0,G.__autoAllocateDepthBuffer=B===void 0,G.__autoAllocateDepthBuffer||et.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),G.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(w,I){const B=_t.get(w);B.__webglFramebuffer=I,B.__useDefaultFramebuffer=I===void 0},this.setRenderTarget=function(w,I=0,B=0){R=w,T=I,C=B;let G=!0,N=null,st=!1,mt=!1;if(w){const At=_t.get(w);if(At.__useDefaultFramebuffer!==void 0)lt.bindFramebuffer(L.FRAMEBUFFER,null),G=!1;else if(At.__webglFramebuffer===void 0)A.setupRenderTarget(w);else if(At.__hasExternalTextures)A.rebindTextures(w,_t.get(w.texture).__webglTexture,_t.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){const Rt=w.depthTexture;if(At.__boundDepthTexture!==Rt){if(Rt!==null&&_t.has(Rt)&&(w.width!==Rt.image.width||w.height!==Rt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");A.setupDepthRenderbuffer(w)}}const Bt=w.texture;(Bt.isData3DTexture||Bt.isDataArrayTexture||Bt.isCompressedArrayTexture)&&(mt=!0);const Vt=_t.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Vt[I])?N=Vt[I][B]:N=Vt[I],st=!0):w.samples>0&&A.useMultisampledRTT(w)===!1?N=_t.get(w).__webglMultisampledFramebuffer:Array.isArray(Vt)?N=Vt[B]:N=Vt,D.copy(w.viewport),z.copy(w.scissor),O=w.scissorTest}else D.copy(St).multiplyScalar(X).floor(),z.copy(Gt).multiplyScalar(X).floor(),O=ae;if(lt.bindFramebuffer(L.FRAMEBUFFER,N)&&G&&lt.drawBuffers(w,N),lt.viewport(D),lt.scissor(z),lt.setScissorTest(O),st){const At=_t.get(w.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+I,At.__webglTexture,B)}else if(mt){const At=_t.get(w.texture),Bt=I||0;L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,At.__webglTexture,B||0,Bt)}M=-1},this.readRenderTargetPixels=function(w,I,B,G,N,st,mt){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Tt=_t.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&mt!==void 0&&(Tt=Tt[mt]),Tt){lt.bindFramebuffer(L.FRAMEBUFFER,Tt);try{const At=w.texture,Bt=At.format,Vt=At.type;if(!xt.textureFormatReadable(Bt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!xt.textureTypeReadable(Vt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}I>=0&&I<=w.width-G&&B>=0&&B<=w.height-N&&L.readPixels(I,B,G,N,qt.convert(Bt),qt.convert(Vt),st)}finally{const At=R!==null?_t.get(R).__webglFramebuffer:null;lt.bindFramebuffer(L.FRAMEBUFFER,At)}}},this.readRenderTargetPixelsAsync=async function(w,I,B,G,N,st,mt){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Tt=_t.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&mt!==void 0&&(Tt=Tt[mt]),Tt){const At=w.texture,Bt=At.format,Vt=At.type;if(!xt.textureFormatReadable(Bt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!xt.textureTypeReadable(Vt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(I>=0&&I<=w.width-G&&B>=0&&B<=w.height-N){lt.bindFramebuffer(L.FRAMEBUFFER,Tt);const Rt=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Rt),L.bufferData(L.PIXEL_PACK_BUFFER,st.byteLength,L.STREAM_READ),L.readPixels(I,B,G,N,qt.convert(Bt),qt.convert(Vt),0);const ee=R!==null?_t.get(R).__webglFramebuffer:null;lt.bindFramebuffer(L.FRAMEBUFFER,ee);const de=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await Qd(L,de,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,Rt),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,st),L.deleteBuffer(Rt),L.deleteSync(de),st}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(w,I=null,B=0){w.isTexture!==!0&&(Ha("WebGLRenderer: copyFramebufferToTexture function signature has changed."),I=arguments[0]||null,w=arguments[1]);const G=Math.pow(2,-B),N=Math.floor(w.image.width*G),st=Math.floor(w.image.height*G),mt=I!==null?I.x:0,Tt=I!==null?I.y:0;A.setTexture2D(w,0),L.copyTexSubImage2D(L.TEXTURE_2D,B,0,0,mt,Tt,N,st),lt.unbindTexture()},this.copyTextureToTexture=function(w,I,B=null,G=null,N=0){w.isTexture!==!0&&(Ha("WebGLRenderer: copyTextureToTexture function signature has changed."),G=arguments[0]||null,w=arguments[1],I=arguments[2],N=arguments[3]||0,B=null);let st,mt,Tt,At,Bt,Vt,Rt,ee,de;const me=w.isCompressedTexture?w.mipmaps[N]:w.image;B!==null?(st=B.max.x-B.min.x,mt=B.max.y-B.min.y,Tt=B.isBox3?B.max.z-B.min.z:1,At=B.min.x,Bt=B.min.y,Vt=B.isBox3?B.min.z:0):(st=me.width,mt=me.height,Tt=me.depth||1,At=0,Bt=0,Vt=0),G!==null?(Rt=G.x,ee=G.y,de=G.z):(Rt=0,ee=0,de=0);const bn=qt.convert(I.format),se=qt.convert(I.type);let Pt;I.isData3DTexture?(A.setTexture3D(I,0),Pt=L.TEXTURE_3D):I.isDataArrayTexture||I.isCompressedArrayTexture?(A.setTexture2DArray(I,0),Pt=L.TEXTURE_2D_ARRAY):(A.setTexture2D(I,0),Pt=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,I.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,I.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,I.unpackAlignment);const fi=L.getParameter(L.UNPACK_ROW_LENGTH),oe=L.getParameter(L.UNPACK_IMAGE_HEIGHT),Bn=L.getParameter(L.UNPACK_SKIP_PIXELS),Dr=L.getParameter(L.UNPACK_SKIP_ROWS),xn=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,me.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,me.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,At),L.pixelStorei(L.UNPACK_SKIP_ROWS,Bt),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Vt);const Pa=w.isDataArrayTexture||w.isData3DTexture,ge=I.isDataArrayTexture||I.isData3DTexture;if(w.isRenderTargetTexture||w.isDepthTexture){const Zn=_t.get(w),Da=_t.get(I),Cn=_t.get(Zn.__renderTarget),Li=_t.get(Da.__renderTarget);lt.bindFramebuffer(L.READ_FRAMEBUFFER,Cn.__webglFramebuffer),lt.bindFramebuffer(L.DRAW_FRAMEBUFFER,Li.__webglFramebuffer);for(let Fi=0;Fi<Tt;Fi++)Pa&&L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,_t.get(w).__webglTexture,N,Vt+Fi),w.isDepthTexture?(ge&&L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,_t.get(I).__webglTexture,N,de+Fi),L.blitFramebuffer(At,Bt,st,mt,Rt,ee,st,mt,L.DEPTH_BUFFER_BIT,L.NEAREST)):ge?L.copyTexSubImage3D(Pt,N,Rt,ee,de+Fi,At,Bt,st,mt):L.copyTexSubImage2D(Pt,N,Rt,ee,de+Fi,At,Bt,st,mt);lt.bindFramebuffer(L.READ_FRAMEBUFFER,null),lt.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else ge?w.isDataTexture||w.isData3DTexture?L.texSubImage3D(Pt,N,Rt,ee,de,st,mt,Tt,bn,se,me.data):I.isCompressedArrayTexture?L.compressedTexSubImage3D(Pt,N,Rt,ee,de,st,mt,Tt,bn,me.data):L.texSubImage3D(Pt,N,Rt,ee,de,st,mt,Tt,bn,se,me):w.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,N,Rt,ee,st,mt,bn,se,me.data):w.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,N,Rt,ee,me.width,me.height,bn,me.data):L.texSubImage2D(L.TEXTURE_2D,N,Rt,ee,st,mt,bn,se,me);L.pixelStorei(L.UNPACK_ROW_LENGTH,fi),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,oe),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Bn),L.pixelStorei(L.UNPACK_SKIP_ROWS,Dr),L.pixelStorei(L.UNPACK_SKIP_IMAGES,xn),N===0&&I.generateMipmaps&&L.generateMipmap(Pt),lt.unbindTexture()},this.copyTextureToTexture3D=function(w,I,B=null,G=null,N=0){return w.isTexture!==!0&&(Ha("WebGLRenderer: copyTextureToTexture3D function signature has changed."),B=arguments[0]||null,G=arguments[1]||null,w=arguments[2],I=arguments[3],N=arguments[4]||0),Ha('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(w,I,B,G,N)},this.initRenderTarget=function(w){_t.get(w).__webglFramebuffer===void 0&&A.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?A.setTextureCube(w,0):w.isData3DTexture?A.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?A.setTexture2DArray(w,0):A.setTexture2D(w,0),lt.unbindTexture()},this.resetState=function(){T=0,C=0,R=null,lt.reset(),fe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return 2e3}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=te._getDrawingBufferColorSpace(t),e.unpackColorSpace=te._getUnpackColorSpace()}}class Dc{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Xt(t),this.density=e}clone(){return new Dc(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class u_ extends je{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new $n,this.environmentIntensity=1,this.environmentRotation=new $n,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class hu{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=35044,this.updateRanges=[],this.version=0,this.uuid=wi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let r=0,a=this.stride;r<a;r++)this.array[t+r]=e.array[i+r];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=wi()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(e,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=wi()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const un=new F;class cr{constructor(t,e,i,r=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=r}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)un.fromBufferAttribute(this,e),un.applyMatrix4(t),this.setXYZ(e,un.x,un.y,un.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)un.fromBufferAttribute(this,e),un.applyNormalMatrix(t),this.setXYZ(e,un.x,un.y,un.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)un.fromBufferAttribute(this,e),un.transformDirection(t),this.setXYZ(e,un.x,un.y,un.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=ni(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=ue(i,this.array)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=ue(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ue(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ue(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ue(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=ni(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=ni(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=ni(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=ni(e,this.array)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=ue(e,this.array),i=ue(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ue(e,this.array),i=ue(i,this.array),r=ue(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=r,this}setXYZW(t,e,i,r,a){return t=t*this.data.stride+this.offset,this.normalized&&(e=ue(e,this.array),i=ue(i,this.array),r=ue(r,this.array),a=ue(a,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=r,this.data.array[t+3]=a,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const r=i*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)e.push(this.data.array[r+a])}return new gn(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new cr(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const r=i*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)e.push(this.data.array[r+a])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class Ms extends cn{constructor(t=null,e=1,i=1,r,a,s,o,l,c=1003,h=1003,u,d){super(null,s,o,l,c,h,r,a,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class da extends gn{constructor(t,e,i,r=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Xr=new re,uu=new re,Js=[],fu=new Er,f_=new re,Na=new Pe,ka=new Tr;class Ss extends Pe{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new da(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let r=0;r<i;r++)this.setMatrixAt(r,f_)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Er),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Xr),fu.copy(t.boundingBox).applyMatrix4(Xr),this.boundingBox.union(fu)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Tr),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Xr),ka.copy(t.boundingSphere).applyMatrix4(Xr),this.boundingSphere.union(ka)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const i=e.morphTargetInfluences,r=this.morphTexture.source.data.data,a=i.length+1,s=t*a+1;for(let o=0;o<i.length;o++)i[o]=r[s+o]}raycast(t,e){const i=this.matrixWorld,r=this.count;if(Na.geometry=this.geometry,Na.material=this.material,Na.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ka.copy(this.boundingSphere),ka.applyMatrix4(i),t.ray.intersectsSphere(ka)!==!1))for(let a=0;a<r;a++){this.getMatrixAt(a,Xr),uu.multiplyMatrices(i,Xr),Na.matrixWorld=uu,Na.raycast(t,Js);for(let s=0,o=Js.length;s<o;s++){const l=Js[s];l.instanceId=a,l.object=this,e.push(l)}Js.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new da(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const i=e.morphTargetInfluences,r=i.length+1;this.morphTexture===null&&(this.morphTexture=new Ms(new Float32Array(r*this.count),r,this.count,1028,1015));const a=this.morphTexture.source.data.data;let s=0;for(let c=0;c<i.length;c++)s+=i[c];const o=this.geometry.morphTargetsRelative?1:1-s,l=r*t;a[l]=o,a.set(i,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class d_ extends Ma{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new Xt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const du=new re,Ql=new Tc,Zs=new Tr,Qs=new F;class p_ extends je{constructor(t=new ve,e=new d_){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const i=this.geometry,r=this.matrixWorld,a=t.params.Points.threshold,s=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Zs.copy(i.boundingSphere),Zs.applyMatrix4(r),Zs.radius+=a,t.ray.intersectsSphere(Zs)===!1)return;du.copy(r).invert(),Ql.copy(t.ray).applyMatrix4(du);const o=a/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,u=i.attributes.position;if(c!==null){const d=Math.max(0,s.start),f=Math.min(c.count,s.start+s.count);for(let m=d,_=f;m<_;m++){const g=c.getX(m);Qs.fromBufferAttribute(u,g),pu(Qs,g,l,r,t,e,this)}}else{const d=Math.max(0,s.start),f=Math.min(u.count,s.start+s.count);for(let m=d,_=f;m<_;m++)Qs.fromBufferAttribute(u,m),pu(Qs,m,l,r,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,s=r.length;a<s;a++){const o=r[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=a}}}}}function pu(n,t,e,i,r,a,s){const o=Ql.distanceSqToPoint(n);if(o<e){const l=new F;Ql.closestPointToPoint(n,l),l.applyMatrix4(i);const c=r.ray.origin.distanceTo(l);if(c<r.near||c>r.far)return;a.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:s})}}class ls extends cn{constructor(t,e,i,r,a,s,o,l,c){super(t,e,i,r,a,s,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class ci{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let i,r=this.getPoint(0),a=0;e.push(0);for(let s=1;s<=t;s++)i=this.getPoint(s/t),a+=i.distanceTo(r),e.push(a),r=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const i=this.getLengths();let r=0;const a=i.length;let s;e?s=e:s=t*i[a-1];let o=0,l=a-1,c;for(;o<=l;)if(r=Math.floor(o+(l-o)/2),c=i[r]-s,c<0)o=r+1;else if(c>0)l=r-1;else{l=r;break}if(r=l,i[r]===s)return r/(a-1);const h=i[r],d=i[r+1]-h,f=(s-h)/d;return(r+f)/(a-1)}getTangent(t,e){let r=t-1e-4,a=t+1e-4;r<0&&(r=0),a>1&&(a=1);const s=this.getPoint(r),o=this.getPoint(a),l=e||(s.isVector2?new ct:new F);return l.copy(o).sub(s).normalize(),l}getTangentAt(t,e){const i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e){const i=new F,r=[],a=[],s=[],o=new F,l=new re;for(let f=0;f<=t;f++){const m=f/t;r[f]=this.getTangentAt(m,new F)}a[0]=new F,s[0]=new F;let c=Number.MAX_VALUE;const h=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),d<=c&&i.set(0,0,1),o.crossVectors(r[0],i).normalize(),a[0].crossVectors(r[0],o),s[0].crossVectors(r[0],a[0]);for(let f=1;f<=t;f++){if(a[f]=a[f-1].clone(),s[f]=s[f-1].clone(),o.crossVectors(r[f-1],r[f]),o.length()>Number.EPSILON){o.normalize();const m=Math.acos(Je(r[f-1].dot(r[f]),-1,1));a[f].applyMatrix4(l.makeRotationAxis(o,m))}s[f].crossVectors(r[f],a[f])}if(e===!0){let f=Math.acos(Je(a[0].dot(a[t]),-1,1));f/=t,r[0].dot(o.crossVectors(a[0],a[t]))>0&&(f=-f);for(let m=1;m<=t;m++)a[m].applyMatrix4(l.makeRotationAxis(r[m],f*m)),s[m].crossVectors(r[m],a[m])}return{tangents:r,normals:a,binormals:s}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Lc extends ci{constructor(t=0,e=0,i=1,r=1,a=0,s=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=r,this.aStartAngle=a,this.aEndAngle=s,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new ct){const i=e,r=Math.PI*2;let a=this.aEndAngle-this.aStartAngle;const s=Math.abs(a)<Number.EPSILON;for(;a<0;)a+=r;for(;a>r;)a-=r;a<Number.EPSILON&&(s?a=0:a=r),this.aClockwise===!0&&!s&&(a===r?a=-r:a=a-r);const o=this.aStartAngle+t*a;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class m_ extends Lc{constructor(t,e,i,r,a,s){super(t,e,i,i,r,a,s),this.isArcCurve=!0,this.type="ArcCurve"}}function Fc(){let n=0,t=0,e=0,i=0;function r(a,s,o,l){n=a,t=o,e=-3*a+3*s-2*o-l,i=2*a-2*s+o+l}return{initCatmullRom:function(a,s,o,l,c){r(s,o,c*(o-a),c*(l-s))},initNonuniformCatmullRom:function(a,s,o,l,c,h,u){let d=(s-a)/c-(o-a)/(c+h)+(o-s)/h,f=(o-s)/h-(l-s)/(h+u)+(l-o)/u;d*=h,f*=h,r(s,o,d,f)},calc:function(a){const s=a*a,o=s*a;return n+t*a+e*s+i*o}}}const to=new F,Cl=new Fc,Pl=new Fc,Dl=new Fc;class g_ extends ci{constructor(t=[],e=!1,i="centripetal",r=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=r}getPoint(t,e=new F){const i=e,r=this.points,a=r.length,s=(a-(this.closed?0:1))*t;let o=Math.floor(s),l=s-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/a)+1)*a:l===0&&o===a-1&&(o=a-2,l=1);let c,h;this.closed||o>0?c=r[(o-1)%a]:(to.subVectors(r[0],r[1]).add(r[0]),c=to);const u=r[o%a],d=r[(o+1)%a];if(this.closed||o+2<a?h=r[(o+2)%a]:(to.subVectors(r[a-1],r[a-2]).add(r[a-1]),h=to),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let m=Math.pow(c.distanceToSquared(u),f),_=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);_<1e-4&&(_=1),m<1e-4&&(m=_),g<1e-4&&(g=_),Cl.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,m,_,g),Pl.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,m,_,g),Dl.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,m,_,g)}else this.curveType==="catmullrom"&&(Cl.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Pl.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),Dl.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return i.set(Cl.calc(l),Pl.calc(l),Dl.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const r=t.points[e];this.points.push(r.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const r=this.points[e];t.points.push(r.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const r=t.points[e];this.points.push(new F().fromArray(r))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function mu(n,t,e,i,r){const a=(i-t)*.5,s=(r-e)*.5,o=n*n,l=n*o;return(2*e-2*i+a+s)*l+(-3*e+3*i-2*a-s)*o+a*n+e}function b_(n,t){const e=1-n;return e*e*t}function __(n,t){return 2*(1-n)*n*t}function v_(n,t){return n*n*t}function Ka(n,t,e,i){return b_(n,t)+__(n,e)+v_(n,i)}function x_(n,t){const e=1-n;return e*e*e*t}function y_(n,t){const e=1-n;return 3*e*e*n*t}function M_(n,t){return 3*(1-n)*n*n*t}function S_(n,t){return n*n*n*t}function Ja(n,t,e,i,r){return x_(n,t)+y_(n,e)+M_(n,i)+S_(n,r)}class Mf extends ci{constructor(t=new ct,e=new ct,i=new ct,r=new ct){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=r}getPoint(t,e=new ct){const i=e,r=this.v0,a=this.v1,s=this.v2,o=this.v3;return i.set(Ja(t,r.x,a.x,s.x,o.x),Ja(t,r.y,a.y,s.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class w_ extends ci{constructor(t=new F,e=new F,i=new F,r=new F){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=r}getPoint(t,e=new F){const i=e,r=this.v0,a=this.v1,s=this.v2,o=this.v3;return i.set(Ja(t,r.x,a.x,s.x,o.x),Ja(t,r.y,a.y,s.y,o.y),Ja(t,r.z,a.z,s.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Sf extends ci{constructor(t=new ct,e=new ct){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ct){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ct){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class E_ extends ci{constructor(t=new F,e=new F){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new F){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new F){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class wf extends ci{constructor(t=new ct,e=new ct,i=new ct){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new ct){const i=e,r=this.v0,a=this.v1,s=this.v2;return i.set(Ka(t,r.x,a.x,s.x),Ka(t,r.y,a.y,s.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class T_ extends ci{constructor(t=new F,e=new F,i=new F){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new F){const i=e,r=this.v0,a=this.v1,s=this.v2;return i.set(Ka(t,r.x,a.x,s.x),Ka(t,r.y,a.y,s.y),Ka(t,r.z,a.z,s.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Ef extends ci{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ct){const i=e,r=this.points,a=(r.length-1)*t,s=Math.floor(a),o=a-s,l=r[s===0?s:s-1],c=r[s],h=r[s>r.length-2?r.length-1:s+1],u=r[s>r.length-3?r.length-1:s+2];return i.set(mu(o,l.x,c.x,h.x,u.x),mu(o,l.y,c.y,h.y,u.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const r=t.points[e];this.points.push(r.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const r=this.points[e];t.points.push(r.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const r=t.points[e];this.points.push(new ct().fromArray(r))}return this}}var tc=Object.freeze({__proto__:null,ArcCurve:m_,CatmullRomCurve3:g_,CubicBezierCurve:Mf,CubicBezierCurve3:w_,EllipseCurve:Lc,LineCurve:Sf,LineCurve3:E_,QuadraticBezierCurve:wf,QuadraticBezierCurve3:T_,SplineCurve:Ef});class A_ extends ci{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new tc[i](e,t))}return this}getPoint(t,e){const i=t*this.getLength(),r=this.getCurveLengths();let a=0;for(;a<r.length;){if(r[a]>=i){const s=r[a]-i,o=this.curves[a],l=o.getLength(),c=l===0?0:1-s/l;return o.getPointAt(c,e)}a++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let i=0,r=this.curves.length;i<r;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let i;for(let r=0,a=this.curves;r<a.length;r++){const s=a[r],o=s.isEllipseCurve?t*2:s.isLineCurve||s.isLineCurve3?1:s.isSplineCurve?t*s.points.length:t,l=s.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const r=t.curves[e];this.curves.push(r.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){const r=this.curves[e];t.curves.push(r.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const r=t.curves[e];this.curves.push(new tc[r.type]().fromJSON(r))}return this}}class gu extends A_{constructor(t){super(),this.type="Path",this.currentPoint=new ct,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const i=new Sf(this.currentPoint.clone(),new ct(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,r){const a=new wf(this.currentPoint.clone(),new ct(t,e),new ct(i,r));return this.curves.push(a),this.currentPoint.set(i,r),this}bezierCurveTo(t,e,i,r,a,s){const o=new Mf(this.currentPoint.clone(),new ct(t,e),new ct(i,r),new ct(a,s));return this.curves.push(o),this.currentPoint.set(a,s),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),i=new Ef(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,r,a,s){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,r,a,s),this}absarc(t,e,i,r,a,s){return this.absellipse(t,e,i,i,r,a,s),this}ellipse(t,e,i,r,a,s,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,i,r,a,s,o,l),this}absellipse(t,e,i,r,a,s,o,l){const c=new Lc(t,e,i,r,a,s,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Uc extends ve{constructor(t=1,e=32,i=0,r=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:r},e=Math.max(3,e);const a=[],s=[],o=[],l=[],c=new F,h=new ct;s.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){const f=i+u/e*r;c.x=t*Math.cos(f),c.y=t*Math.sin(f),s.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(s[d]/t+1)/2,h.y=(s[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)a.push(u,u+1,0);this.setIndex(a),this.setAttribute("position",new Nt(s,3)),this.setAttribute("normal",new Nt(o,3)),this.setAttribute("uv",new Nt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Uc(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class cs extends ve{constructor(t=1,e=1,i=1,r=32,a=1,s=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:r,heightSegments:a,openEnded:s,thetaStart:o,thetaLength:l};const c=this;r=Math.floor(r),a=Math.floor(a);const h=[],u=[],d=[],f=[];let m=0;const _=[],g=i/2;let p=0;b(),s===!1&&(t>0&&x(!0),e>0&&x(!1)),this.setIndex(h),this.setAttribute("position",new Nt(u,3)),this.setAttribute("normal",new Nt(d,3)),this.setAttribute("uv",new Nt(f,2));function b(){const v=new F,E=new F;let T=0;const C=(e-t)/i;for(let R=0;R<=a;R++){const M=[],y=R/a,D=y*(e-t)+t;for(let z=0;z<=r;z++){const O=z/r,H=O*l+o,J=Math.sin(H),W=Math.cos(H);E.x=D*J,E.y=-y*i+g,E.z=D*W,u.push(E.x,E.y,E.z),v.set(J,C,W).normalize(),d.push(v.x,v.y,v.z),f.push(O,1-y),M.push(m++)}_.push(M)}for(let R=0;R<r;R++)for(let M=0;M<a;M++){const y=_[M][R],D=_[M+1][R],z=_[M+1][R+1],O=_[M][R+1];(t>0||M!==0)&&(h.push(y,D,O),T+=3),(e>0||M!==a-1)&&(h.push(D,z,O),T+=3)}c.addGroup(p,T,0),p+=T}function x(v){const E=m,T=new ct,C=new F;let R=0;const M=v===!0?t:e,y=v===!0?1:-1;for(let z=1;z<=r;z++)u.push(0,g*y,0),d.push(0,y,0),f.push(.5,.5),m++;const D=m;for(let z=0;z<=r;z++){const H=z/r*l+o,J=Math.cos(H),W=Math.sin(H);C.x=M*W,C.y=g*y,C.z=M*J,u.push(C.x,C.y,C.z),d.push(0,y,0),T.x=J*.5+.5,T.y=W*.5*y+.5,f.push(T.x,T.y),m++}for(let z=0;z<r;z++){const O=E+z,H=D+z;v===!0?h.push(H,H+1,O):h.push(H+1,H,O),R+=3}c.addGroup(p,R,v===!0?1:2),p+=R}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new cs(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Ic extends ve{constructor(t=[],e=[],i=1,r=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:r};const a=[],s=[];o(r),c(i),h(),this.setAttribute("position",new Nt(a,3)),this.setAttribute("normal",new Nt(a.slice(),3)),this.setAttribute("uv",new Nt(s,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(b){const x=new F,v=new F,E=new F;for(let T=0;T<e.length;T+=3)f(e[T+0],x),f(e[T+1],v),f(e[T+2],E),l(x,v,E,b)}function l(b,x,v,E){const T=E+1,C=[];for(let R=0;R<=T;R++){C[R]=[];const M=b.clone().lerp(v,R/T),y=x.clone().lerp(v,R/T),D=T-R;for(let z=0;z<=D;z++)z===0&&R===T?C[R][z]=M:C[R][z]=M.clone().lerp(y,z/D)}for(let R=0;R<T;R++)for(let M=0;M<2*(T-R)-1;M++){const y=Math.floor(M/2);M%2===0?(d(C[R][y+1]),d(C[R+1][y]),d(C[R][y])):(d(C[R][y+1]),d(C[R+1][y+1]),d(C[R+1][y]))}}function c(b){const x=new F;for(let v=0;v<a.length;v+=3)x.x=a[v+0],x.y=a[v+1],x.z=a[v+2],x.normalize().multiplyScalar(b),a[v+0]=x.x,a[v+1]=x.y,a[v+2]=x.z}function h(){const b=new F;for(let x=0;x<a.length;x+=3){b.x=a[x+0],b.y=a[x+1],b.z=a[x+2];const v=g(b)/2/Math.PI+.5,E=p(b)/Math.PI+.5;s.push(v,1-E)}m(),u()}function u(){for(let b=0;b<s.length;b+=6){const x=s[b+0],v=s[b+2],E=s[b+4],T=Math.max(x,v,E),C=Math.min(x,v,E);T>.9&&C<.1&&(x<.2&&(s[b+0]+=1),v<.2&&(s[b+2]+=1),E<.2&&(s[b+4]+=1))}}function d(b){a.push(b.x,b.y,b.z)}function f(b,x){const v=b*3;x.x=t[v+0],x.y=t[v+1],x.z=t[v+2]}function m(){const b=new F,x=new F,v=new F,E=new F,T=new ct,C=new ct,R=new ct;for(let M=0,y=0;M<a.length;M+=9,y+=6){b.set(a[M+0],a[M+1],a[M+2]),x.set(a[M+3],a[M+4],a[M+5]),v.set(a[M+6],a[M+7],a[M+8]),T.set(s[y+0],s[y+1]),C.set(s[y+2],s[y+3]),R.set(s[y+4],s[y+5]),E.copy(b).add(x).add(v).divideScalar(3);const D=g(E);_(T,y+0,b,D),_(C,y+2,x,D),_(R,y+4,v,D)}}function _(b,x,v,E){E<0&&b.x===1&&(s[x]=b.x-1),v.x===0&&v.z===0&&(s[x]=E/2/Math.PI+.5)}function g(b){return Math.atan2(b.z,-b.x)}function p(b){return Math.atan2(-b.y,Math.sqrt(b.x*b.x+b.z*b.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ic(t.vertices,t.indices,t.radius,t.details)}}class Tf extends gu{constructor(t){super(t),this.uuid=wi(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let i=0,r=this.holes.length;i<r;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const r=t.holes[e];this.holes.push(r.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){const r=this.holes[e];t.holes.push(r.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const r=t.holes[e];this.holes.push(new gu().fromJSON(r))}return this}}const R_={triangulate:function(n,t,e=2){const i=t&&t.length,r=i?t[0]*e:n.length;let a=Af(n,0,r,e,!0);const s=[];if(!a||a.next===a.prev)return s;let o,l,c,h,u,d,f;if(i&&(a=F_(n,t,a,e)),n.length>80*e){o=c=n[0],l=h=n[1];for(let m=e;m<r;m+=e)u=n[m],d=n[m+1],u<o&&(o=u),d<l&&(l=d),u>c&&(c=u),d>h&&(h=d);f=Math.max(c-o,h-l),f=f!==0?32767/f:0}return hs(a,s,e,o,l,f,0),s}};function Af(n,t,e,i,r){let a,s;if(r===W_(n,t,e,i)>0)for(a=t;a<e;a+=i)s=bu(a,n[a],n[a+1],s);else for(a=e-i;a>=t;a-=i)s=bu(a,n[a],n[a+1],s);return s&&Fo(s,s.next)&&(fs(s),s=s.next),s}function yr(n,t){if(!n)return n;t||(t=n);let e=n,i;do if(i=!1,!e.steiner&&(Fo(e,e.next)||Se(e.prev,e,e.next)===0)){if(fs(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function hs(n,t,e,i,r,a,s){if(!n)return;!s&&a&&O_(n,i,r,a);let o=n,l,c;for(;n.prev!==n.next;){if(l=n.prev,c=n.next,a?P_(n,i,r,a):C_(n)){t.push(l.i/e|0),t.push(n.i/e|0),t.push(c.i/e|0),fs(n),n=c.next,o=c.next;continue}if(n=c,n===o){s?s===1?(n=D_(yr(n),t,e),hs(n,t,e,i,r,a,2)):s===2&&L_(n,t,e,i,r,a):hs(yr(n),t,e,i,r,a,1);break}}}function C_(n){const t=n.prev,e=n,i=n.next;if(Se(t,e,i)>=0)return!1;const r=t.x,a=e.x,s=i.x,o=t.y,l=e.y,c=i.y,h=r<a?r<s?r:s:a<s?a:s,u=o<l?o<c?o:c:l<c?l:c,d=r>a?r>s?r:s:a>s?a:s,f=o>l?o>c?o:c:l>c?l:c;let m=i.next;for(;m!==t;){if(m.x>=h&&m.x<=d&&m.y>=u&&m.y<=f&&Jr(r,o,a,l,s,c,m.x,m.y)&&Se(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function P_(n,t,e,i){const r=n.prev,a=n,s=n.next;if(Se(r,a,s)>=0)return!1;const o=r.x,l=a.x,c=s.x,h=r.y,u=a.y,d=s.y,f=o<l?o<c?o:c:l<c?l:c,m=h<u?h<d?h:d:u<d?u:d,_=o>l?o>c?o:c:l>c?l:c,g=h>u?h>d?h:d:u>d?u:d,p=ec(f,m,t,e,i),b=ec(_,g,t,e,i);let x=n.prevZ,v=n.nextZ;for(;x&&x.z>=p&&v&&v.z<=b;){if(x.x>=f&&x.x<=_&&x.y>=m&&x.y<=g&&x!==r&&x!==s&&Jr(o,h,l,u,c,d,x.x,x.y)&&Se(x.prev,x,x.next)>=0||(x=x.prevZ,v.x>=f&&v.x<=_&&v.y>=m&&v.y<=g&&v!==r&&v!==s&&Jr(o,h,l,u,c,d,v.x,v.y)&&Se(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;x&&x.z>=p;){if(x.x>=f&&x.x<=_&&x.y>=m&&x.y<=g&&x!==r&&x!==s&&Jr(o,h,l,u,c,d,x.x,x.y)&&Se(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;v&&v.z<=b;){if(v.x>=f&&v.x<=_&&v.y>=m&&v.y<=g&&v!==r&&v!==s&&Jr(o,h,l,u,c,d,v.x,v.y)&&Se(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function D_(n,t,e){let i=n;do{const r=i.prev,a=i.next.next;!Fo(r,a)&&Rf(r,i,i.next,a)&&us(r,a)&&us(a,r)&&(t.push(r.i/e|0),t.push(i.i/e|0),t.push(a.i/e|0),fs(i),fs(i.next),i=n=a),i=i.next}while(i!==n);return yr(i)}function L_(n,t,e,i,r,a){let s=n;do{let o=s.next.next;for(;o!==s.prev;){if(s.i!==o.i&&G_(s,o)){let l=Cf(s,o);s=yr(s,s.next),l=yr(l,l.next),hs(s,t,e,i,r,a,0),hs(l,t,e,i,r,a,0);return}o=o.next}s=s.next}while(s!==n)}function F_(n,t,e,i){const r=[];let a,s,o,l,c;for(a=0,s=t.length;a<s;a++)o=t[a]*i,l=a<s-1?t[a+1]*i:n.length,c=Af(n,o,l,i,!1),c===c.next&&(c.steiner=!0),r.push(B_(c));for(r.sort(U_),a=0;a<r.length;a++)e=I_(r[a],e);return e}function U_(n,t){return n.x-t.x}function I_(n,t){const e=N_(n,t);if(!e)return t;const i=Cf(e,n);return yr(i,i.next),yr(e,e.next)}function N_(n,t){let e=t,i=-1/0,r;const a=n.x,s=n.y;do{if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){const d=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=a&&d>i&&(i=d,r=e.x<e.next.x?e:e.next,d===a))return r}e=e.next}while(e!==t);if(!r)return null;const o=r,l=r.x,c=r.y;let h=1/0,u;e=r;do a>=e.x&&e.x>=l&&a!==e.x&&Jr(s<c?a:i,s,l,c,s<c?i:a,s,e.x,e.y)&&(u=Math.abs(s-e.y)/(a-e.x),us(e,n)&&(u<h||u===h&&(e.x>r.x||e.x===r.x&&k_(r,e)))&&(r=e,h=u)),e=e.next;while(e!==o);return r}function k_(n,t){return Se(n.prev,n,t.prev)<0&&Se(t.next,n,n.next)<0}function O_(n,t,e,i){let r=n;do r.z===0&&(r.z=ec(r.x,r.y,t,e,i)),r.prevZ=r.prev,r.nextZ=r.next,r=r.next;while(r!==n);r.prevZ.nextZ=null,r.prevZ=null,z_(r)}function z_(n){let t,e,i,r,a,s,o,l,c=1;do{for(e=n,n=null,a=null,s=0;e;){for(s++,i=e,o=0,t=0;t<c&&(o++,i=i.nextZ,!!i);t++);for(l=c;o>0||l>0&&i;)o!==0&&(l===0||!i||e.z<=i.z)?(r=e,e=e.nextZ,o--):(r=i,i=i.nextZ,l--),a?a.nextZ=r:n=r,r.prevZ=a,a=r;e=i}a.nextZ=null,c*=2}while(s>1);return n}function ec(n,t,e,i,r){return n=(n-e)*r|0,t=(t-i)*r|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,n|t<<1}function B_(n){let t=n,e=n;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==n);return e}function Jr(n,t,e,i,r,a,s,o){return(r-s)*(t-o)>=(n-s)*(a-o)&&(n-s)*(i-o)>=(e-s)*(t-o)&&(e-s)*(a-o)>=(r-s)*(i-o)}function G_(n,t){return n.next.i!==t.i&&n.prev.i!==t.i&&!H_(n,t)&&(us(n,t)&&us(t,n)&&V_(n,t)&&(Se(n.prev,n,t.prev)||Se(n,t.prev,t))||Fo(n,t)&&Se(n.prev,n,n.next)>0&&Se(t.prev,t,t.next)>0)}function Se(n,t,e){return(t.y-n.y)*(e.x-t.x)-(t.x-n.x)*(e.y-t.y)}function Fo(n,t){return n.x===t.x&&n.y===t.y}function Rf(n,t,e,i){const r=no(Se(n,t,e)),a=no(Se(n,t,i)),s=no(Se(e,i,n)),o=no(Se(e,i,t));return!!(r!==a&&s!==o||r===0&&eo(n,e,t)||a===0&&eo(n,i,t)||s===0&&eo(e,n,i)||o===0&&eo(e,t,i))}function eo(n,t,e){return t.x<=Math.max(n.x,e.x)&&t.x>=Math.min(n.x,e.x)&&t.y<=Math.max(n.y,e.y)&&t.y>=Math.min(n.y,e.y)}function no(n){return n>0?1:n<0?-1:0}function H_(n,t){let e=n;do{if(e.i!==n.i&&e.next.i!==n.i&&e.i!==t.i&&e.next.i!==t.i&&Rf(e,e.next,n,t))return!0;e=e.next}while(e!==n);return!1}function us(n,t){return Se(n.prev,n,n.next)<0?Se(n,t,n.next)>=0&&Se(n,n.prev,t)>=0:Se(n,t,n.prev)<0||Se(n,n.next,t)<0}function V_(n,t){let e=n,i=!1;const r=(n.x+t.x)/2,a=(n.y+t.y)/2;do e.y>a!=e.next.y>a&&e.next.y!==e.y&&r<(e.next.x-e.x)*(a-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==n);return i}function Cf(n,t){const e=new nc(n.i,n.x,n.y),i=new nc(t.i,t.x,t.y),r=n.next,a=t.prev;return n.next=t,t.prev=n,e.next=r,r.prev=e,i.next=e,e.prev=i,a.next=i,i.prev=a,i}function bu(n,t,e,i){const r=new nc(n,t,e);return i?(r.next=i.next,r.prev=i,i.next.prev=r,i.next=r):(r.prev=r,r.next=r),r}function fs(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function nc(n,t,e){this.i=n,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function W_(n,t,e,i){let r=0;for(let a=t,s=e-i;a<e;a+=i)r+=(n[s]-n[a])*(n[a+1]+n[s+1]),s=a;return r}class Za{static area(t){const e=t.length;let i=0;for(let r=e-1,a=0;a<e;r=a++)i+=t[r].x*t[a].y-t[a].x*t[r].y;return i*.5}static isClockWise(t){return Za.area(t)<0}static triangulateShape(t,e){const i=[],r=[],a=[];_u(t),vu(i,t);let s=t.length;e.forEach(_u);for(let l=0;l<e.length;l++)r.push(s),s+=e[l].length,vu(i,e[l]);const o=R_.triangulate(i,r);for(let l=0;l<o.length;l+=3)a.push(o.slice(l,l+3));return a}}function _u(n){const t=n.length;t>2&&n[t-1].equals(n[0])&&n.pop()}function vu(n,t){for(let e=0;e<t.length;e++)n.push(t[e].x),n.push(t[e].y)}class Nc extends ve{constructor(t=new Tf([new ct(.5,.5),new ct(-.5,.5),new ct(-.5,-.5),new ct(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const i=this,r=[],a=[];for(let o=0,l=t.length;o<l;o++){const c=t[o];s(c)}this.setAttribute("position",new Nt(r,3)),this.setAttribute("uv",new Nt(a,2)),this.computeVertexNormals();function s(o){const l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1;let d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,m=e.bevelSize!==void 0?e.bevelSize:f-.1,_=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3;const p=e.extrudePath,b=e.UVGenerator!==void 0?e.UVGenerator:X_;let x,v=!1,E,T,C,R;p&&(x=p.getSpacedPoints(h),v=!0,d=!1,E=p.computeFrenetFrames(h,!1),T=new F,C=new F,R=new F),d||(g=0,f=0,m=0,_=0);const M=o.extractPoints(c);let y=M.shape;const D=M.holes;if(!Za.isClockWise(y)){y=y.reverse();for(let Q=0,rt=D.length;Q<rt;Q++){const L=D[Q];Za.isClockWise(L)&&(D[Q]=L.reverse())}}const O=Za.triangulateShape(y,D),H=y;for(let Q=0,rt=D.length;Q<rt;Q++){const L=D[Q];y=y.concat(L)}function J(Q,rt,L){return rt||console.error("THREE.ExtrudeGeometry: vec does not exist"),Q.clone().addScaledVector(rt,L)}const W=y.length,it=O.length;function X(Q,rt,L){let Ct,et,xt;const lt=Q.x-rt.x,Lt=Q.y-rt.y,_t=L.x-Q.x,A=L.y-Q.y,S=lt*lt+Lt*Lt,k=lt*A-Lt*_t;if(Math.abs(k)>Number.EPSILON){const j=Math.sqrt(S),tt=Math.sqrt(_t*_t+A*A),Y=rt.x-Lt/j,Et=rt.y+lt/j,ft=L.x-A/tt,vt=L.y+_t/tt,Kt=((ft-Y)*A-(vt-Et)*_t)/(lt*A-Lt*_t);Ct=Y+lt*Kt-Q.x,et=Et+Lt*Kt-Q.y;const nt=Ct*Ct+et*et;if(nt<=2)return new ct(Ct,et);xt=Math.sqrt(nt/2)}else{let j=!1;lt>Number.EPSILON?_t>Number.EPSILON&&(j=!0):lt<-Number.EPSILON?_t<-Number.EPSILON&&(j=!0):Math.sign(Lt)===Math.sign(A)&&(j=!0),j?(Ct=-Lt,et=lt,xt=Math.sqrt(S)):(Ct=lt,et=Lt,xt=Math.sqrt(S/2))}return new ct(Ct/xt,et/xt)}const ht=[];for(let Q=0,rt=H.length,L=rt-1,Ct=Q+1;Q<rt;Q++,L++,Ct++)L===rt&&(L=0),Ct===rt&&(Ct=0),ht[Q]=X(H[Q],H[L],H[Ct]);const bt=[];let St,Gt=ht.concat();for(let Q=0,rt=D.length;Q<rt;Q++){const L=D[Q];St=[];for(let Ct=0,et=L.length,xt=et-1,lt=Ct+1;Ct<et;Ct++,xt++,lt++)xt===et&&(xt=0),lt===et&&(lt=0),St[Ct]=X(L[Ct],L[xt],L[lt]);bt.push(St),Gt=Gt.concat(St)}for(let Q=0;Q<g;Q++){const rt=Q/g,L=f*Math.cos(rt*Math.PI/2),Ct=m*Math.sin(rt*Math.PI/2)+_;for(let et=0,xt=H.length;et<xt;et++){const lt=J(H[et],ht[et],Ct);ot(lt.x,lt.y,-L)}for(let et=0,xt=D.length;et<xt;et++){const lt=D[et];St=bt[et];for(let Lt=0,_t=lt.length;Lt<_t;Lt++){const A=J(lt[Lt],St[Lt],Ct);ot(A.x,A.y,-L)}}}const ae=m+_;for(let Q=0;Q<W;Q++){const rt=d?J(y[Q],Gt[Q],ae):y[Q];v?(C.copy(E.normals[0]).multiplyScalar(rt.x),T.copy(E.binormals[0]).multiplyScalar(rt.y),R.copy(x[0]).add(C).add(T),ot(R.x,R.y,R.z)):ot(rt.x,rt.y,0)}for(let Q=1;Q<=h;Q++)for(let rt=0;rt<W;rt++){const L=d?J(y[rt],Gt[rt],ae):y[rt];v?(C.copy(E.normals[Q]).multiplyScalar(L.x),T.copy(E.binormals[Q]).multiplyScalar(L.y),R.copy(x[Q]).add(C).add(T),ot(R.x,R.y,R.z)):ot(L.x,L.y,u/h*Q)}for(let Q=g-1;Q>=0;Q--){const rt=Q/g,L=f*Math.cos(rt*Math.PI/2),Ct=m*Math.sin(rt*Math.PI/2)+_;for(let et=0,xt=H.length;et<xt;et++){const lt=J(H[et],ht[et],Ct);ot(lt.x,lt.y,u+L)}for(let et=0,xt=D.length;et<xt;et++){const lt=D[et];St=bt[et];for(let Lt=0,_t=lt.length;Lt<_t;Lt++){const A=J(lt[Lt],St[Lt],Ct);v?ot(A.x,A.y+x[h-1].y,x[h-1].x+L):ot(A.x,A.y,u+L)}}}$(),at();function $(){const Q=r.length/3;if(d){let rt=0,L=W*rt;for(let Ct=0;Ct<it;Ct++){const et=O[Ct];Dt(et[2]+L,et[1]+L,et[0]+L)}rt=h+g*2,L=W*rt;for(let Ct=0;Ct<it;Ct++){const et=O[Ct];Dt(et[0]+L,et[1]+L,et[2]+L)}}else{for(let rt=0;rt<it;rt++){const L=O[rt];Dt(L[2],L[1],L[0])}for(let rt=0;rt<it;rt++){const L=O[rt];Dt(L[0]+W*h,L[1]+W*h,L[2]+W*h)}}i.addGroup(Q,r.length/3-Q,0)}function at(){const Q=r.length/3;let rt=0;wt(H,rt),rt+=H.length;for(let L=0,Ct=D.length;L<Ct;L++){const et=D[L];wt(et,rt),rt+=et.length}i.addGroup(Q,r.length/3-Q,1)}function wt(Q,rt){let L=Q.length;for(;--L>=0;){const Ct=L;let et=L-1;et<0&&(et=Q.length-1);for(let xt=0,lt=h+g*2;xt<lt;xt++){const Lt=W*xt,_t=W*(xt+1),A=rt+Ct+Lt,S=rt+et+Lt,k=rt+et+_t,j=rt+Ct+_t;zt(A,S,k,j)}}}function ot(Q,rt,L){l.push(Q),l.push(rt),l.push(L)}function Dt(Q,rt,L){kt(Q),kt(rt),kt(L);const Ct=r.length/3,et=b.generateTopUV(i,r,Ct-3,Ct-2,Ct-1);Qt(et[0]),Qt(et[1]),Qt(et[2])}function zt(Q,rt,L,Ct){kt(Q),kt(rt),kt(Ct),kt(rt),kt(L),kt(Ct);const et=r.length/3,xt=b.generateSideWallUV(i,r,et-6,et-3,et-2,et-1);Qt(xt[0]),Qt(xt[1]),Qt(xt[3]),Qt(xt[1]),Qt(xt[2]),Qt(xt[3])}function kt(Q){r.push(l[Q*3+0]),r.push(l[Q*3+1]),r.push(l[Q*3+2])}function Qt(Q){a.push(Q.x),a.push(Q.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,i=this.parameters.options;return q_(e,i,t)}static fromJSON(t,e){const i=[];for(let a=0,s=t.shapes.length;a<s;a++){const o=e[t.shapes[a]];i.push(o)}const r=t.options.extrudePath;return r!==void 0&&(t.options.extrudePath=new tc[r.type]().fromJSON(r)),new Nc(i,t.options)}}const X_={generateTopUV:function(n,t,e,i,r){const a=t[e*3],s=t[e*3+1],o=t[i*3],l=t[i*3+1],c=t[r*3],h=t[r*3+1];return[new ct(a,s),new ct(o,l),new ct(c,h)]},generateSideWallUV:function(n,t,e,i,r,a){const s=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[i*3],h=t[i*3+1],u=t[i*3+2],d=t[r*3],f=t[r*3+1],m=t[r*3+2],_=t[a*3],g=t[a*3+1],p=t[a*3+2];return Math.abs(o-h)<Math.abs(s-c)?[new ct(s,1-l),new ct(c,1-u),new ct(d,1-m),new ct(_,1-p)]:[new ct(o,1-l),new ct(h,1-u),new ct(f,1-m),new ct(g,1-p)]}};function q_(n,t,e){if(e.shapes=[],Array.isArray(n))for(let i=0,r=n.length;i<r;i++){const a=n[i];e.shapes.push(a.uuid)}else e.shapes.push(n.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class kc extends Ic{constructor(t=1,e=0){const i=(1+Math.sqrt(5))/2,r=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],a=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(r,a,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new kc(t.radius,t.detail)}}class Uo extends ve{constructor(t=1,e=32,i=16,r=0,a=Math.PI*2,s=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:r,phiLength:a,thetaStart:s,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const l=Math.min(s+o,Math.PI);let c=0;const h=[],u=new F,d=new F,f=[],m=[],_=[],g=[];for(let p=0;p<=i;p++){const b=[],x=p/i;let v=0;p===0&&s===0?v=.5/e:p===i&&l===Math.PI&&(v=-.5/e);for(let E=0;E<=e;E++){const T=E/e;u.x=-t*Math.cos(r+T*a)*Math.sin(s+x*o),u.y=t*Math.cos(s+x*o),u.z=t*Math.sin(r+T*a)*Math.sin(s+x*o),m.push(u.x,u.y,u.z),d.copy(u).normalize(),_.push(d.x,d.y,d.z),g.push(T+v,1-x),b.push(c++)}h.push(b)}for(let p=0;p<i;p++)for(let b=0;b<e;b++){const x=h[p][b+1],v=h[p][b],E=h[p+1][b],T=h[p+1][b+1];(p!==0||s>0)&&f.push(x,v,T),(p!==i-1||l<Math.PI)&&f.push(v,E,T)}this.setIndex(f),this.setAttribute("position",new Nt(m,3)),this.setAttribute("normal",new Nt(_,3)),this.setAttribute("uv",new Nt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Uo(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class go extends ve{constructor(t=1,e=.4,i=12,r=48,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:r,arc:a},i=Math.floor(i),r=Math.floor(r);const s=[],o=[],l=[],c=[],h=new F,u=new F,d=new F;for(let f=0;f<=i;f++)for(let m=0;m<=r;m++){const _=m/r*a,g=f/i*Math.PI*2;u.x=(t+e*Math.cos(g))*Math.cos(_),u.y=(t+e*Math.cos(g))*Math.sin(_),u.z=e*Math.sin(g),o.push(u.x,u.y,u.z),h.x=t*Math.cos(_),h.y=t*Math.sin(_),d.subVectors(u,h).normalize(),l.push(d.x,d.y,d.z),c.push(m/r),c.push(f/i)}for(let f=1;f<=i;f++)for(let m=1;m<=r;m++){const _=(r+1)*f+m-1,g=(r+1)*(f-1)+m-1,p=(r+1)*(f-1)+m,b=(r+1)*f+m;s.push(_,g,b),s.push(g,p,b)}this.setIndex(s),this.setAttribute("position",new Nt(o,3)),this.setAttribute("normal",new Nt(l,3)),this.setAttribute("uv",new Nt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new go(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Ci extends Ma{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new Xt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Xt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $n,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Pf extends je{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Xt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class j_ extends Pf{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(je.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Xt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Ll=new re,xu=new F,yu=new F;class Y_{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ct(512,512),this.map=null,this.mapPass=null,this.matrix=new re,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Cc,this._frameExtents=new ct(1,1),this._viewportCount=1,this._viewports=[new Me(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,i=this.matrix;xu.setFromMatrixPosition(t.matrixWorld),e.position.copy(xu),yu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(yu),e.updateMatrixWorld(),Ll.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ll),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(Ll)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class $_ extends Y_{constructor(){super(new mf(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class K_ extends Pf{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(je.DEFAULT_UP),this.updateMatrix(),this.target=new je,this.shadow=new $_}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}const Mu=new re;class J_{constructor(t,e,i=0,r=1/0){this.ray=new Tc(t,e),this.near=i,this.far=r,this.camera=null,this.layers=new Ac,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Mu.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Mu),this}intersectObject(t,e=!0,i=[]){return ic(t,this,i,e),i.sort(Su),i}intersectObjects(t,e=!0,i=[]){for(let r=0,a=t.length;r<a;r++)ic(t[r],this,i,e);return i.sort(Su),i}}function Su(n,t){return n.distance-t.distance}function ic(n,t,e,i){let r=!0;if(n.layers.test(t.layers)&&n.raycast(t,e)===!1&&(r=!1),r===!0&&i===!0){const a=n.children;for(let s=0,o=a.length;s<o;s++)ic(a[s],t,e,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ec}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ec);const Rn=5600,qe=Rn/2,vn=448,ds=Rn/vn;function oi(n){let t=n>>>0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}const qi=(n,t,e)=>Math.max(t,Math.min(e,n)),rn=(n,t,e)=>n+(t-n)*e,Fn=(n,t,e)=>(e=qi((e-n)/(t-n),0,1),e*e*(3-2*e)),Xa=(n,t)=>{let e=Math.imul(n,374761393)+Math.imul(t,668265263)|0;return e=Math.imul(e^e>>>13,1274126177),((e^e>>>16)>>>0)/4294967296};function Io(n,t){const e=Math.floor(n),i=Math.floor(t);let r=n-e,a=t-i;return r=r*r*(3-2*r),a=a*a*(3-2*a),rn(rn(Xa(e,i),Xa(e+1,i),r),rn(Xa(e,i+1),Xa(e+1,i+1),r),a)}function Hi(n,t,e=4){let i=0,r=.5,a=0;for(let s=0;s<e;s++)i+=r*Io(n,t),a+=r,n=n*2.03+17,t=t*2.03+31,r*=.5;return i/a}function No(n,t=12){const e=[],i=r=>n[qi(r,0,n.length-1)];for(let r=0;r<n.length-1;r++){const a=i(r-1),s=i(r),o=i(r+1),l=i(r+2),c=Math.max(1,Math.round(Math.hypot(o[0]-s[0],o[1]-s[1])/t));for(let h=0;h<c;h++){const u=h/c,d=f=>.5*(2*s[f]+(o[f]-a[f])*u+(2*a[f]-5*s[f]+4*o[f]-l[f])*u*u+(3*s[f]-a[f]-3*o[f]+l[f])*u*u*u);e.push([d(0),d(1)])}}return e.push([...n[n.length-1]]),e}function Oc(n,t,e){let i=1e18;for(let r=0;r<n.length-1;r++){const a=n[r],s=n[r+1],o=s[0]-a[0],l=s[1]-a[1],c=qi(((t-a[0])*o+(e-a[1])*l)/(o*o+l*l||1),0,1),h=t-a[0]-o*c,u=e-a[1]-l*c,d=h*h+u*u;d<i&&(i=d)}return Math.sqrt(i)}const Wi=No([[-9e3,-1600],[-4500,-1e3],[-2700,-720],[-1800,-260],[-1e3,-340],[-560,-150],[-200,60],[250,10],[600,40],[1050,330],[1800,480],[2600,980],[4500,1400],[9e3,1700]],45),Pi=n=>16-qi(n,-5e3,5e3)*.004,pe={x:1720,z:-760,r:270};pe.y=Pi(pe.x)+12;const Z_=[[900,-440,130,26],[-930,450,130,13],[-330,-480,120,5]],zc=(n,t)=>{const e=Math.atan2(t-pe.z,n-pe.x);return pe.r*(1+.16*Math.sin(e*2+1)+.09*Math.sin(e*5))};function Bc(n,t){const e=Oc(Wi,n,t),i=Pi(n),r=t>0?1:0;let a=i+3+Math.min(e,900)*.011+(Hi(n/210,t/210,3)-.5)*5*Fn(40,200,e);const s=Fn(560,2300,e+(Hi(n/700+5,t/700,2)-.5)*620),o=1-Math.abs(Hi(n/900+9,t/900+r*40,4)*2-1);a+=s*(110+230*o*o+70*(Hi(n/260,t/260,4)-.4))+Fn(1800,5200,e)*240*Hi(n/1500,t/1500+3,3);for(const h of Z_){const u=Math.hypot(n-h[0],t-h[1])/h[2];u<1&&(a+=h[3]*(1-Fn(.25,1,u)))}const l=zc(n,t),c=Math.hypot(n-pe.x,t-pe.z);return c<l+260&&(a=rn(pe.y-6+9*Fn(l-55,l+35,c),a,Fn(l+20,l+260,c))),e<40&&(a=rn(i-3,a,Fn(12,38,e))),a}const Zr=new Float32Array((vn+1)*(vn+1));for(let n=0;n<=vn;n++)for(let t=0;t<=vn;t++)Zr[n*(vn+1)+t]=Bc(t*ds-qe,n*ds-qe);const Df=Zr;function ii(n,t){const e=qi((n+qe)/ds,0,vn-.001),i=qi((t+qe)/ds,0,vn-.001),r=e|0,a=i|0,s=e-r,o=i-a,l=a*(vn+1)+r,c=Zr[l],h=Zr[l+1],u=Zr[l+vn+1],d=Zr[l+vn+2];return s+o<1?c+(h-c)*s+(u-c)*o:d+(u-d)*(1-s)+(h-d)*(1-o)}const ws=(n,t)=>Math.hypot(ii(n+14,t)-ii(n-14,t),ii(n,t+14)-ii(n,t-14))/28,Dn={x:600,z:40,len:104,w:7};function Q_(n,t){const e=ii(n,t),i=Dn;return Math.abs(n-i.x)<i.w/2+1&&Math.abs(t-i.z)<i.len/2?Math.max(e,Qr(t)):e}const Qr=n=>{const t=(n-Dn.z)/(Dn.len/2);return rn(ii(Dn.x,Dn.z-Dn.len/2),ii(Dn.x,Dn.z+Dn.len/2),(t+1)/2)+(1-t*t)*3.6+.1},Ar=[],Xe=[],rc=(n,t,e,i)=>{let r=e,a=-1;for(let s=0;s<(i??Xe.length);s++){const o=Math.hypot(Xe[s].x-n,Xe[s].z-t);o<r&&(r=o,a=s)}return a},wu=(n,t)=>{if(n===t)return;const e=Math.hypot(Xe[n].x-Xe[t].x,Xe[n].z-Xe[t].z);Xe[n].to.push([t,e]),Xe[t].to.push([n,e])};function we(n,t,e=11){const i=No(t,e),r=Xe.length;let a=-1;Ar.push({w:n,line:i,box:tv(i)}),i.forEach((s,o)=>{const l=Xe.length;Xe.push({x:s[0],z:s[1],to:[],w:n}),a>=0&&wu(a,l);const c=rc(s[0],s[1],o===0||o===i.length-1?24:8,r);c>=0&&wu(l,c),a=l})}const tv=n=>{let t=1e9,e=1e9,i=-1e9,r=-1e9;for(const a of n)t=Math.min(t,a[0]),e=Math.min(e,a[1]),i=Math.max(i,a[0]),r=Math.max(r,a[1]);return[t,e,i,r]};we(6,[[-2790,330],[-2e3,210],[-1300,290],[-830,190],[-640,150],[-440,175],[-180,270],[100,330],[380,300],[600,190],[600,110],[600,-30],[600,-215]]);we(5,[[600,-215],[600,-390],[760,-520],[1050,-560],[1330,-560],[1430,-640]]);we(5,[[600,-215],[430,-215],[180,-260],[-120,-390],[-330,-400],[-760,-560],[-1120,-800],[-1330,-900],[-1560,-1010]]);we(5,[[100,330],[130,520],[60,760],[190,1010],[120,1230],[260,1420],[330,1560]]);we(5,[[100,330],[420,430],[850,640],[1250,800],[1500,890],[1900,1010],[2350,1330],[2790,1560]]);we(3.5,[[-180,270],[-150,190],[-120,112]]);we(4,[[600,-390],[480,-560],[330,-760],[300,-960]]);we(3.5,[[600,-300],[720,-330],[800,-380],[880,-415]],9);we(3,[[-640,150],[-690,60],[-700,-60],[-690,-130]]);we(3,[[-640,150],[-620,250],[-690,360],[-860,420]]);we(3,[[-740,170],[-790,80],[-700,20]]);we(3,[[-1330,-900],[-1370,-800],[-1330,-730]]);we(3,[[-1560,-1010],[-1720,-1080],[-1790,-1190]]);we(3,[[1500,890],[1470,790],[1500,700]]);we(3,[[1500,890],[1540,980],[1500,1070]]);we(3,[[1430,-640],[1410,-760],[1420,-850]]);we(3,[[260,1420],[160,1450],[90,1430]]);we(4,[[600,-215],[690,-205],[752,-190]],9);we(3.5,[[500,-215],[505,-290],[560,-325],[600,-325],[680,-300],[690,-205],[680,-130],[600,-105],[520,-130],[500,-215]],9);we(3,[[430,-215],[440,-150],[500,-100],[520,-130]],9);we(3,[[505,-290],[470,-300],[450,-260],[430,-215]],9);we(3,[[680,-300],[715,-270],[738,-230],[752,-190],[735,-130],[680,-90],[600,-80]],9);we(3,[[560,-325],[570,-352],[600,-350]],9);function Mr(n,t,e=40){let i=1e9;for(const r of Ar){const a=r.box;if(n<a[0]-e||n>a[2]+e||t<a[1]-e||t>a[3]+e)continue;const s=Oc(r.line,n,t)-r.w/2;s<i&&(i=s)}return i}const Rr=(n,t)=>Oc(Wi,n,t),Gc=(n,t)=>Math.hypot(n-pe.x,t-pe.z)-zc(n,t);function Lf(n,t){const e=rc(n.x,n.z,1e9),i=rc(t.x,t.z,1e9);if(e===i||Math.hypot(n.x-t.x,n.z-t.z)<30)return[[n.x,n.z],[t.x,t.z]];const r=new Float64Array(Xe.length).fill(1e18),a=new Int32Array(Xe.length).fill(-1),s=[[0,e]];for(r[e]=0;s.length;){const h=s[0],u=s.pop();if(s.length){s[0]=u;let f=0;for(;;){let m=2*f+1;if(m>=s.length||(m+1<s.length&&s[m+1][0]<s[m][0]&&m++,s[m][0]>=s[f][0]))break;[s[m],s[f]]=[s[f],s[m]],f=m}}const d=h[1];if(d===i)break;if(!(h[0]>r[d]))for(const[f,m]of Xe[d].to){const _=r[d]+m;if(_<r[f]){r[f]=_,a[f]=d,s.push([_,f]);let g=s.length-1;for(;g;){const p=g-1>>1;if(s[p][0]<=s[g][0])break;[s[p],s[g]]=[s[g],s[p]],g=p}}}}const o=[[t.x,t.z]];let l=i,c=0;for(;l>=0&&c++<2e3;)o.push([Xe[l].x,Xe[l].z]),l=a[l];return o.push([n.x,n.z]),o.reverse()}const We={id:"town",name:"Stannerby",x:600,z:-215,r:165},ai=[{id:"thorn",name:"Thornhay",x:-650,z:150,r:190,homes:34,field:560},{id:"cross",name:"Penny Cross",x:100,z:330,r:95,homes:9,field:330},{id:"ash",name:"Ashwold",x:-1330,z:-890,r:140,homes:16,field:240},{id:"fold",name:"Upper Fold",x:240,z:1410,r:135,homes:14,field:260},{id:"barrow",name:"Low Barrow",x:1500,z:890,r:170,homes:25,field:480},{id:"mere",name:"Mereside",x:1410,z:-660,r:150,homes:19,field:330}],Jt=oi(77);{const n=[[We.x,We.z,330],[-330,-462,230],...ai.map(e=>[e.x,e.z,e.r+230])];let t=0;for(const e of Ar)for(let i=8;i<e.line.length-4;i+=7){const[r,a]=e.line[i];if(Math.abs(r)>2600||Math.abs(a)>2600||e.w<5||Rr(r,a)<110||ws(r,a)>.16||n.some(o=>Math.hypot(o[0]-r,o[1]-a)<o[2]))continue;n.push([r,a,300]);let s=[1e9];for(const o of[We,...ai]){const l=Math.hypot(o.x-r,o.z-a);l<s[0]&&o.r>60&&(s=[l,o.name])}ai.push({id:"farm"+t++,name:`A farm near ${s[1]}`,farm:!0,x:r,z:a,r:48,homes:3,field:215})}}const Kn=[],pa=[],Es=[],bo=[],Hc=[],Qa=[],sr={church:[-612,205],tchurch:[560,-262],mill:[-104,98],windmill:[-930,450],priory:[-330,-462],keep:[900,-440],inn:[128,298],alehouse:[-600,128],quarry:[300,-1010],burners:[-1810,-1215],jetty:[1462,-760],shearing:[330,1470]},Ff=[[sr.church,26],[sr.tchurch,24],[sr.mill,14],[sr.priory,62],[sr.inn,17],[sr.alehouse,13],[[600,-215],26]],_o=(n,t,e)=>Ff.every(i=>Math.hypot(i[0][0]-n,i[0][1]-t)>i[1]+e)&&Kn.every(i=>Math.hypot(i.x-n,i.z-t)>i.r+e-1.5);function Uf(n,t,e,i,r){const a=[];for(const o of Ar){let l=Jt()*t;for(let c=0;c<o.line.length-1;c++){const h=o.line[c],u=o.line[c+1],d=Math.hypot(u[0]-h[0],u[1]-h[1]);if(l+=d,l<t)continue;l-=t;const f=(h[0]+u[0])/2,m=(h[1]+u[1])/2,_=Math.hypot(f-n.x,m-n.z);if(_>n.r)continue;const g=-(u[1]-h[1])/d,p=(u[0]-h[0])/d;for(const b of[1,-1])a.push({x:f,z:m,nx:g*b,nz:p*b,w:o.w,d:_+Jt()*40})}}a.sort((o,l)=>o.d-l.d);let s=0;for(const o of a){if(s>=r)break;const l=i[Math.floor(Jt()*i.length)],c=ps[l],h=o.w/2+e*(.8+Jt()*.5)+c.d/2,u=o.x+o.nx*h,d=o.z+o.nz*h;if(!_o(u,d,c.r)||Mr(u,d)<c.d/2-.3||Rr(u,d)<44||Gc(u,d)<34)continue;const f=n.id==="town"?0:(Jt()-.5)*.22;Kn.push({x:u,z:d,a:Math.atan2(-o.nx,-o.nz)+f,kind:l,r:c.r,v:n,s:.94+Jt()*.14,tint:Jt(),door:[u-o.nx*(c.d/2+.8),d-o.nz*(c.d/2+.8)]}),s++;{const m=u+o.nx*(c.d/2+13),_=d+o.nz*(c.d/2+13);Mr(m,_)>(n.id==="town"?7:11)&&_o(m,_,6)&&(n.id!=="town"||Math.hypot(m-n.x,_-n.z)<n.r-14)&&Es.push({x:m,z:_,a:Math.atan2(-o.nx,-o.nz),w:n.id==="town"?8:12+Jt()*6,d:n.id==="town"?12:15+Jt()*4,k:Jt()})}}}const ps={cot:{w:9.5,d:5.6,r:5.6},long:{w:14,d:6,r:7.6},barn:{w:15,d:8,r:8.6},th1:{w:6.4,d:10,r:4.5},th2:{w:7.4,d:10.5,r:4.8}};Uf(We,7.8,.5,["th1","th1","th2","th2"],230);for(const n of ai)Uf(n,15,4.5,["cot","cot","cot","long","barn"],n.homes);for(const n of Kn)n.v.count=(n.v.count||0)+1;const ev=["wheat","barley","fallow"];for(const n of ai){const t=Jt()*.5-.25,e=Math.cos(t),i=Math.sin(t),r=Jt()*0+(n.id==="thorn"?.55:Xa(n.x|0,n.z|0)*6.28);for(let a=-9;a<=9;a++)for(let s=-11;s<=11;s++){const c=a*79+s%2*20,h=s*63,u=n.x+c*e-h*i,d=n.z+c*i+h*e,f=Math.hypot(c,h);if(f>n.field||f<(n.farm?45:70))continue;let m=!0;for(let b=-2;b<=2&&m;b++)for(let x=-2;x<=2&&m;x++){const v=u+b/2*74/2*e-x/2*58/2*i,E=d+b/2*74/2*i+x/2*58/2*e;(Math.abs(v)>qe-30||Mr(v,E)<3.5||Rr(v,E)<52||Gc(v,E)<45||ws(v,E)>(n.id==="fold"?.27:.15)||!_o(v,E,2))&&(m=!1)}if(!m||Es.some(b=>Math.hypot(b.x-u,b.z-d)<48)||pa.some(b=>b.v!==n&&Math.hypot(b.x-u,b.z-d)<82)||Math.hypot(u-600,d+215)<230||Math.hypot(u+330,d+462)<110)continue;const _=Math.floor((Math.atan2(h,c)+r+12.56)%6.283/2.0945)%3,g=Jt()>.5;let p=ev[_];p==="wheat"&&Jt()<.45&&(p="stubble"),n.id==="fold"&&(p=Jt()<.7?"pasture":p),Jt()<.12&&(p="pasture"),pa.push({x:u,z:d,a:t,w:74,d:58,type:p,up:g,v:n,k:Jt()})}}for(const n of pa){const t=Math.cos(n.a),e=Math.sin(n.a);if(n.type==="stubble"){for(let i=-3;i<=3;i++)for(let r=-2;r<=2;r++)if(Jt()<.85){const a=i*10,s=r*11+2;bo.push([n.x+a*t-s*e,n.z+a*e+s*t,Jt()*3])}}if(n.k>.45){const i=n.d/2+2.5;for(let r=-n.w/2;r<n.w/2;r+=2.6)Jt()<.93&&Qa.push([n.x+r*t-i*e,n.z+r*e+i*t,.8+Jt()*.5])}}for(let n=0;n<18;n++){const t=n/18*6.283+.17,e=13+n%2*6,i=600+Math.cos(t)*e,r=-215+Math.sin(t)*e;Mr(i,r)>1.2&&Hc.push([i,r,Math.atan2(-Math.cos(t),-Math.sin(t)),n])}const nv=(n,t,e)=>pa.some(i=>{const r=n-i.x,a=t-i.z;if(r*r+a*a>2800)return!1;const s=Math.cos(i.a),o=Math.sin(i.a);return Math.abs(r*s+a*o)<i.w/2+e&&Math.abs(-r*o+a*s)<i.d/2+e}),Vc=(n,t)=>{const e=Hi(n/420+3,t/420+8,4),i=Rr(n,t);let r=e-.53+Fn(500,1300,i)*.13+(t<0?.03:-.03);return Math.hypot(n+1450,t+950)<800&&(r+=.16),Math.hypot(n-280,t-1450)<520&&(r-=.2),r},ko=[];for(let t=-qe+10;t<qe-10;t+=19)for(let e=-qe+10;e<qe-10;e+=19){const i=e+(Jt()-.5)*16,r=t+(Jt()-.5)*16,a=Vc(i,r),s=Jt()<.012,o=Rr(i,r),l=o>36&&o<60&&Jt()<.22;if(a<.02+Jt()*.05&&!s&&!l||o<34||Gc(i,r)<26||ws(i,r)>.85||Mr(i,r)<5||Math.hypot(i-600,r+215)<205||Math.hypot(i-900,r+440)<90||Math.hypot(i-300,r+1040)<85||Math.hypot(i+930,r-450)<60||Math.hypot(i+1810,r+1215)<24||ai.some(h=>Math.hypot(i-h.x,r-h.z)<h.r*.8&&Jt()<.9)||nv(i,r,4)||!_o(i,r,5)||Ff.some(h=>Math.hypot(h[0][0]-i,h[0][1]-r)<h[1]))continue;const c=ii(i,r)>150+Jt()*70;ko.push({x:i,z:r,s:(.9+Jt()*.65)*(c?.8:1),pine:c||Jt()<.06,t:Jt()})}for(const n of Es)if(n.k>.72)for(let t=0;t<4;t++)ko.push({x:n.x+(t%2?3:-3)+Jt()*2,z:n.z+(t>1?5:-4)+Jt()*2,s:.38+Jt()*.1,t:Jt()});function Wc(n,t,e,i){const r=Hi(n/160,t/160,4),a=Io(n/31,t/31),s=Fn(130,260,e+r*60);let o=88+r*46+a*12,l=98+r*34+a*9,c=58+r*22;o=rn(o,134,s*.75),l=rn(l,122,s*.75),c=rn(c,78,s*.75);const h=Fn(.5,.85,i);o=rn(o,138,h),l=rn(l,132,h),c=rn(c,116,h);const u=Fn(0,.05,Vc(n,t));return o=rn(o,58,u*.85),l=rn(l,62,u*.85),c=rn(c,40,u*.85),[o,l,c]}let qa;function If(n){qa=n.createElement("canvas"),qa.width=qa.height=800;const e=qa.getContext("2d",{willReadFrequently:!0}),i=e.createImageData(800,800);for(let r=0;r<800;r++)for(let a=0;a<800;a++){const s=(a+.5)/800*Rn-qe,o=(r+.5)/800*Rn-qe,l=Wc(s,o,ii(s,o),ws(s,o)),c=(r*800+a)*4;i.data[c]=l[0],i.data[c+1]=l[1],i.data[c+2]=l[2],i.data[c+3]=255}e.putImageData(i,0,0)}const iv={wheat:[196,162,92],stubble:[184,164,116],barley:[142,142,84],fallow:[122,102,78],pasture:[108,118,68]},co={none:0,grass:50,wheat:100,barley:150,stubble:200,fallow:250};function Oo(n,t,e,i,r,a){const s=t/r,o=s>1.6,l=e+r,c=i+r,h=(f,m,_)=>f>e-_&&f<l+_&&m>i-_&&m<c+_;if(n.setTransform(1,0,0,1,0,0),n.globalAlpha=1,n.lineCap=n.lineJoin="round",a)n.fillStyle=`rgb(${co.grass},0,0)`,n.fillRect(0,0,t,t);else{n.imageSmoothingQuality="high";const f=800/Rn;n.drawImage(qa,(e+qe)*f,(i+qe)*f,r*f,r*f,0,0,t,t)}n.setTransform(s,0,0,s,-e*s,-i*s);const u=(f,m,_,g=1)=>{n.globalAlpha=a?1:g,n.lineWidth=m,n.strokeStyle=a?"rgb(0,0,0)":_,n.beginPath(),f.forEach((p,b)=>b?n.lineTo(p[0],p[1]):n.moveTo(p[0],p[1])),n.stroke(),n.globalAlpha=1};a||(u(Wi,96,"#7f9048",.35),u(Wi,70,"#8a7c55",.55)),u(Wi,58,"#6b6248");{n.beginPath();for(let f=0;f<=60;f++){const m=f/60*6.2832,_=zc(pe.x+Math.cos(m),pe.z+Math.sin(m))+14;n.lineTo(pe.x+Math.cos(m)*_,pe.z+Math.sin(m)*_)}n.fillStyle=a?"rgb(0,0,0)":"#8a7f5a",n.fill()}for(const f of[We,...ai])if(h(f.x,f.z,f.r)&&!a){const m=n.createRadialGradient(f.x,f.z,0,f.x,f.z,f.r);m.addColorStop(0,f===We?"rgba(140,122,92,1)":"rgba(142,128,84,.55)"),m.addColorStop(f===We?.92:.4,f===We?"rgba(134,120,88,1)":"rgba(132,128,78,.3)"),m.addColorStop(1,"rgba(130,128,78,0)"),n.fillStyle=m,n.fillRect(f.x-f.r,f.z-f.r,f.r*2,f.r*2)}a&&(n.fillStyle="rgb(0,0,0)",n.beginPath(),n.arc(We.x,We.z,We.r,0,7),n.fill());for(const f of pa){if(!h(f.x,f.z,60))continue;if(n.save(),n.translate(f.x,f.z),n.rotate(f.a),a){n.fillStyle=`rgb(${f.type==="pasture"?50:co[f.type]},0,0)`,n.fillRect(-f.w/2,-f.d/2,f.w,f.d),n.restore();continue}const m=iv[f.type],_=f.up?9:7,g=oi(f.k*1e6),p=(f.up?f.w:f.d)/_;f.type!=="pasture"&&(n.fillStyle="rgba(96,104,52,.8)",n.fillRect(-f.w/2-2,-f.d/2-2,f.w+4,f.d+4));for(let b=0;b<_;b++){const x=.9+g()*.2;n.fillStyle=`rgba(${m[0]*x|0},${m[1]*x|0},${m[2]*x|0},${f.type==="pasture"?.45:1})`,f.up?n.fillRect(-f.w/2+b*p,-f.d/2,p-(f.type==="pasture"?0:.55),f.d):n.fillRect(-f.w/2,-f.d/2+b*p,f.w,p-(f.type==="pasture"?0:.55))}if(o&&f.type!=="pasture"){if(n.strokeStyle="rgba(60,42,20,.2)",n.lineWidth=.28,n.beginPath(),f.up)for(let b=-f.w/2+.5;b<f.w/2;b+=.95)n.moveTo(b,-f.d/2),n.lineTo(b,f.d/2);else for(let b=-f.d/2+.5;b<f.d/2;b+=.95)n.moveTo(-f.w/2,b),n.lineTo(f.w/2,b);n.stroke()}n.restore()}for(const f of Es)if(h(f.x,f.z,20)){if(n.save(),n.translate(f.x,f.z),n.rotate(-f.a),n.fillStyle=a?`rgb(${co.grass},0,0)`:f.k>.72?"rgba(100,112,62,.6)":"rgba(108,94,68,.75)",n.fillRect(-f.w/2,-f.d/2,f.w,f.d),!a&&f.k<=.72){const m=oi(f.k*1e6);for(let _=-f.d/2+.9;_<f.d/2-.5;_+=1.25){const g=[[92,104,54],[104,110,62],[82,98,56],[120,114,70]][m()*4|0];if(n.fillStyle=`rgb(${g})`,!o)n.fillRect(-f.w/2+.8,_-.3,f.w-1.6,.6);else for(let p=-f.w/2+.9;p<f.w/2-.6;p+=.62)m()<.9&&(n.globalAlpha=.7+m()*.3,n.beginPath(),n.arc(p,_,.22+m()*.16,0,7),n.fill());n.globalAlpha=1}}n.restore()}for(const f of Kn)h(f.x,f.z,14)&&(n.fillStyle=a?"rgb(0,0,0)":"rgba(132,112,80,.5)",n.beginPath(),n.ellipse(f.x+Math.sin(f.a)*2,f.z+Math.cos(f.a)*2,ps[f.kind].w*.62,ps[f.kind].d*.85,-f.a,0,7),n.fill());const d=(f,m,_,g)=>{if(!h(f,m,_))return;if(a){n.fillStyle="rgb(0,0,0)",n.beginPath(),n.arc(f,m,_*.8,0,7),n.fill();return}const p=n.createRadialGradient(f,m,_*.4,f,m,_);p.addColorStop(0,g+"f0"),p.addColorStop(1,g+"00"),n.fillStyle=p,n.fillRect(f-_,m-_,_*2,_*2)};d(300,-1040,92,"#c4bba4"),d(-1810,-1215,24,"#3d352b"),d(900,-440,46,"#9a8d6e"),d(128,310,24,"#97835f"),d(-110,108,22,"#96825d"),d(330,1470,34,"#8f8357"),d(-330,-440,46,"#a39a76"),d(-600,140,16,"#97835f"),d(1455,-755,34,"#978763");for(const f of Ar){const m=f.box;if(!(m[2]<e-9||m[0]>l+9||m[3]<i-9||m[1]>c+9)&&(u(f.line,f.w+2.6,"#8c8050",.5),u(f.line,f.w,"#a48f68",.95),o&&!a)){u(f.line,f.w*.32,"#b7a37c",.55);for(const _ of[-1,1]){const g=f.line.map((p,b)=>{const x=f.line[Math.min(b+1,f.line.length-1)],v=f.line[Math.max(b-1,0)],E=Math.hypot(x[0]-v[0],x[1]-v[1])||1;return[p[0]-(x[1]-v[1])/E*_*.75,p[1]+(x[0]-v[0])/E*_*.75]});u(g,.3,"#6f5b3c",.5)}}}a?d(600,-215,40,""):d(600,-215,32,"#a4987c")}const Xc=Object.freeze(Object.defineProperty({__proto__:null,BRIDGE:Dn,CELL:ds,HALF:qe,KIND:ps,LAKE:pe,MASK:co,N:vn,SIZE:Rn,SPECIAL:sr,TOWN:We,baseColour:Wc,clamp:qi,deckY:Qr,fbm:Hi,fields:pa,forest:Vc,gardens:Es,ground:ii,hedges:Qa,heights:Df,houses:Kn,lerp:rn,makeBase:If,nodes:Xe,noise:Io,paint:Oo,rawHeight:Bc,river:Wi,riverDist:Rr,rng:oi,roadDist:Mr,roads:Ar,route:Lf,slope:ws,smooth:Fn,spline:No,stalls:Hc,stooks:bo,trees:ko,villages:ai,walkY:Q_,waterY:Pi},Symbol.toStringTag,{value:"Module"})),P={thatch:0,daub:1,frame:2,door:3,stone:4,lancet:5,tile:6,plank:7,slate:8,straw:9,plain:10,arch:11,cloth:12,window:13,dark:14,logs:15};function rv(){const t=document.createElement("canvas"),e=document.createElement("canvas");t.width=t.height=e.width=e.height=512*4;const i=t.getContext("2d"),r=e.getContext("2d"),a=oi(5);r.fillStyle="#000",r.fillRect(0,0,512*4,512*4);const s=(b,x)=>{for(const v of[i,r])v.save(),v.beginPath(),v.rect(b%4*512,(b>>2)*512,512,512),v.clip(),v.translate(b%4*512,(b>>2)*512);x(),i.restore(),r.restore()},o=b=>{i.fillStyle=b,i.fillRect(0,0,512,512)},l=(b,x,v=a())=>`rgb(${b.map((E,T)=>E+(x[T]-E)*v|0)})`,c=(b,x,v=3)=>{for(let E=0;E<b;E++)i.fillStyle=a()>.5?`rgba(255,240,210,${x})`:`rgba(40,25,10,${x})`,i.fillRect(a()*512,a()*512,1+a()*v,1+a()*v)},h=(b,x,v,E)=>{i.fillStyle=l([66,48,33],[88,66,46]),i.fillRect(b,x,v,E),i.fillStyle="rgba(20,10,0,.35)";for(let T=0;T<5;T++)v>E?i.fillRect(b,x+a()*E,v,1.5):i.fillRect(b+a()*v,x,1.5,E);i.fillStyle="rgba(0,0,0,.35)",i.fillRect(b,x+E,v,4)},u=()=>{o("#cfc0a0");for(let x=0;x<60;x++){const v=a()*512,E=a()*512,T=20+a()*80,C=i.createRadialGradient(v,E,0,v,E,T);C.addColorStop(0,a()>.5?"rgba(235,224,196,.35)":"rgba(150,126,88,.28)"),C.addColorStop(1,"rgba(0,0,0,0)"),i.fillStyle=C,i.fillRect(0,0,512,512)}c(1800,.08);const b=i.createLinearGradient(0,512,0,512*.62);b.addColorStop(0,"rgba(92,72,44,.75)"),b.addColorStop(1,"rgba(92,72,44,0)"),i.fillStyle=b,i.fillRect(0,0,512,512)},d=(b,x,v,E)=>{i.fillStyle="#4a3625",i.fillRect(b-9,x-9,v+18,E+18),i.fillStyle="#17130f",i.fillRect(b,x,v,E),i.fillStyle="#5b442e";for(let T=1;T<4;T++)i.fillRect(b+v*T/4-3,x,6,E);r.fillStyle="#ffb45a";for(let T=0;T<4;T++)r.fillRect(b+v*T/4+4,x+3,v/4-8,E-6);i.fillStyle="#70543a",i.fillRect(b-v*.5-12,x-4,v*.5,E+8),i.fillRect(b+v+12,x-4,v*.5,E+8)},f=(b,x,v,E,T)=>{o(T);for(let C=0,R=0;C<512;C+=b,R++)for(let M=-x*(R%2)/2-a()*12;M<512;){const y=x*(.6+a()*.8);i.fillStyle=l(v,E),i.fillRect(M+2,C+2,y-4,b-4),i.fillStyle="rgba(255,250,230,.14)",i.fillRect(M+2,C+2,y-4,3),i.fillStyle="rgba(0,0,0,.16)",i.fillRect(M+2,C+b-6,y-4,4),M+=y}},m=()=>{f(42,78,[140,131,112],[182,172,148],"#6f6756"),c(2600,.1)},_=(b,x,v,E,T)=>{i.fillStyle=T,i.beginPath(),i.moveTo(b,x+E),i.lineTo(b,x+v*.6),i.quadraticCurveTo(b,x,b+v/2,x-v*.3),i.quadraticCurveTo(b+v,x,b+v,x+v*.6),i.lineTo(b+v,x+E),i.fill()};s(0,()=>{o("#96824f");for(let b=0;b<15e3;b++){const x=a()*512,v=a()*512,E=20+a()*60;i.strokeStyle=l([98,82,50],[186,164,110]).replace("rgb","rgba").replace(")",",.55)"),i.lineWidth=1+a()*1.6,i.beginPath(),i.moveTo(x,v),i.lineTo(x+(a()-.5)*9,v+E),i.stroke()}for(let b=0;b<512;b+=128)i.fillStyle="rgba(40,28,10,.2)",i.fillRect(0,b,512,9);i.fillStyle="#7d6b40",i.fillRect(0,0,512,44),i.strokeStyle="#4c3f22",i.lineWidth=4;for(let b=0;b<512;b+=40)i.beginPath(),i.moveTo(b,40),i.lineTo(b+20,4),i.lineTo(b+40,40),i.stroke()}),s(1,()=>{u(),h(0,0,512,26),h(0,0,24,512),h(488,0,24,512)}),s(2,()=>{u(),h(0,0,512,34),h(0,478,512,34),h(0,512*.52,512,24);for(const b of[0,512*.32,512*.66,484])h(b,0,28,512);i.save(),i.translate(20,482),i.rotate(-.95),h(0,0,250,20),i.restore(),i.save(),i.translate(492,482),i.rotate(-2.19),h(0,-20,250,20),i.restore(),d(200,90,104,140)}),s(3,()=>{u(),h(0,0,512,30),h(0,0,26,512),h(486,0,26,512),i.fillStyle="#3f2f20",i.fillRect(76,128,186,384);for(let b=0;b<5;b++)i.fillStyle=l([84,62,41],[112,84,56]),i.fillRect(88+b*33,142,30,370);i.fillStyle="#26211c",i.fillRect(84,200,130,10),i.fillRect(84,400,130,10),d(350,180,76,100)}),s(4,m),s(5,()=>{m(),_(196,110,120,330,"#b9ae92"),_(214,134,84,294,"#16181c"),i.fillStyle="#b9ae92",i.fillRect(251,110,10,318),r.fillStyle="#ffc070",r.fillRect(218,170,32,250),r.fillRect(262,170,32,250)}),s(6,()=>{o("#54382b");for(let b=0,x=0;b<512;b+=30,x++)for(let v=-15*(x%2);v<512;v+=30)i.fillStyle=l([112,74,56],[150,106,82]),i.fillRect(v+1,b,28,27),i.fillStyle="rgba(30,10,0,.35)",i.fillRect(v,b+24,30,5);for(let b=0;b<26;b++)i.fillStyle="rgba(104,112,62,.22)",i.beginPath(),i.ellipse(a()*512,a()*512,10+a()*40,6+a()*16,0,0,7),i.fill()}),s(7,()=>{for(let b=0;b<512;b+=46){i.fillStyle=l([106,84,60],[146,120,90]),i.fillRect(b,0,46,512),i.fillStyle="rgba(20,10,0,.55)",i.fillRect(b,0,4,512);for(let x=0;x<10;x++)i.fillStyle="rgba(40,24,8,.2)",i.fillRect(b+5+a()*38,a()*512,1.5,60+a()*200)}}),s(8,()=>{f(26,34,[92,92,90],[128,124,116],"#4a4a48")}),s(9,()=>{o("#c9a860");for(let b=0;b<9e3;b++){i.strokeStyle=l([160,126,62],[232,202,130]),i.lineWidth=1.5;const x=a()*512,v=a()*512;i.beginPath(),i.moveTo(x,v),i.lineTo(x+(a()-.5)*30,v+20+a()*30),i.stroke()}}),s(10,()=>o("#fff")),s(11,()=>{m(),_(130,120,252,392,"#c0b598"),_(158,150,196,362,"#4b3826"),i.fillStyle="rgba(0,0,0,.4)";for(let b=0;b<7;b++)i.fillRect(158+b*28,130,3,382)}),s(12,()=>{o("#efe6d0"),i.fillStyle="#fff";for(let b=0;b<4;b++)i.fillRect(b*128,0,64,512)}),s(13,()=>{u(),h(0,0,512,26),h(0,0,24,512),h(488,0,24,512),d(200,170,110,120)}),s(14,()=>o("#1a1511")),s(15,()=>{o("#2b2118");for(let b=0;b<90;b++){const x=a()*512,v=a()*512,E=22+a()*18;i.fillStyle="#5c4632",i.beginPath(),i.arc(x,v,E,0,7),i.fill(),i.fillStyle="#b8966a",i.beginPath(),i.arc(x,v,E-5,0,7),i.fill()}});const g=new ls(t),p=new ls(e);for(const b of[g,p])b.colorSpace=Ve,b.anisotropy=8;return[g,p]}class qc{constructor(){this.p=[],this.n=[],this.u=[],this.c=[]}quad(t,e,i,r,a,s=[1,1,1],o=1,l=1){let c=[e[0]-t[0],e[1]-t[1],e[2]-t[2]],h=[i[0]-t[0],i[1]-t[1],i[2]-t[2]],u=c[1]*h[2]-c[2]*h[1],d=c[2]*h[0]-c[0]*h[2],f=c[0]*h[1]-c[1]*h[0],m=Math.hypot(u,d,f)||1;const _=x=>(a%4+.008+x*.984*o)/4,g=x=>1-((a>>2)+1-.008-x*.984*l)/4,p=[[0,0],[1,0],[1,1],[0,1]],b=[t,e,i,r];for(const x of[0,1,2,0,2,3])this.p.push(...b[x]),this.n.push(u/m,d/m,f/m),this.u.push(_(p[x][0]),g(p[x][1])),this.c.push(...s);return this}wall(t,e,i,r,a,s,o,l,c=5){const h=Math.hypot(i-t,r-e),u=Math.max(1,Array.isArray(o)?o.length:Math.round(h/c)),d=Math.max(1,Math.round((s-a)/(c*1.1)));for(let f=0;f<u;f++)for(let m=0;m<d;m++){const _=f/u,g=(f+1)/u,p=a+(s-a)*m/d,b=a+(s-a)*(m+1)/d,x=E=>t+(i-t)*E,v=E=>e+(r-e)*E;this.quad([x(_),p,v(_)],[x(g),p,v(g)],[x(g),b,v(g)],[x(_),b,v(_)],Array.isArray(o)?o[f]:o,l)}return this}box(t,e,i,r,a,s,o,l,c){const h=t-r/2,u=t+r/2,d=i-s/2,f=i+s/2;return this.wall(h,f,u,f,e,e+a,o,l,c),this.wall(u,f,u,d,e,e+a,o,l,c),this.wall(u,d,h,d,e,e+a,o,l,c),this.wall(h,d,h,f,e,e+a,o,l,c),this.quad([h,e+a,f],[u,e+a,f],[u,e+a,d],[h,e+a,d],o,l),this}tube(t,e,i,r,a,s,o,l,c,h=!0){for(let u=0;u<o;u++){const d=u/o*6.2832,f=(u+1)/o*6.2832,m=(_,g,p)=>[t+Math.sin(_)*g,p,i+Math.cos(_)*g];this.quad(m(d,r,e),m(f,r,e),m(f,a,e+s),m(d,a,e+s),l,c,1/2),h&&a>.05&&this.quad(m(d,a,e+s),m(f,a,e+s),[t,e+s,i],[t,e+s,i],l,c,.3,.3)}return this}roof(t,e,i,r,a,{eave:s=.5,hip:o=0,thick:l=.3,gable:c=-1,tint:h}={}){const u=t/2+s*.7,d=e/2+s,f=i-s*r/(e/2),m=i+r+l,_=u-o,g=Math.max(1,Math.round(t/6)),p=f+l;for(let b=0;b<g;b++){const x=b/g*2-1,v=(b+1)/g*2-1;for(const E of[1,-1])this.quad([x*u*E,p,d*E],[v*u*E,p,d*E],[v*_*E,m,0],[x*_*E,m,0],a,h),this.quad([x*u*E,f,d*E*.985],[v*u*E,f,d*E*.985],[v*u*E,p,d*E],[x*u*E,p,d*E],a,[.62,.6,.56],1,.08),this.quad([v*u*E,f,d*E*.985],[x*u*E,f,d*E*.985],[x*_*E,m-l,0],[v*_*E,m-l,0],P.dark)}for(const b of[1,-1])if(o)this.quad([u*b,p,d*b],[u*b,p,-d*b],[_*b,m,0],[_*b,m,0],a,h),this.quad([u*b,f,d*b],[u*b,f,-d*b],[u*b,p,-d*b],[u*b,p,d*b],a,[.62,.6,.56],1,.08);else{for(const x of[1,-1]){const v=[u*b,f,d*x],E=[u*b,p,d*x],T=[u*b,m,0],C=[u*b,m-l,0];x*b>0?this.quad(v,C,T,E,P.plank,[.6,.55,.5]):this.quad(C,v,E,T,P.plank,[.6,.55,.5])}c>=0&&this.quad([t/2*b,i,e/2*b],[t/2*b,i,-e/2*b],[t/2*b,i+r,0],[t/2*b,i+r,0],c)}return this}add(t,e=0,i=0,r=0,a=0,s=1){const o=Math.cos(a),l=Math.sin(a);for(let c=0;c<t.p.length;c+=3){const h=t.p[c]*s,u=t.p[c+2]*s;this.p.push(h*o+u*l+e,t.p[c+1]*s+i,-h*l+u*o+r);const d=t.n[c],f=t.n[c+2];this.n.push(d*o+f*l,t.n[c+1],-d*l+f*o)}for(const c of t.u)this.u.push(c);for(const c of t.c)this.c.push(c);return this}done(){const t=new ve;return t.setAttribute("position",new Nt(this.p,3)),t.setAttribute("normal",new Nt(this.n,3)),t.setAttribute("uv",new Nt(this.u,2)),t.setAttribute("color",new Nt(this.c,3)),t}}const ne=()=>new qc,Wn=(n,t,e,i,r,a,s,o)=>(n.wall(-t/2,e/2,t/2,e/2,0,i,r),n.wall(t/2,-e/2,-t/2,-e/2,0,i,a),n.wall(t/2,e/2,t/2,-e/2,0,i,o),n.wall(-t/2,-e/2,-t/2,e/2,0,i,s),n.box(0,-2,0,t+.15,2.25,e+.15,P.stone,[.8,.8,.8]),n),_e={cot:()=>Wn(ne(),9.5,5.6,2.3,[P.window,P.door,P.daub],[P.daub,P.window],[P.daub],[P.daub]).roof(9.5,5.6,2.3,3.5,P.thatch,{hip:2.2,eave:.6,thick:.4}).box(1.4,5,0,.7,1.7,.7,P.stone,[.7,.66,.6]),long:()=>Wn(ne(),14,6,2.4,[P.daub,P.door,P.window,P.daub],[P.window,P.daub,P.daub],[P.daub],[P.daub]).roof(14,6,2.4,3.7,P.thatch,{hip:1.3,eave:.6,thick:.4}).box(-2.4,5.2,0,.8,1.8,.8,P.stone,[.7,.66,.6]),barn:()=>Wn(ne(),15,8,3.6,[P.plank,P.plank,P.dark,P.plank,P.plank],P.plank,P.plank,P.plank).roof(15,8,3.6,4.6,P.thatch,{eave:.7,thick:.4,gable:P.plank}),th1:()=>{const n=Wn(ne(),6.4,10,3,[P.door],[P.daub,P.daub],[P.daub,P.window],[P.daub,P.daub]);n.wall(-3.2,5.5,3.2,5.5,3,5.9,[P.frame]),n.wall(3.2,-5,-3.2,-5,3,5.9,[P.frame]),n.wall(3.2,5.5,3.2,-5,3,5.9,[P.frame,P.daub]),n.wall(-3.2,-5,-3.2,5.5,3,5.9,[P.daub,P.frame]),n.quad([-3.2,3,4.9],[3.2,3,4.9],[3.2,3,5.5],[-3.2,3,5.5],P.dark);const t=ne().roof(10.5,6.4,5.9,4,P.tile,{gable:P.frame,eave:.4,thick:.2});return n.add(t,0,0,.25,Math.PI/2).box(1.5,7.2,-2,.9,3.4,.9,P.stone,[.75,.6,.5])},th2:()=>{const n=Wn(ne(),7.4,10.5,3,[P.door,P.window],[P.daub,P.daub],[P.stone,P.stone],[P.stone,P.stone]);for(const[e,i]of[[3,.5],[5.8,.95]]){const r=5.25+i;n.wall(-3.7,r,3.7,r,e,e+2.8,[P.frame,P.frame]),n.wall(3.7,-5.25,-3.7,-5.25,e,e+2.8,[P.frame,P.daub]),n.wall(3.7,r,3.7,-5.25,e,e+2.8,[P.frame,P.daub]),n.wall(-3.7,-5.25,-3.7,r,e,e+2.8,[P.daub,P.frame]),n.box(0,e-.14,r-.3,7.5,.2,.7,P.plank,[.5,.42,.35])}const t=ne().roof(11.5,7.4,8.6,4.4,P.slate,{gable:P.frame,eave:.4,thick:.2});return n.add(t,0,0,.5,Math.PI/2).box(-1.8,10,-2.5,1,3.6,1,P.stone,[.75,.62,.52])},church(n){const t=n?1.5:1,e=ne(),i=20*t,r=8.5*t,a=6*t;e.wall(-i/2,r/2,i/2,r/2,-2,a,[P.lancet,P.arch,P.lancet,P.lancet]),e.wall(i/2,-r/2,-i/2,-r/2,-2,a,[P.lancet,P.lancet,P.lancet,P.lancet]),e.wall(i/2,r/2,i/2,-r/2,-2,a,[P.lancet]),e.roof(i,r,a,5*t,P.slate,{gable:P.stone,eave:.3,thick:.15});const s=5.4*t,o=n?27:14;e.box(-i/2-s/2+.5,-2,0,s,o,s,P.stone),e.wall(-i/2-s+.4,s/2+.05,-i/2+.4,s/2+.05,o-7,o-2.4,[P.lancet]),e.wall(-i/2-s+.45,-s/2,-i/2-s+.45,s/2,o-7,o-2.4,[P.lancet]);for(let l=0;l<4;l++)for(const c of[-1,1])e.box(-i/2-s/2+.5+(l-1.5)*s/3.6,o-2,c*(s/2-.25),s/7,1,.5,P.stone),e.box(-i/2-s/2+.5+c*(s/2-.25),o-2,(l-1.5)*s/3.6,.5,1,s/7,P.stone);n&&e.tube(-i/2-s/2+.5,o-2,0,s*.46,.05,17,8,P.slate);for(let l=0;l<4;l++)for(const c of[-1,1])e.box(-i/2+i*l/3.4+1,-2,c*(r/2+.5),.9,a+.6,1.1,P.stone,[.92,.9,.86]);return e},priory(){const n=_e.church(!0),t=(e,i,r,a)=>{const s=Wn(ne(),a,7,4.6,[P.arch,P.arch,P.arch,P.arch,P.arch],P.stone,P.stone,P.stone).roof(a,7,4.6,3.6,P.tile,{gable:P.stone,eave:.4,thick:.2});n.add(s,e,0,i,r)};return t(12,24,Math.PI/2*-1,28),t(-14,24,Math.PI/2,28),t(-1,41,Math.PI,33),n},keep(){const n=ne(),t=13;n.box(0,-3,0,t,24,t,P.stone);for(const r of[-1,1])for(const a of[-1,1])n.box(r*t/2,-3,a*t/2,3.2,27,3.2,P.stone,[.95,.94,.9]);for(let r=-2;r<=2;r++)for(const a of[-1,1])n.box(r*2.2,21,a*(t/2-.3),1.1,1.3,.6,P.stone),n.box(a*(t/2-.3),21,r*2.2,.6,1.3,1.1,P.stone);for(const r of[7,13])for(const a of[-1,1])n.wall(-2.4*a,a*(t/2+.04),2.4*a,a*(t/2+.04),r,r+5,[P.lancet]);const e=14,i=31;for(let r=0;r<e;r++){const a=r/e*6.2832,s=(r+1)/e*6.2832,o=(a+s)/2;r!==9&&(n.add(Nf(2*i*Math.sin(Math.PI/e),6.5),Math.sin(o)*i*.975,0,Math.cos(o)*i*.975,o),(r%3===0||r===10)&&n.tube(Math.sin(a)*i,-5,Math.cos(a)*i,2.7,2.6,15,10,P.stone))}return n.add(Wn(ne(),17,7,4.4,[P.window,P.door,P.window,P.daub],P.daub,P.daub,P.daub).roof(17,7,4.4,4,P.tile,{gable:P.frame}),-3,0,20,Math.PI),n},mill(){const n=Wn(ne(),11,7.5,5.6,[P.window,P.door],[P.stone,P.stone],[P.stone],[P.stone]);return n.box(0,0,0,11.1,2.4,7.6,P.stone),n.wall(-1,3.86,2.2,3.86,0,2.5,[P.door]),n.roof(11,7.5,5.6,4.4,P.thatch,{gable:P.plank,thick:.4}).box(3,8,0,.9,3,.9,P.stone)},wheel(){const n=ne(),t=14,e=3;for(let i=0;i<t;i++){const r=i/t*6.2832,a=(i+1)/t*6.2832;for(const l of[-.7,.7])n.quad([l,Math.cos(r)*e,Math.sin(r)*e],[l,Math.cos(a)*e,Math.sin(a)*e],[l,Math.cos(a)*e*.84,Math.sin(a)*e*.84],[l,Math.cos(r)*e*.84,Math.sin(r)*e*.84],P.plank),i%2&&n.quad([l,Math.cos(r)*e,Math.sin(r)*e],[l,Math.cos(r+.07)*e,Math.sin(r+.07)*e],[l,0,.1],[l,0,-.1],P.plank);const s=e*1.12,o=e*.8;n.quad([-.7,Math.cos(r)*o,Math.sin(r)*o],[.7,Math.cos(r)*o,Math.sin(r)*o],[.7,Math.cos(r)*s,Math.sin(r)*s],[-.7,Math.cos(r)*s,Math.sin(r)*s],P.plank,[.8,.75,.7])}return n},windmill(){return ne().box(0,-1,0,6,1.5,.8,P.plank).box(0,-1,0,.8,1.5,6,P.plank).tube(0,0,0,.5,.4,3.4,8,P.plank).box(0,3,0,4.6,5.6,5.4,P.plank).add(ne().roof(5.4,4.6,8.6,2.4,P.slate,{gable:P.plank,thick:.15}),0,0,0,Math.PI/2).box(0,1.5,-5,.25,.25,6,P.plank)},sails(){const n=ne();for(let t=0;t<4;t++){const e=t*Math.PI/2,i=Math.cos(e),r=Math.sin(e),a=(s,o,l)=>[s*i-o*r,s*r+o*i,l];n.quad(a(-.12,0,0),a(.12,0,0),a(.12,8,0),a(-.12,8,0),P.plank),n.quad(a(.12,1.6,.05),a(1.7,1.6,.3),a(1.7,8,.3),a(.12,8,.05),P.cloth,[.93,.88,.76])}return n},inn(){const n=Wn(ne(),19,7.5,3,[P.window,P.window,P.door,P.window],[P.daub,P.window,P.daub],[P.daub],[P.daub]);return n.wall(-9.5,4.2,9.5,4.2,3,5.8,[P.frame,P.frame,P.frame,P.frame]),n.wall(9.5,-3.7,-9.5,-3.7,3,5.8,[P.frame,P.daub,P.frame]),n.wall(9.5,4.2,9.5,-3.7,3,5.8,[P.frame]),n.wall(-9.5,-3.7,-9.5,4.2,3,5.8,[P.frame]),n.roof(19,8,5.8,4.4,P.tile,{gable:P.frame,thick:.25}),n.box(-4,8,0,1.1,4.4,1.1,P.stone).box(6,8,-1,1,4,1,P.stone),n.add(Wn(ne(),13,6,3,[P.plank,P.dark,P.plank,P.dark],P.plank,P.plank,P.plank).roof(13,6,3,3.6,P.thatch,{gable:P.plank}),14,0,8,-Math.PI/2),n.tube(-6,-1,8,.1,.08,5,6,P.plank).box(-5.2,3.2,8,1.3,1,.1,P.plain,[.5,.2,.15]),n},alehouse:()=>Wn(ne(),12,6.5,2.7,[P.window,P.door,P.window],[P.daub,P.daub],[P.daub],[P.daub]).roof(12,6.5,2.7,4,P.thatch,{hip:1.4,thick:.4}).box(3,5.6,0,1,2.2,1,P.stone).tube(-4,0,5,.08,.06,4,6,P.plank).tube(-4,3.6,5,.1,.7,.8,7,P.straw,[.6,.9,.4]).box(1,.5,5.4,2.6,.12,.8,P.plank).box(1,0,5.4,.2,.5,.6,P.plank),stall(n){const t=ne();for(const i of[-1.4,1.4])for(const r of[-.9,.9])t.box(i,-.5,r,.1,r>0?2.7:3.1,.1,P.plank);t.quad([-1.7,2.1,1.3],[1.7,2.1,1.3],[1.7,2.7,-1.1],[-1.7,2.7,-1.1],P.cloth,n).quad([1.7,2.09,1.3],[-1.7,2.09,1.3],[-1.7,2.69,-1.1],[1.7,2.69,-1.1],P.cloth,n.map(i=>i*.6)),t.box(0,0,.2,2.8,.9,1,P.plank);const e=oi(n[0]*1e4);for(let i=0;i<6;i++)t.tube(-1.1+i*.44,.9,.2+(e()-.5)*.3,.2,.16,.22+e()*.15,7,P.plain,[[.65,.5,.3],[.6,.18,.12],[.35,.5,.16],[.75,.62,.3],[.3,.36,.5]][e()*5|0]);return t},stook:()=>{const n=ne();for(let t=0;t<5;t++){const e=t*1.257;n.tube(Math.sin(e)*.42,0,Math.cos(e)*.42,.3,.12,1,5,P.straw).tube(Math.sin(e)*.36,.95,Math.cos(e)*.36,.12,.32,.42,5,P.straw)}return n},rick:()=>ne().tube(0,-.4,0,2.1,2.5,3,12,P.straw,[.95,.9,.8]).tube(0,2.6,0,2.8,.1,2.7,12,P.thatch),well:()=>ne().tube(0,-.5,0,.95,.95,1.4,10,P.stone,void 0,!1).tube(0,.3,0,.7,.7,.1,8,P.dark).box(-.9,0,0,.14,2.3,.14,P.plank).box(.9,0,0,.14,2.3,.14,P.plank).add(ne().roof(2.2,1.4,2.2,.7,P.plank,{thick:.1,eave:.3})),cross:()=>ne().tube(0,-.5,0,1.6,1.6,.9,8,P.stone).tube(0,.4,0,1,1,.4,8,P.stone).tube(0,.8,0,.22,.16,3.4,8,P.stone).box(0,3.6,0,1.1,.24,.24,P.stone),boat:()=>{const n=ne(),t=6;for(const e of[-1,1])for(let i=0;i<t;i++){const r=h=>{const u=h/t*2-1;return[.75*(1-u*u*u*u)*e,u*2.3]},[a,s]=r(i),[o,l]=r(i+1),c=[[a*.7,-.25,s],[o*.7,-.25,l],[o,.4,l],[a,.4,s]];e<0?n.quad(...c,P.plank,[.7,.6,.5]):n.quad(c[1],c[0],c[3],c[2],P.plank,[.7,.6,.5]),e>0?n.quad(...c,P.dark):n.quad(c[1],c[0],c[3],c[2],P.dark)}return n.box(0,.1,.4,1.2,.08,.3,P.plank).box(0,.1,-.8,1.2,.08,.3,P.plank)},barge:()=>ne().add(_e.boat(),0,0,0,0,2.7).box(0,.2,1.5,2.6,.9,3,P.straw,[.9,.86,.75]).box(0,.2,-1.7,2.4,.8,2.2,P.cloth,[.75,.68,.55]).tube(0,0,.2,.1,.07,7.5,6,P.plank).quad([0,2.5,.3],[0,2.5,4],[0,6.4,3],[0,7.2,.3],P.cloth,[.72,.5,.38]).quad([0,2.5,4],[0,2.5,.3],[0,7.2,.3],[0,6.4,3],P.cloth,[.72,.5,.38]),clamp:()=>ne().tube(0,-.5,0,3.2,1.4,3,12,P.plain,[.17,.14,.11]).tube(5.5,-.3,2,1.6,.1,3,8,P.thatch,[.6,.55,.5]).box(-5,-.4,2,3,1.6,1.6,P.logs),logs:()=>ne().box(0,-.3,0,3.2,1.7,1.4,P.logs),block:()=>ne().box(0,-.4,0,1.6,1.4,1,P.stone,[1.15,1.13,1.08])};function Nf(n,t){const e=ne();e.box(0,-5,0,n+.4,t+5,1.8,P.stone);const i=Math.round(n/2.2);for(let r=0;r<i;r++)e.box(-n/2+(r+.5)*n/i,t,.6,n/i*.55,1,.5,P.stone);return e}function av(){const n=ne();for(const t of[-1,1])n.tube(t*5.6,-4,0,2.9,2.7,15,12,P.stone).tube(t*5.6,11,0,3.1,.1,4,12,P.slate);n.box(0,5,0,7,4.5,3.4,P.stone),n.box(-2.8,-1,0,1.4,6,3,P.stone).box(2.8,-1,0,1.4,6,3,P.stone);for(let t=0;t<4;t++)n.box(-2.6+t*1.7,9.5,1.3,.9,1,.5,P.stone);return n}function sv(n){const t=[],e=[],i=[];for(const[a,s,o=0,l=0]of n){const c=a.toNonIndexed(),h=c.attributes.position,u=c.attributes.normal;for(let d=0;d<h.count;d++)t.push(h.getX(d),h.getY(d),h.getZ(d)),e.push(u.getX(d),u.getY(d),u.getZ(d)),i.push(s,o,l)}const r=new ve;return r.setAttribute("position",new Nt(t,3)),r.setAttribute("normal",new Nt(e,3)),r.setAttribute("part",new Nt(i,3)),r}const Fl=(n,t,e,i,r=1,a=1,s=1,o=9)=>new Uo(n,o,7).scale(r,a,s).translate(t,e,i),qr=(n,t,e,i,r,a)=>new Yi(n,t,e).translate(i,r,a),ov={cart:()=>sv([[qr(1.3,.08,2.4,0,.85,0),0],[qr(.06,.5,2.4,.66,1.12,0),0],[qr(.06,.5,2.4,-.66,1.12,0),0],[qr(1.3,.5,.06,0,1.12,-1.2),0],[qr(.09,.09,2.9,.42,.95,2.4),0],[qr(.09,.09,2.9,-.42,.95,2.4),0],[new go(.62,.055,5,18).rotateY(Math.PI/2).translate(.8,.67,0),0],[new go(.62,.055,5,18).rotateY(Math.PI/2).translate(-.8,.67,0),0],...[0,1,2,3].flatMap(n=>[.8,-.8].map(t=>[new Yi(.05,1.2,.06).rotateX(n*Math.PI/4).translate(t,.67,0),0])),[Fl(.55,.1,1.35,-.45,1,.75,1.1),1],[Fl(.5,-.12,1.4,.5,1,.75,1.1),1],[Fl(.42,.1,1.72,.05,1,.7,1.2),1]])};function lv(n){const t=new Ci;return t.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
      attribute vec3 part; attribute vec3 cA; attribute vec3 cB; attribute vec3 cC; attribute vec4 anim; varying vec3 vC;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
      float an = part.y * sin(anim.x) * anim.y; float ca = cos(an), sa = sin(an); objectNormal = vec3(objectNormal.x, ca*objectNormal.y - sa*objectNormal.z, sa*objectNormal.y + ca*objectNormal.z);`).replace("#include <begin_vertex>",`vec3 transformed = position; transformed.y -= part.z; transformed = vec3(transformed.x, ca*transformed.y - sa*transformed.z, sa*transformed.y + ca*transformed.z); transformed.y += part.z;
      if (anim.z > 0.) { float up = smoothstep(.85, 1.05, position.y); float b = anim.z * up * (1. + .25*sin(anim.x)); float y0 = transformed.y - .95; float tw = up*.5*sin(anim.x); transformed = vec3(transformed.x*cos(tw)+transformed.z*sin(tw), .95 + y0*cos(b) - transformed.z*sin(b), transformed.z*cos(b) + y0*sin(b) - transformed.x*sin(tw)); }
      vC = part.x < .5 ? cA : part.x < 1.5 ? cB : part.x < 2.5 ? cC : part.x < 3.5 ? vec3(.62,.40,.28)*anim.w : vec3(.09,.06,.04);`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vC;`).replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.rgb *= vC;`)},t}function cv(){const t=document.createElement("canvas");t.width=t.height=256;const e=t.getContext("2d"),i=oi(8);for(let a=0;a<230;a++){const s=i()*6.28,o=Math.pow(i(),.6)*104,l=128+Math.cos(s)*o,c=128+Math.sin(s)*o,h=.55+i()*.45;e.fillStyle=`rgb(${200*h|0},${215*h|0},${150*h|0})`,e.beginPath(),e.ellipse(l,c,11,5.5,i()*6.28,0,7),e.fill()}const r=new ls(t);return r.colorSpace=Ve,r.anisotropy=4,r}const hv=[[0,7.6,0,3.7],[2.4,6.1,.8,2.8],[-2.2,6.3,1.3,2.7],[.3,6,-2.5,2.8],[-.7,5.6,2.6,2.4],[.8,9.4,.4,2.5]];function ac(n,t=hv){const e=oi(4),i=[],r=[],a=[],s=[],o=new F,l=new F,c=new F;for(const[u,d,f,m]of t)for(let _=0;_<m*(n?2.5:6.5);_++){o.set(e()-.5,e()-.42,e()-.5).normalize();const g=[u+o.x*m*.85,d+o.y*m*.8,f+o.z*m*.85],p=(1.25+e()*.7)*(n?1.55:1);l.set(e()-.5,e()-.5,e()-.5).cross(o).normalize().multiplyScalar(p),c.copy(o).cross(l).normalize().lerp(o,.25).normalize().multiplyScalar(p);const b=[o.x+u*.12,o.y+.35,o.z+f*.12],x=qi(.62+(g[1]-3.5)/9,.6,1.25)*(.85+e()*.3),v=[[-1,-1],[1,-1],[1,1],[-1,1]];for(const E of[0,1,2,0,2,3]){const[T,C]=v[E];i.push(g[0]+l.x*T+c.x*C,g[1]+l.y*T+c.y*C,g[2]+l.z*T+c.z*C),r.push(...b),a.push(T/2+.5,C/2+.5),s.push(x,x,x)}}const h=new ve;return h.setAttribute("position",new Nt(i,3)),h.setAttribute("normal",new Nt(r,3)),h.setAttribute("uv",new Nt(a,2)),h.setAttribute("color",new Nt(s,3)),h.normalizeNormals(),h}const uv=()=>new cs(.18,.42,6,6,1,!0).translate(0,2.6,0);function jc(n){const t=oi(3),e=new kc(1,n),i=e.attributes.position,r=[],a={};for(let o=0;o<i.count;o++){const l=i.getX(o),c=i.getY(o),h=i.getZ(o),u=[l,c,h].map(m=>m.toFixed(3)).join(),d=a[u]??=.84+t()*.3;i.setXYZ(o,l*4.5*d,6.4+c*4.6*d,h*4.5*d);const f=.64+.3*(c*.5+.5);r.push(f,f,f)}e.setAttribute("color",new Nt(r,3)),e.computeVertexNormals();const s=e.attributes.normal;for(let o=0;o<i.count;o++){const l=new F(i.getX(o),(i.getY(o)-5)*.9,i.getZ(o)).normalize();s.setXYZ(o,l.x,l.y,l.z)}return e}const{rng:fv,route:kf,houses:dv,fields:Of,villages:pv,TOWN:Eu,SPECIAL:Ue}=Xc,Ti=190,zo=100,Te=fv(1204),ce=n=>n[Math.floor(Te()*n.length)],He=(n,t)=>n+Te()*(t-n),Ea="Wat Hob Adam Hugh Ralf Piers Simon Giles Robin Tom Will Perkin Odo Gregory Martin Osbert Stephen Alan Jankin Rolf Edmund Colin Bennet Drew Ivo Lambert Miles Noll Roger Saer".split(" "),Bo="Maud Joan Agnes Tib Alys Edith Isolde Cecily Emma Hawise Marjory Avice Beatrix Christian Denise Ellen Goda Helewise Ida Juliana Kit Lettice Mabel Nest Petronel Sabin Thea Wymark".split(" "),Go="Attwell Hayward Longacre Brook Reed Underhill Fuller Marsh Hollis Pike Greenleaf Barley Croft Redhead Stile Gosling Thorne Wren Barrow Sharp Winter Rudd Coppin Dale Fenn Garth Lark Mudd Nettle Oxley".split(" "),Tu=[[.32,.2,.11],[.28,.26,.2],[.42,.33,.2],[.2,.24,.14],[.16,.2,.28],[.36,.12,.08],[.48,.42,.3],[.24,.17,.13],[.45,.3,.1],[.13,.16,.2]],mv=[[.34,.07,.05],[.08,.13,.26],[.1,.2,.11],[.42,.28,.08],[.2,.08,.15]],vo=[[.72,.68,.58],[.62,.55,.42],[.78,.75,.68]],oa=[[.2,.15,.1],[.28,.24,.18],[.14,.15,.17]],zf=[.62,.47,.2],Ai=[],$i=[],Yc=[];function An(n,t){const e=n==="f"?"woman":Te()<.45?"hat":"man";return{kind:e,a:ce(t?mv:Tu),b:ce(n==="f"?vo:oa),c:n==="f"?ce(vo):e==="hat"?zf:ce(Tu),skin:He(.75,1.15),h:He(.94,1.05)}}const Qn=(n,t,e=0)=>({x:n+He(-e,e),z:t+He(-e,e)}),gv=n=>{const t=He(-.42,.42)*n.w,e=He(-.42,.42)*n.d,i=Math.cos(n.a),r=Math.sin(n.a);return{x:n.x+t*i-e*r,z:n.z+t*r+e*i,dir:n.a+(Te()<.5?0:Math.PI),roam:5}};function sc(n,t,e){let i=t;n.day=[{t:0,at:t,path:null,len:0,act:"At home",hide:!0}];for(let[r,a,s,o,l]of e){const c=n.day[n.day.length-1];r=Math.max(r,c.t+c.len/Ti);const h=a===i?null:kf(i,a);let u=0,d=[0];if(h)for(let f=1;f<h.length;f++)u+=Math.hypot(h[f][0]-h[f-1][0],h[f][1]-h[f-1][1]),d.push(u);n.day.push({t:r,at:a,path:h,cum:d,len:u,act:s,pose:o,hide:l}),i=a}}const bv={wheat:[["Cutting wheat",1,"m"],["Binding sheaves",1.15,"f"],["Gathering sheaves",1.1]],stubble:[["Stacking sheaves",.5],["Gleaning fallen grain",1.2,"f"]],barley:[["Weeding the barley",1.1],["Checking the barley",0]],fallow:[["Spreading dung",.5],["Breaking clods",.6,"m"]]};for(const n of[Eu,...pv]){const t=dv.filter(a=>a.v===n&&a.kind!=="barn"),e=n===Eu,i=Of.filter(a=>a.v===n&&a.type!=="pasture").sort((a,s)=>Math.hypot(a.x-n.x,a.z-n.z)-Math.hypot(s.x-n.x,s.z-n.z)).slice(0,14),r=i.filter(a=>a.type==="wheat");t.forEach((a,s)=>{if(e&&s%5>2)return;const o=ce(Go),l=e?2:2+Math.floor(Te()*3),c={x:a.door[0],z:a.door[1]};a.folk=[],a.by=o;for(let h=0;h<l;h++){const u=h===0?"m":h===1?"f":ce(["m","f"]),d=h>1&&Te()<.6,f={name:`${ce(u==="m"?Ea:Bo)} ${o}`,sex:u,kid:d,home:a,v:n,age:d?Math.floor(He(6,13)):h>1?Math.floor(He(15,22)):Math.floor(He(24,58)),...An(u,e&&Te()<.22),ph:Te()*6};d&&(f.h=.5+f.age*.032);const m=He(5.7,7.3),_=He(11.8,12.6),g=He(17.2,18.4),p=g+He(1,2);if(e){const b=["Baker","Weaver","Chandler","Cooper","Tanner","Potter","Clerk","Fuller","Spicer","Cordwainer","Porter","Mason"],x=()=>{const T=Te()*6.28,C=He(6,24);return{...Qn(600+Math.cos(T)*C,-215+Math.sin(T)*C),roam:2}};f.trade=d?"Child":ce(b);const v=ce(t),E={x:v.door[0],z:v.door[1]};sc(f,c,d?[[m+1,x(),"Playing in the market",.1],[_,c,"Eating",0,!0],[_+1,x(),"Watching the stalls",0],[g,c,"At home",0,!0]]:Te()<.5?[[m,x(),f.trade==="Porter"?"Unloading carts":"Selling at the market",.15],[_+He(0,1),E,"Visiting",0],[_+2,x(),"Haggling over the price",0],[g,c,"At home",0,!0]]:[[m+He(0,2),E,"Making a delivery",0],[_-He(0,1.5),x(),"Buying bread",0],[_+1,{...c,roam:1},"Working at the door",.4],[g,Qn(Ue.tchurch[0]+8,Ue.tchurch[1]+14,5),"Going to church",0],[p,c,"At home",0,!0]])}else{const b=d||!i.length?null:ce(n.id==="thorn"&&Te()<.5&&r.length?r.slice(0,2):i);let x=b&&ce(bv[b.type].filter(T=>!T[2]||T[2]===u)),v=b&&gv(b);f.trade=d?"Child":ce(["Farmhand","Farmhand","Free tenant","Ploughman","Hedger"]);const E=n.id==="thorn"?{x:Ue.alehouse[0]+2,z:Ue.alehouse[1]+9}:n.id==="cross"?{x:Ue.inn[0]-4,z:Ue.inn[1]+12}:{x:n.x+3,z:n.z+5};n.id==="mere"&&Te()<.55&&!d&&(f.trade="Fisher",v={...Qn(Ue.jetty[0],Ue.jetty[1]+6,9),roam:2},x=["Mending nets",.7]),n.id==="ash"&&Te()<.5&&!d&&(f.trade="Woodcutter",v={...Qn(-1400,-760,26),roam:1},x=["Splitting logs",.8]),n.id==="fold"&&Te()<.6&&!d&&(f.trade="Shearer",v={...Qn(Ue.shearing[0],Ue.shearing[1],14),roam:1},x=["Packing wool",.7]),v||(v={...Qn(n.x,n.z,28),roam:3},x=d?[ce(["Chasing geese","Fetching water","Playing","Scaring crows"]),.1]:["Mending a fence",.5]),sc(f,c,[[m,v,x[0],x[1]],[_,h%2?v:c,h%2?"Resting in the shade":"Eating",0,!(h%2)],[_+.9,v,x[0],x[1]],...Te()<.45&&!d?[[g,{...Qn(E.x,E.z,5)},"Drinking with neighbours",0]]:[],[p,c,"At home",0,!0]])}Ai.push(f),a.folk.push(f)}})}function Ta(n,t,e,i,r,a){const s={name:n,trade:t,sex:e.kind==="woman"?"f":"m",...e,ph:Te()*6,...a};return sc(s,i,r),Ai.push(s),s}const xo=(n,t=3)=>({...Qn(Ue[n][0],Ue[n][1],t)});Ta("Gerard Quill","Miller",{...An("m"),a:[.6,.57,.5]},{x:Ue.mill[0]+3,z:Ue.mill[1]+8},[[5.8,{x:Ue.mill[0]-2,z:Ue.mill[1]+10,roam:2},"Weighing grain",.3],[19,{x:Ue.mill[0]+3,z:Ue.mill[1]+8},"At home",0,!0]]);for(let n=0;n<9;n++)Ta(`Brother ${["Anselm","Cuthred","Bede","Oswin","Felix","Aldric","Godric","Wulf","Luke"][n]}`,"Monk",{kind:"man",a:[.13,.1,.08],b:[.13,.1,.08],c:[.13,.1,.08],skin:1,h:1},xo("priory"),[[5.6+n*.06,{x:-331+n%3*5,z:-441+n%4*4,roam:4},"Tending the herb garden",.8],[9+n*.02,{x:-326,z:-450},"At prayer",0,!0],[10,{x:-334+n*2.4,z:-436,roam:5},n%2?"Reading":"Drawing water",.1],[18,xo("priory"),"At prayer",0,!0]]);for(let n=0;n<11;n++)Ta(`${ce(Ea)} ${ce(Go)}`,"Quarryman",An("m"),{x:300,z:-968},[[5.5,{...Qn(300,-1035,34),roam:1},ce(["Splitting stone","Dressing a block","Levering stone"]),.7],[18.5,{x:300,z:-968},"At home",0,!0]]);for(let n=0;n<4;n++)Ta(`${ce(n%2?Bo:Ea)} Collier`,"Charcoal burner",{...An(n%2?"f":"m"),a:[.1,.09,.08],skin:.6},xo("burners",6),[[5.5,{...Qn(...Ue.burners,9),roam:2},"Watching the charcoal",.2],[20,xo("burners",6),"Asleep",0,!0]]);for(let n=0;n<6;n++)Ta(`${ce(Ea)} ${ce(Go)}`,"Guard",{...An("m"),kind:"man",a:[.34,.05,.05],c:[.2,.21,.23]},{x:604,z:-60},[[5.5,n<2?{x:596+n*8,z:-44}:n<4?{x:594+n*3,z:-384}:{x:890+n*2,z:-418},n<4?"Watching the gate":"On watch",0]]);function Ki(n){const t=[];for(let s=1;s<n.via.length;s++){const o=kf({x:n.via[s-1][0],z:n.via[s-1][1]},{x:n.via[s][0],z:n.via[s][1]});t.push(...s>1?o.slice(1):o)}let e=0;const i=[0];for(let s=1;s<t.length;s++)e+=Math.hypot(t[s][0]-t[s-1][0],t[s][1]-t[s-1][1]),i.push(e);const r={pace:1,t0:6,...n,path:t,cum:i,len:e};r.members.forEach(s=>{s.group=r,s.ph=Te()*6});const a=r.members.find(s=>s.kind==="packs");return a&&(a.of=r.members.find(s=>s.kind==="horse")),$i.push(r),r}const mn=(n,t,e,i,r,a={})=>({name:n,trade:t,back:e,lat:i,...r,sex:r.kind==="woman"?"f":"m",...a}),si=(n,t,e,i,r=[.08,.06,.05],a=[.7,.66,.55])=>({kind:n,back:t,lat:e,a:i,b:r,c:a,skin:1,h:1,animal:!0}),$c=(n,t,e=0)=>({kind:"cart",back:n,lat:e,a:[.27,.19,.12],b:t,c:t,skin:1,h:1,animal:!0,still:!0}),Jn=[600,-215],Aa=[-650,150],hi=[100,330],Bf=[260,1420],Kc=[1500,890],_v=[-1330,-900],vv=[1430,-640],Gf=[-2790,330],Hf=[2790,1560],Vf=[-330,-400],xv=[300,-960],Wf=[-120,112],Tn=Ki({id:"you",title:"You and three friends",what:"Taking wool to market",from:"Thornhay",to:"Stannerby",carry:"4 packs of wool",via:[Aa,Jn],t0:6.6,members:[mn("You","Hired hand",0,.7,{kind:"man",a:[.13,.2,.26],b:[.24,.18,.12],c:[.36,.15,.08],skin:1,h:1.02},{me:!0,staff:!0}),mn("Tib Rudd","Cook and healer",1.4,-.6,{kind:"woman",a:[.36,.27,.1],b:vo[0],c:vo[2],skin:.9,h:.97},{note:"Joined you in spring"}),mn("Old Saer","Former soldier",5.6,1,{kind:"man",a:[.2,.19,.17],b:oa[2],c:[.16,.17,.2],skin:1,h:1.04},{note:"Fought in the north",staff:!0}),mn("Perkin","Runaway, aged 13",4.4,-1.1,{kind:"hat",a:[.42,.33,.2],b:oa[1],c:zf,skin:1.05,h:.85},{note:"Hungry when you met"}),si("horse",3.4,.1,[.2,.15,.11]),{...si("packs",3.4,.1,[.5,.45,.35],[.62,.57,.45]),still:!0},si("dog",-2,-1,[.3,.22,.12])]}),Di=(n,t,e,i,r,a,s,o,l)=>Ki({title:n,what:t,from:e,to:i,carry:r,via:a,t0:s,pace:l?.75:.95,members:[$c(3.4,o),...l?[si("ox",0,.5,[.3,.17,.09]),si("ox",0,-.5,[.36,.26,.16])]:[si("horse",0,0,ce([[.16,.1,.07],[.3,.2,.12],[.4,.37,.33]]))],mn(n,"Carter",.2,1.6,An("m"),{staff:!0})]});Di("Bennet Dale","Hauling grain to the mill","Thornhay","The watermill","14 sacks of wheat",[Aa,Wf],7.2,[.55,.46,.3],!0);Di("Ivo Lark","Taking flour to the bakers","The watermill","Stannerby","10 sacks of flour",[Wf,Jn],6.2,[.72,.69,.6]);Di("Rolf Winter","Bringing stone for the church","The quarry","Stannerby","3 cut blocks",[xv,Jn],6.8,[.55,.52,.46],!0);Di("Emma Fuller","Delivering ale","Penny Cross","Low Barrow","6 barrels",[hi,Kc],5.6,[.3,.19,.1]);Di("Hugh Pike","Taking fish to market","Mereside","Stannerby","5 baskets of eels",[vv,Jn],6.4,[.32,.35,.33]);Di("Colin Reed","Taking charcoal to the smiths","Ashwold","Stannerby","20 bags of charcoal",[_v,Jn],5.8,[.06,.055,.05]);Di("Joan Garth","Carting hay","Low Barrow","Penny Cross","A load of hay",[Kc,hi],7,[.55,.45,.2],!0);Di("Drew Coppin","Bringing salt from the coast","The east road","Stannerby","8 sacks of salt",[Hf,hi,Jn],5.2,[.75,.74,.7]);Di("Alan Stile","Taking wool down the hill","Upper Fold","Stannerby","12 packs of wool",[Bf,hi,Jn],6.1,[.66,.62,.52]);Ki({title:"Pilgrims",what:"Walking to the saint's bones",from:"The west road",to:"St Orrin's Priory",via:[Gf,Aa,hi,Jn,Vf],t0:4.9,carry:"Bread and candles",pace:1.25,members:Array.from({length:9},(n,t)=>{const e=t%2;return mn(`${ce(e?Bo:Ea)} ${ce(Go)}`,ce(["Pilgrim","Pilgrim","Widow","Penitent"]).replace("Widow",e?"Widow":"Pilgrim"),t*1.5,(t%3-1)*.9,An(e?"f":"m"),{staff:t%3!==1})})});Ki({title:"A wedding party",what:"Walking to church",from:"Penny Cross",to:"Thornhay church",via:[hi,Aa,[-615,192]],t0:6.9,pace:.9,carry:"Flowers and a cake",members:Array.from({length:14},(n,t)=>{const e=t%2;return mn(t===0?"Miles Croft":t===1?"Avice Hollis":`${ce(e?Bo:Ea)} ${ce(["Croft","Hollis"])}`,t===0?"Groom":t===1?"Bride":"Wedding guest",(t>>1)*1.7,e?.6:-.6,{...An(e?"f":"m",!0),...t===1?{a:[.13,.24,.4],c:[.85,.82,.74]}:{}})})});Ki({title:"The tax collector",what:"Counting what each village owes",from:"Stannerby",to:"Upper Fold",via:[Jn,hi,Bf],t0:6.5,pace:1.1,carry:"A locked chest",members:[$c(3.2,[.14,.1,.07]),si("horse",0,0,[.12,.09,.08]),mn("Lambert Sharp","Tax collector",1,1.6,{kind:"man",a:[.06,.1,.28],b:oa[2],c:[.06,.06,.08],skin:1,h:1}),mn("Roger Mudd","Guard",-2.6,.9,{kind:"man",a:[.34,.05,.05],b:oa[2],c:[.2,.21,.23],skin:1,h:1.04},{staff:!0}),mn("Osbert Fenn","Guard",6.2,-.8,{kind:"man",a:[.34,.05,.05],b:oa[2],c:[.2,.21,.23],skin:1,h:1.02},{staff:!0})]});Ki({title:"A drover",what:"Driving cattle to market",from:"The west road",to:"Stannerby",via:[Gf,Aa,hi,Jn],t0:4.4,pace:.85,carry:"9 cattle",members:[...Array.from({length:9},(n,t)=>si("ox",t*1.5,(t%3-1)*1.3,ce([[.3,.17,.09],[.12,.09,.07],[.5,.42,.32],[.36,.24,.13]]))),mn("Noll Barrow","Drover",14.5,.4,An("m"),{staff:!0}),si("dog",13,-1.4,[.1,.09,.08])]});Ki({title:"A friar",what:"Preaching at the crossroads",from:"St Orrin's Priory",to:"Low Barrow",via:[Vf,Jn,hi,Kc],t0:5.5,carry:"Nothing",members:[mn("Brother Tancred","Friar",0,.3,{kind:"man",a:[.3,.27,.22],b:[.3,.27,.22],c:[.3,.27,.22],skin:1,h:1},{staff:!0})]});Ki({title:"Players",what:"Going to the fair",from:"The east road",to:"Thornhay",via:[Hf,hi,Aa],t0:4.6,carry:"Masks, drums and a bear skin",members:[$c(3.3,[.5,.1,.08]),si("horse",0,0,[.42,.4,.36]),mn("Juliana Wren","Singer",-2,.6,{...An("f",!0),a:[.42,.28,.08]}),mn("Piers Nettle","Juggler",6,-.5,{...An("m",!0)}),mn("Kit Oxley","Drummer",6.6,.8,An("m",!0))]});const oc=(n,t,e,i,r,a,s)=>{Yc.push({x:e,z:i,r,kind:t,who:s,list:Array.from({length:n},()=>{const o=Te()*6.28,l=Math.sqrt(Te())*r;return{x:e+Math.cos(o)*l,z:i+Math.sin(o)*l,dir:Te()*6.28,a:ce(a),ph:Te()*6.28,s:He(.9,1.1)}})})},Xf=[[.66,.62,.52],[.6,.55,.45],[.72,.69,.6],[.2,.16,.13]],yv=[[.3,.17,.09],[.12,.09,.07],[.5,.42,.32]];Of.filter(n=>n.type==="fallow"||n.type==="pasture").forEach((n,t)=>{t%4===0?oc(16,"sheep",n.x,n.z,24,Xf):t%9===1&&oc(6,"ox",n.x,n.z,24,yv)});for(const[n,t]of[[420,1330],[120,1560],[430,1560],[-20,1330],[330,1475]])oc(n===330?34:26,"sheep",n,t,n===330?15:34,Xf);[["Hawise Lark",420,1330],["Martin Garth",120,1560],["Edmund Garth",430,1560]].forEach(([n,t,e])=>Ta(n,"Shepherd",{...An(n[0]==="H"?"f":"m")},{x:260,z:1420},[[5.4,{x:t+5,z:e+6,roam:6},"Watching the sheep",0],[19,{x:260,z:1420},"At home",0,!0]],{staff:!0}));function Ho(n,t,e,i,r){let a=0,s=t.length-1;for(e=Math.max(0,Math.min(t[s],e));s-a>1;){const f=a+s>>1;t[f]<=e?a=f:s=f}const o=n[a],l=n[s],c=t[s]-t[a]||1,h=(e-t[a])/c,u=(l[0]-o[0])/c,d=(l[1]-o[1])/c;return r.x=o[0]+u*c*h+d*-i,r.z=o[1]+d*c*h+u*i,r.dir=Math.atan2(u,d),r}const Au=.16,la=n=>{const t=Math.sin(n*127.1)*43758.5453;return t-Math.floor(t)};function Mv(n,t,e,i){const r=t.at.roam||0,a=t.at.dir??n.ph;if(i.pose=t.pose||0,i.hide=!!t.hide,i.act=t.act,i.going=null,i.walk=0,i.dist=0,i.x=t.at.x,i.z=t.at.z,i.dir=a,!r||t.hide)return;const s=e-(t.t+t.len/Ti),o=Math.floor(s/Au),l=g=>g<0?[0,0]:[(la(g+n.ph*91)*2-1)*r,(la(g*3+n.ph*57)*2-1)*r*.6],c=l(o-1),h=l(o),u=h[0]-c[0],d=h[1]-c[1],f=Math.hypot(u,d),m=(s-o*Au)*Ti*.7,_=f?Math.min(1,m/f):1;i.x+=c[0]+u*_,i.z+=c[1]+d*_,_<1?(i.walk=1,i.dist=m,i.dir=Math.atan2(u,d)):i.dir=a+(la(o+n.ph*33)-.5)*1.6}function qf(n,t){const r=t/19+n.ph*3,a=Math.floor(r),s=(r-a)*19,o=x=>[(la(x+n.ph*17)*2-1)*1.5,(la(x*3+n.ph*29)*2-1)*1.5],l=o(a-1),c=o(a),h=c[0]-l[0],u=c[1]-l[1],d=Math.hypot(h,u),f=Math.min(1,s/5),m=la(a+n.ph*7)>.22,_=o(a-2),g=Math.atan2(l[0]-_[0],l[1]-_[1]),p=Math.atan2(h,u),b=Math.min(1,s/2);n.nx=n.x+l[0]+h*f,n.nz=n.z+l[1]+u*f,n.nd=g+Math.atan2(Math.sin(p-g),Math.cos(p-g))*b*b*(3-2*b),n.go=f<1?d*f:null,n.eat=m}function jf(n,t){const e=n.now??={};let i=n.day.length-1;for(;i&&n.day[i].t>t;)i--;const r=n.day[i],a=(t-r.t)*Ti*(n.kid?1.1:1);return r.path&&a<r.len?(Ho(r.path,r.cum,a,n.ph%1.6+.3,e),e.walk=1,e.dist=a,e.pose=0,e.hide=!1,e.act="Walking",e.going=r.act):Mv(n,r,t,e),e}function Jc(n,t){let e=(t-n.t0)*Ti*n.pace;n.s=e,n.state=e<0?"before":e>n.len?"done":"going";for(const i of n.members){const r=i.now??={},a=e-i.back;Ho(n.path,n.cum,a,i.lat,r),n.state==="done"&&(r.x+=Math.sin(i.ph*7)*3,r.z+=Math.cos(i.ph*7)*3),r.walk=i.still||n.state!=="going"?0:1,r.dist=a,r.pose=0,r.hide=n.state==="before"&&!n.id}}const Sv=Object.freeze(Object.defineProperty({__proto__:null,PACE:Ti,REAL:zo,YOU:Tn,along:Ho,groups:$i,herds:Yc,people:Ai,place:jf,placeParty:Jc,wander:qf},Symbol.toStringTag,{value:"Module"}));var ho=function(){var n="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuikqbeeedddillviebeoweuec:q;iekr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbol79IV9Rbrq:P8Yqdbk;3sezu8Jjjjjbcj;eb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Radz1jjjbhwcj;abad9UhoaicefhldnadTmbaoc;WFbGgocjdaocjd6EhDcbhqinaqae9pmeaDaeaq9RaqaDfae6Egkcsfgocl4cifcd4hxdndndndnaoc9WGgmTmbcbhPcehsawcjdfhzalhHinaraH9Rax6midnaraHaxfgl9RcK6mbczhoinawcj;cbfaogifgoc9WfhOdndndndndnaHaic9WfgAco4fRbbaAci4coG4ciGPlbedibkaO9cb83ibaOcwf9cb83ibxikaOalRblalRbbgAco4gCaCciSgCE86bbaocGfalclfaCfgORbbaAcl4ciGgCaCciSgCE86bbaocVfaOaCfgORbbaAcd4ciGgCaCciSgCE86bbaoc7faOaCfgORbbaAciGgAaAciSgAE86bbaoctfaOaAfgARbbalRbegOco4gCaCciSgCE86bbaoc91faAaCfgARbbaOcl4ciGgCaCciSgCE86bbaoc4faAaCfgARbbaOcd4ciGgCaCciSgCE86bbaoc93faAaCfgARbbaOciGgOaOciSgOE86bbaoc94faAaOfgARbbalRbdgOco4gCaCciSgCE86bbaoc95faAaCfgARbbaOcl4ciGgCaCciSgCE86bbaoc96faAaCfgARbbaOcd4ciGgCaCciSgCE86bbaoc97faAaCfgARbbaOciGgOaOciSgOE86bbaoc98faAaOfgORbbalRbiglco4gAaAciSgAE86bbaoc99faOaAfgORbbalcl4ciGgAaAciSgAE86bbaoc9:faOaAfgORbbalcd4ciGgAaAciSgAE86bbaocufaOaAfgoRbbalciGglalciSglE86bbaoalfhlxdkaOalRbwalRbbgAcl4gCaCcsSgCE86bbaocGfalcwfaCfgORbbaAcsGgAaAcsSgAE86bbaocVfaOaAfgORbbalRbegAcl4gCaCcsSgCE86bbaoc7faOaCfgORbbaAcsGgAaAcsSgAE86bbaoctfaOaAfgORbbalRbdgAcl4gCaCcsSgCE86bbaoc91faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc4faOaAfgORbbalRbigAcl4gCaCcsSgCE86bbaoc93faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc94faOaAfgORbbalRblgAcl4gCaCcsSgCE86bbaoc95faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc96faOaAfgORbbalRbvgAcl4gCaCcsSgCE86bbaoc97faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc98faOaAfgORbbalRbogAcl4gCaCcsSgCE86bbaoc99faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc9:faOaAfgORbbalRbrglcl4gAaAcsSgAE86bbaocufaOaAfgoRbbalcsGglalcsSglE86bbaoalfhlxekaOal8Pbb83bbaOcwfalcwf8Pbb83bbalczfhlkdnaiam9pmbaiczfhoaral9RcL0mekkaiam6mialTmidnakTmbawaPfRbbhOcbhoazhiinaiawcj;cbfaofRbbgAce4cbaAceG9R7aOfgO86bbaiadfhiaocefgoak9hmbkkazcefhzaPcefgPad6hsalhHaPad9hmexvkkcbhlasceGmdxikalaxad2fhCdnakTmbcbhHcehsawcjdfhminaral9Rax6mialTmdalaxfhlawaHfRbbhOcbhoamhiinaiawcj;cbfaofRbbgAce4cbaAceG9R7aOfgO86bbaiadfhiaocefgoak9hmbkamcefhmaHcefgHad6hsaHad9hmbkaChlxikcbhocehsinaral9Rax6mdalTmealaxfhlaocefgoad6hsadao9hmbkaChlxdkcbhlasceGTmekc9:hoxikabaqad2fawcjdfakad2z1jjjb8Aawawcjdfakcufad2fadz1jjjb8Aakaqfhqalmbkc9:hoxekcbc99aral9Radcaadca0ESEhokavcj;ebf8Kjjjjbaok;yzeHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecjez:jjjjb8AavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhodnaeTmbcmcsaDceSEhkcbhxcbhmcbhDcbhicbhlindnaoaq9nmbc9:hoxikdndnawRbbgrc;Ve0mbavc;abfalarcl4cu7fcsGcitfgPydlhsaPydbhzdnarcsGgPak9pmbavaiarcu7fcsGcdtfydbaxaPEhraPThPdndnadcd9hmbabaDcetfgHaz87ebaHcdfas87ebaHclfar87ebxekabaDcdtfgHazBdbaHclfasBdbaHcwfarBdbkaxaPfhxavc;abfalcitfgHarBdbaHasBdlavaicdtfarBdbavc;abfalcefcsGglcitfgHazBdbaHarBdlaiaPfhialcefhlxdkdndnaPcsSmbamaPfaPc987fcefhmxekaocefhrao8SbbgPcFeGhHdndnaPcu9mmbarhoxekaocvfhoaHcFbGhHcrhPdninar8SbbgOcFbGaPtaHVhHaOcu9kmearcefhraPcrfgPc8J9hmbxdkkarcefhokaHce4cbaHceG9R7amfhmkdndnadcd9hmbabaDcetfgraz87ebarcdfas87ebarclfam87ebxekabaDcdtfgrazBdbarclfasBdbarcwfamBdbkavc;abfalcitfgramBdbarasBdlavaicdtfamBdbavc;abfalcefcsGglcitfgrazBdbaramBdlaicefhialcefhlxekdnarcpe0mbaxcefgOavaiaqarcsGfRbbgPcl49RcsGcdtfydbaPcz6gHEhravaiaP9RcsGcdtfydbaOaHfgsaPcsGgOEhPaOThOdndnadcd9hmbabaDcetfgzax87ebazcdfar87ebazclfaP87ebxekabaDcdtfgzaxBdbazclfarBdbazcwfaPBdbkavaicdtfaxBdbavc;abfalcitfgzarBdbazaxBdlavaicefgicsGcdtfarBdbavc;abfalcefcsGcitfgzaPBdbazarBdlavaiaHfcsGgicdtfaPBdbavc;abfalcdfcsGglcitfgraxBdbaraPBdlalcefhlaiaOfhiasaOfhxxekaxcbaoRbbgzEgAarc;:eSgrfhsazcsGhCazcl4hXdndnazcs0mbascefhOxekashOavaiaX9RcsGcdtfydbhskdndnaCmbaOcefhxxekaOhxavaiaz9RcsGcdtfydbhOkdndnarTmbaocefhrxekaocdfhrao8SbegHcFeGhPdnaHcu9kmbaocofhAaPcFbGhPcrhodninar8SbbgHcFbGaotaPVhPaHcu9kmearcefhraocrfgoc8J9hmbkaAhrxekarcefhrkaPce4cbaPceG9R7amfgmhAkdndnaXcsSmbarhPxekarcefhPar8SbbgocFeGhHdnaocu9kmbarcvfhsaHcFbGhHcrhodninaP8SbbgrcFbGaotaHVhHarcu9kmeaPcefhPaocrfgoc8J9hmbkashPxekaPcefhPkaHce4cbaHceG9R7amfgmhskdndnaCcsSmbaPhoxekaPcefhoaP8SbbgrcFeGhHdnarcu9kmbaPcvfhOaHcFbGhHcrhrdninao8SbbgPcFbGartaHVhHaPcu9kmeaocefhoarcrfgrc8J9hmbkaOhoxekaocefhokaHce4cbaHceG9R7amfgmhOkdndnadcd9hmbabaDcetfgraA87ebarcdfas87ebarclfaO87ebxekabaDcdtfgraABdbarclfasBdbarcwfaOBdbkavc;abfalcitfgrasBdbaraABdlavaicdtfaABdbavc;abfalcefcsGcitfgraOBdbarasBdlavaicefgicsGcdtfasBdbavc;abfalcdfcsGcitfgraABdbaraOBdlavaiazcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhialcifhlkawcefhwalcsGhlaicsGhiaDcifgDae6mbkkcbc99aoaqSEhokavc;aef8Kjjjjbaok:llevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk;siliui99iue99dnaeTmbcbhiabhlindndnJ;Zl81Zalcof8UebgvciV:Y:vgoal8Ueb:YNgrJb;:FSNJbbbZJbbb:;arJbbbb9GEMgw:lJbbb9p9DTmbaw:OhDxekcjjjj94hDkalclf8Uebhqalcdf8UebhkabavcefciGaiVcetfaD87ebdndnaoak:YNgwJb;:FSNJbbbZJbbb:;awJbbbb9GEMgx:lJbbb9p9DTmbax:Ohkxekcjjjj94hkkabavcdfciGaiVcetfak87ebdndnaoaq:YNgoJb;:FSNJbbbZJbbb:;aoJbbbb9GEMgx:lJbbb9p9DTmbax:Ohqxekcjjjj94hqkabavcufciGaiVcetfaq87ebdndnJbbjZararN:tawawN:taoaoN:tgrJbbbbarJbbbb9GE:rJb;:FSNJbbbZMgr:lJbbb9p9DTmbar:Ohqxekcjjjj94hqkabavciGaiVcetfaq87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2geTmbinababydbgdcwtcw91:Yadce91cjjj;8ifcjjj98G::NUdbabclfhbaecufgembkkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaiczfhiaeczfheadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkkkebcjwklz9Kbb",t="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuikqbbebeedddilve9Weeeviebeoweuec:q;Aekr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbwl79IV9RbDq;t9tqlbzik9:evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaec:q:yjjbfai86bbaecitc:q1jjbfab8Piw83ibaecefgecjd9hmbkk;h8JlHud97euo978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Rad;8qbbcj;abad9UhoaicefhldnadTmbaoc;WFbGgocjdaocjd6EhwcbhDinaDae9pmeawaeaD9RaDawfae6Egqcsfgoc9WGgkci2hxakcethmaocl4cifcd4hPabaDad2fhscbhzdnincehHalhOcbhAdninaraO9RaP6miavcj;cbfaAak2fhCaOaPfhlcbhidnakc;ab6mbaral9Rc;Gb6mbcbhoinaCaofhidndndndndnaOaoco4fRbbgXciGPlbedibkaipxbbbbbbbbbbbbbbbbpklbxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklbalczfhlkdndndndndnaXcd4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklzxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklzalczfhlkdndndndndnaXcl4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklaxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklaalczfhlkdndndndndnaXco4Plbedibkaipxbbbbbbbbbbbbbbbbpkl8WxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WalclfaYpQbfaXc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WalcwfaYpQbfaXc:q:yjjbfRbbfhlxekaialpbbbpkl8Walczfhlkaoc;abfhiaocjefak0meaihoaral9Rc;Fb0mbkkdndnaiak9pmbaici4hoinaral9RcK6mdaCaifhXdndndndndnaOaico4fRbbaocoG4ciGPlbedibkaXpxbbbbbbbbbbbbbbbbpklbxikaXalpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaXalpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaXalpbbbpklbalczfhlkaocdfhoaiczfgiak6mbkkalTmbaAci6hHalhOaAcefgohAaoclSmdxekkcbhlaHceGmdkdnakTmbavcjdfazfhiavazfpbdbhYcbhXinaiavcj;cbfaXfgopblbgLcep9TaLpxeeeeeeeeeeeeeeeegQp9op9Hp9rgLaoakfpblbg8Acep9Ta8AaQp9op9Hp9rg8ApmbzeHdOiAlCvXoQrLgEaoamfpblbg3cep9Ta3aQp9op9Hp9rg3aoaxfpblbg5cep9Ta5aQp9op9Hp9rg5pmbzeHdOiAlCvXoQrLg8EpmbezHdiOAlvCXorQLgQaQpmbedibedibedibediaYp9UgYp9AdbbaiadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaEa8EpmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaLa8ApmwKDYq8AkEx3m5P8Es8FgLa3a5pmwKDYq8AkEx3m5P8Es8Fg8ApmbezHdiOAlvCXorQLgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaLa8ApmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfhiaXczfgXak6mbkkazclfgzad6mbkasavcjdfaqad2;8qbbavavcjdfaqcufad2fad;8qbbaqaDfhDc9:hoalmexikkc9:hoxekcbc99aral9Radcaadca0ESEhokavcj;kbf8Kjjjjbaokwbz:bjjjbk;uzeHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecje;8kbavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhodnaeTmbcmcsaDceSEhkcbhxcbhmcbhDcbhicbhlindnaoaq9nmbc9:hoxikdndnawRbbgrc;Ve0mbavc;abfalarcl4cu7fcsGcitfgPydlhsaPydbhzdnarcsGgPak9pmbavaiarcu7fcsGcdtfydbaxaPEhraPThPdndnadcd9hmbabaDcetfgHaz87ebaHcdfas87ebaHclfar87ebxekabaDcdtfgHazBdbaHclfasBdbaHcwfarBdbkaxaPfhxavc;abfalcitfgHarBdbaHasBdlavaicdtfarBdbavc;abfalcefcsGglcitfgHazBdbaHarBdlaiaPfhialcefhlxdkdndnaPcsSmbamaPfaPc987fcefhmxekaocefhrao8SbbgPcFeGhHdndnaPcu9mmbarhoxekaocvfhoaHcFbGhHcrhPdninar8SbbgOcFbGaPtaHVhHaOcu9kmearcefhraPcrfgPc8J9hmbxdkkarcefhokaHce4cbaHceG9R7amfhmkdndnadcd9hmbabaDcetfgraz87ebarcdfas87ebarclfam87ebxekabaDcdtfgrazBdbarclfasBdbarcwfamBdbkavc;abfalcitfgramBdbarasBdlavaicdtfamBdbavc;abfalcefcsGglcitfgrazBdbaramBdlaicefhialcefhlxekdnarcpe0mbaxcefgOavaiaqarcsGfRbbgPcl49RcsGcdtfydbaPcz6gHEhravaiaP9RcsGcdtfydbaOaHfgsaPcsGgOEhPaOThOdndnadcd9hmbabaDcetfgzax87ebazcdfar87ebazclfaP87ebxekabaDcdtfgzaxBdbazclfarBdbazcwfaPBdbkavaicdtfaxBdbavc;abfalcitfgzarBdbazaxBdlavaicefgicsGcdtfarBdbavc;abfalcefcsGcitfgzaPBdbazarBdlavaiaHfcsGgicdtfaPBdbavc;abfalcdfcsGglcitfgraxBdbaraPBdlalcefhlaiaOfhiasaOfhxxekaxcbaoRbbgzEgAarc;:eSgrfhsazcsGhCazcl4hXdndnazcs0mbascefhOxekashOavaiaX9RcsGcdtfydbhskdndnaCmbaOcefhxxekaOhxavaiaz9RcsGcdtfydbhOkdndnarTmbaocefhrxekaocdfhrao8SbegHcFeGhPdnaHcu9kmbaocofhAaPcFbGhPcrhodninar8SbbgHcFbGaotaPVhPaHcu9kmearcefhraocrfgoc8J9hmbkaAhrxekarcefhrkaPce4cbaPceG9R7amfgmhAkdndnaXcsSmbarhPxekarcefhPar8SbbgocFeGhHdnaocu9kmbarcvfhsaHcFbGhHcrhodninaP8SbbgrcFbGaotaHVhHarcu9kmeaPcefhPaocrfgoc8J9hmbkashPxekaPcefhPkaHce4cbaHceG9R7amfgmhskdndnaCcsSmbaPhoxekaPcefhoaP8SbbgrcFeGhHdnarcu9kmbaPcvfhOaHcFbGhHcrhrdninao8SbbgPcFbGartaHVhHaPcu9kmeaocefhoarcrfgrc8J9hmbkaOhoxekaocefhokaHce4cbaHceG9R7amfgmhOkdndnadcd9hmbabaDcetfgraA87ebarcdfas87ebarclfaO87ebxekabaDcdtfgraABdbarclfasBdbarcwfaOBdbkavc;abfalcitfgrasBdbaraABdlavaicdtfaABdbavc;abfalcefcsGcitfgraOBdbarasBdlavaicefgicsGcdtfasBdbavc;abfalcdfcsGcitfgraABdbaraOBdlavaiazcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhialcifhlkawcefhwalcsGhlaicsGhiaDcifgDae6mbkkcbc99aoaqSEhokavc;aef8Kjjjjbaok:llevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:EPliuo97eue978Jjjjjbca9Rhidndnadcl9hmbdnaec98GglTmbcbhvabhdinadadpbbbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbadczfhdavclfgval6mbkkalae9pmeaiaeciGgvcdtgdVcbczad9R;8kbaiabalcdtfglad;8qbbdnavTmbaiaipblbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpklbkalaiad;8qbbskdnaec98GgxTmbcbhvabhdinadczfglalpbbbgopxbbbbbbFFbbbbbbFFgkp9oadpbbbgDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eaDaopmbediwDqkzHOAKY8AEgoczp:Sep;6egrp;Geaoczp:Reczp:Sep;6egwp;Gep;Kep;Legopxb;:FSb;:FSb;:FSb;:FSawaopxbbbbbbbbbbbbbbbbp:2egqawpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegwawp;Meaoaop;Mearaqaramp9op9rp;Kegoaop;Mep;Kep;Kep;Jep;Negrp;Mepxbbn0bbn0bbn0bbn0gqp;Keczp:Reawarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9op9qgwaoarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogopmwDKYqk8AExm35Ps8E8Fp9qpkbbadaDakp9oawaopmbezHdiOAlvCXorQLp9qpkbbadcafhdavclfgvax6mbkkaxae9pmbaiaeciGgvcitgdfcbcaad9R;8kbaiabaxcitfglad;8qbbdnavTmbaiaipblzgopxbbbbbbFFbbbbbbFFgkp9oaipblbgDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eaDaopmbediwDqkzHOAKY8AEgoczp:Sep;6egrp;Geaoczp:Reczp:Sep;6egwp;Gep;Kep;Legopxb;:FSb;:FSb;:FSb;:FSawaopxbbbbbbbbbbbbbbbbp:2egqawpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegwawp;Meaoaop;Mearaqaramp9op9rp;Kegoaop;Mep;Kep;Kep;Jep;Negrp;Mepxbbn0bbn0bbn0bbn0gqp;Keczp:Reawarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9op9qgwaoarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogopmwDKYqk8AExm35Ps8E8Fp9qpklzaiaDakp9oawaopmbezHdiOAlvCXorQLp9qpklbkalaiad;8qbbkk;4wllue97euv978Jjjjjbc8W9Rhidnaec98GglTmbcbhvabhoinaiaopbbbgraoczfgwpbbbgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklbaopxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaqakp;Mearp;Keczp:ReaDakp;Mearp;Keamp9op9qgkpmbezHdiOAlvCXorQLgrp5baipblbpEb:T:j83ibaocwfarp5eaipblbpEe:T:j83ibawaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblbpEd:T:j83ibaocKfakp5eaipblbpEi:T:j83ibaocafhoavclfgval6mbkkdnalae9pmbaiaeciGgvcitgofcbcaao9R;8kbaiabalcitfgwao;8qbbdnavTmbaiaipblbgraipblzgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklaaipxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaqakp;Mearp;Keczp:ReaDakp;Mearp;Keamp9op9qgkpmbezHdiOAlvCXorQLgrp5baipblapEb:T:j83ibaiarp5eaipblapEe:T:j83iwaiaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblapEd:T:j83izaiakp5eaipblapEi:T:j83iKkawaiao;8qbbkk:Pddiue978Jjjjjbc;ab9Rhidnadcd4ae2glc98GgvTmbcbhdabheinaeaepbbbgocwp:Recwp:Sep;6eaocep:SepxbbjZbbjZbbjZbbjZp:UepxbbjFbbjFbbjFbbjFp9op;Mepkbbaeczfheadclfgdav6mbkkdnaval9pmbaialciGgdcdtgeVcbc;abae9R;8kbaiabavcdtfgvae;8qbbdnadTmbaiaipblbgocwp:Recwp:Sep;6eaocep:SepxbbjZbbjZbbjZbbjZp:UepxbbjFbbjFbbjFbbjFp9op;Mepklbkavaiae;8qbbkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkkebcjwklz9Tbb",e=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),i=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var r=WebAssembly.validate(e)?t:n,a,s=WebAssembly.instantiate(o(r),{}).then(function(p){a=p.instance,a.exports.__wasm_call_ctors()});function o(p){for(var b=new Uint8Array(p.length),x=0;x<p.length;++x){var v=p.charCodeAt(x);b[x]=v>96?v-97:v>64?v-39:v+4}for(var E=0,x=0;x<p.length;++x)b[E++]=b[x]<60?i[b[x]]:(b[x]-60)*64+b[++x];return b.buffer.slice(0,E)}function l(p,b,x,v,E,T){var C=a.exports.sbrk,R=x+3&-4,M=C(R*v),y=C(E.length),D=new Uint8Array(a.exports.memory.buffer);D.set(E,y);var z=p(M,x,v,y,E.length);if(z==0&&T&&T(M,R,v),b.set(D.subarray(M,M+x*v)),C(M-C(0)),z!=0)throw new Error("Malformed buffer data: "+z)}var c={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp"},h={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},u=[],d=0;function f(p){var b={object:new Worker(p),pending:0,requests:{}};return b.object.onmessage=function(x){var v=x.data;b.pending-=v.count,b.requests[v.id][v.action](v.value),delete b.requests[v.id]},b}function m(p){for(var b="var instance; var ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(o(r))+"]), {}).then(function(result) { instance = result.instance; instance.exports.__wasm_call_ctors(); });self.onmessage = workerProcess;"+l.toString()+g.toString(),x=new Blob([b],{type:"text/javascript"}),v=URL.createObjectURL(x),E=0;E<p;++E)u[E]=f(v);URL.revokeObjectURL(v)}function _(p,b,x,v,E){for(var T=u[0],C=1;C<u.length;++C)u[C].pending<T.pending&&(T=u[C]);return new Promise(function(R,M){var y=new Uint8Array(x),D=d++;T.pending+=p,T.requests[D]={resolve:R,reject:M},T.object.postMessage({id:D,count:p,size:b,source:y,mode:v,filter:E},[y.buffer])})}function g(p){s.then(function(){var b=p.data;try{var x=new Uint8Array(b.count*b.size);l(a.exports[b.mode],x,b.count,b.size,b.source,a.exports[b.filter]),self.postMessage({id:b.id,count:b.count,action:"resolve",value:x},[x.buffer])}catch(v){self.postMessage({id:b.id,count:b.count,action:"reject",value:v})}})}return{ready:s,supported:!0,useWorkers:function(p){m(p)},decodeVertexBuffer:function(p,b,x,v,E){l(a.exports.meshopt_decodeVertexBuffer,p,b,x,v,a.exports[c[E]])},decodeIndexBuffer:function(p,b,x,v){l(a.exports.meshopt_decodeIndexBuffer,p,b,x,v)},decodeIndexSequence:function(p,b,x,v){l(a.exports.meshopt_decodeIndexSequence,p,b,x,v)},decodeGltfBuffer:function(p,b,x,v,E,T){l(a.exports[h[E]],p,b,x,v,a.exports[c[T]])},decodeGltfBufferAsync:function(p,b,x,v,E){return u.length>0?_(p,b,x,h[v],c[E]):s.then(function(){var T=new Uint8Array(p*b);return l(a.exports[h[v]],T,p,b,x,a.exports[c[E]]),T})}}}();const wv=""+new URL("people-BPJJif27.bin",import.meta.url).href,yo=matchMedia("(pointer: coarse)").matches?[11,42]:[22,75],Ev=.4;let be,mr={x:0,y:0,z:0},lc,cc;const Ri={},Nn={},ms=new re,Ru=new re,Ke=new F,dn=new F,nn=new F,ja=new Yn,Ul=new Yn,Tv=new F(1,1,1),Mo=new F(0,1,0),Xn=n=>{const t=e=>Math.round(Math.min(1,Math.max(0,e))**.45454545454545453*255);return t(n[0])*65536+t(n[1])*256+t(n[2])},Av=`attribute vec4 ji; attribute vec4 jw; attribute vec4 info; attribute vec3 fat; attribute vec4 row; attribute vec4 cols; attribute vec4 more; uniform highp sampler2D bones;
  mat4 bone(float r, float j){ float k = floor((r + .5)/ROWS); int y = int(r - k*ROWS + .5), x = int(j + .5)*3 + int(k)*WIDE; vec4 a = texelFetch(bones, ivec2(x, y), 0), b = texelFetch(bones, ivec2(x + 1, y), 0), c = texelFetch(bones, ivec2(x + 2, y), 0); return mat4(a.x, b.x, c.x, 0., a.y, b.y, c.y, 0., a.z, b.z, c.z, 0., a.w, b.w, c.w, 1.); }
  mat4 pose(float r){ return bone(r, ji.x)*jw.x + bone(r, ji.y)*jw.y + bone(r, ji.z)*jw.z + bone(r, ji.w)*jw.w; }`,Cu="mat4 B = pose(row.x)*(1. - row.z) + pose(row.y)*row.z;",Rv="vec3 transformed = (B*vec4(position*2.34047 + fat*.2*row.w, 1.)).xyz;";function Pu(n,t,e,i,r){return n.onBeforeCompile=a=>{a.uniforms.bones={value:e},a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
#define ROWS ${i}.
#define WIDE ${r}
${Av}`+(t?"":`
      varying vec3 vC; varying vec3 vR; varying float vA; varying float vS; vec3 un(float c){ vec3 p = vec3(floor(c/65536.), mod(floor(c/256.), 256.), mod(c, 256.))/255.; return pow(p, vec3(2.2)); }`)).replace("#include <begin_vertex>",(t?Cu:"")+Rv),!t&&(a.vertexShader=a.vertexShader.replace("#include <beginnormal_vertex>",`${Cu} vec3 objectNormal = mat3(B)*normal;
      float S = floor(info.x*255. + .5), red = info.y, hair = info.z*more.y; vec3 skin = un(more.x), hc = un(cols.w); vR = position*2.34047; vA = info.w; vS = S;
      vC = S < .5 ? mix(skin*(1. - red*vec3(.05, .42, .38)), hc*.8, hair) : S < 1.5 ? un(cols.x) : S < 2.5 ? un(cols.y) : S < 3.5 ? un(cols.z) : S < 4.5 ? vec3(.085, .052, .03) : S < 5.5 ? hc : S < 6.5 ? un(more.z) : mix(vec3(.62, .6, .56), vec3(.05, .03, .02), red);`),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vC; varying vec3 vR; varying float vA; varying float vS;
      float h3(vec3 p){ p = fract(p*vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y)*p.z); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`).replace("#include <color_fragment>","vec3 c = vC; if (vS > .5 && vS < 6.6) { float worn = n3(vR*9.) - .5, weave = n3(vR*vec3(260., 420., 260.)) - .5, px = fwidth(vR.y)*420.; bool hr = vS > 4.6 && vS < 5.6; if (hr) weave = n3(vR*vec3(300., 30., 300.)) - .5; c *= 1. + worn*.3 + weave*(hr ? .7 : .3)*(1. - smoothstep(.6, 2., px)); if (!hr) c = mix(c, vec3(.17, .12, .07), .5*(1. - smoothstep(.0, .42, vR.y + worn*.2))); } c *= mix(.32, 1., vA*vA); if (!gl_FrontFacing) c *= .35; diffuseColor.rgb *= c;"))},n.customProgramCacheKey=()=>"people"+t+i,n}async function Cv(n,t){await ho.ready;const e=await(await fetch(wv)).arrayBuffer(),i=new DataView(e).getUint32(0,!0);be=JSON.parse(new TextDecoder().decode(new Uint8Array(e,4,i)));const r=4+Math.ceil(i/4)*4,a=h=>new Uint8Array(e,r+h.at,h.len);Pv(new Int16Array(e.slice(r+be.moves.at,r+be.moves.at+be.moves.len)));const s=(h,u,d)=>[Pu(new Ci({side:2}),!1,h,u,d),Pu(new yf({depthPacking:3201,side:2}),!0,h,u,d)],o=s(lc,be.rows,be.bones.length*3);Dv(a);const l=s(cc,be.beasts.rows,be.beasts.bones.length*3),c={horse:20,ox:90,sheep:700,dog:12,packs:3};for(const h in be.meshes)Ri[h]=be.meshes[h].map((u,d)=>{const[f,m]=c[h]?l:o,_=new Uint8Array(u.n*28),g=new Uint8Array(u.t*4);ho.decodeVertexBuffer(_,u.n,28,a(u.v)),ho.decodeIndexBuffer(g,u.t,4,a(u.i));const p=new ve,b=new hu(new Int8Array(_.buffer),28),x=new hu(_,28),v=new Int16Array(u.n*3),E=new DataView(_.buffer);for(let M=0;M<u.n;M++)for(let y=0;y<3;y++)v[M*3+y]=E.getInt16(M*28+y*2,!0);p.setIndex(new gn(new Uint32Array(g.buffer),1)),p.setAttribute("position",new gn(v,3,!0)),p.setAttribute("normal",new cr(b,3,8,!0)),p.setAttribute("fat",new cr(b,3,12,!0)),p.setAttribute("ji",new cr(x,4,16,!1)),p.setAttribute("jw",new cr(x,4,20,!0)),p.setAttribute("info",new cr(x,4,24,!0));const T=d===0?70:d===1?260:c[h]||t,C={};for(const M of["row","cols","more"])C[M]=new da(new Float32Array(T*4),4),C[M].setUsage(35048),p.setAttribute(M,C[M]);const R=new Ss(p,f,T);return R.customDepthMaterial=m,R.castShadow=!0,R.receiveShadow=!0,R.frustumCulled=!1,R.count=0,R.instanceMatrix.setUsage(35048),n.add(R),{m:R,at:C,n:0,cap:T}});return Uv(n),be}function Pv(n){const t=be.bones.length,e=be.rows,i=t*4+3,r=Object.keys(be.skel),a=new Uint16Array(t*3*e*r.length*4),s=of.toHalfFloat,o=f=>be.bones.indexOf(f),l=["LeftFoot","RightFoot","LeftToeBase","RightToeBase"].map(o),c=[o("RightHand"),o("LeftHand")],h=new Float32Array(t*3),u=Array.from({length:t},()=>new Yn),d=new re;r.forEach((f,m)=>{const _=be.skel[f],g=_.fix.map(x=>new Yn(...x)),p=_.rest,b=[];_.at=m*e,_.hold=b;for(let x=0;x<e;x++){const v=x*i;for(let R=0;R<t;R++){u[R].set(n[v+R*4],n[v+R*4+1],n[v+R*4+2],n[v+R*4+3]).normalize().multiply(g[R]);const M=be.parent[R];if(M<0)for(let y=0;y<3;y++)h[y]=n[v+t*4+y]/500*_.leg;else Ke.set(p[R][0]-p[M][0],p[R][1]-p[M][1],p[R][2]-p[M][2]).applyQuaternion(u[M]),h[R*3]=h[M*3]+Ke.x,h[R*3+1]=h[M*3+1]+Ke.y,h[R*3+2]=h[M*3+2]+Ke.z}let E=9;for(const R of l)Ke.set(0,-p[R][1],R===l[2]||R===l[3]?.03:-.05).applyQuaternion(u[R]),E=Math.min(E,h[R*3+1]+Ke.y);for(let R=0;R<t;R++){d.makeRotationFromQuaternion(u[R]);const M=d.elements,y=((x*r.length+m)*t*3+R*3)*4;for(let D=0;D<3;D++){const z=h[R*3+D]-(M[D]*p[R][0]+M[4+D]*p[R][1]+M[8+D]*p[R][2])-(D===1?E:0);a[y+D*4]=s(M[D]),a[y+D*4+1]=s(M[4+D]),a[y+D*4+2]=s(M[8+D]),a[y+D*4+3]=s(z)}}const T=c.map(R=>new F(R===c[0]?-.035:.035,-.075,.025).applyQuaternion(u[R]).add(new F(h[R*3],h[R*3+1]-E,h[R*3+2]))),C=c.map(R=>new F(0,-.25,1).normalize().applyQuaternion(u[R]));b.push({r:T[0],l:T[1],tr:C[0],tl:C[1]})}}),lc=new Ms(a,t*3*r.length,e,1023,1016),lc.needsUpdate=!0}function Dv(n){const t=be.beasts,e=t.bones.length,i=new Uint8Array(t.rows*e*24),r=of.toHalfFloat;ho.decodeVertexBuffer(i,t.data.n,24,n(t.data));const a=new Int16Array(i.buffer),s=new Uint16Array(t.rows*e*12);for(let o=0;o<e;o++)for(let l=0;l<t.rows;l++)for(let c=0;c<12;c++)s[(l*e+o)*12+c]=r(a[(o*t.rows+l)*12+c]/8e3);cc=new Ms(s,e*3,t.rows,1023,1016),cc.needsUpdate=!0}function Du(n,t,e,i,r,a,s,o,l,c,h,u){const d=be.beasts.kinds[n==="packs"?"horse":n],f=l!=null?"walk":c?"graze":"stand",m=d.clips[f],_=t.body??={fat:0,cols:[Xn(t.a),Xn(t.b||[.1,.08,.06]),Xn(t.c||[.6,.55,.45]),Xn(n==="horse"?t.a.map(R=>R*.3):[.1,.08,.06])],more:[0,0,Xn(t.b||t.a),0]},g=(R,M)=>{const y=d.clips[R];M=ta(M)*y.n;const D=Math.floor(M)%y.n;return[d.at+y.row+D,d.at+y.row+(D+1)%y.n,M-Math.floor(M)]};_.name!==f&&(_.was=_.last,_.name=f,_.since=h);let[p,b,x]=g(f,l!=null?l/(m.travel*s)+u:(h+u*9)/m.sec);const v=x>.5?b:p,E=(h-_.since)/.7;_.was!=null&&E<1&&E>=0?(b=v,p=_.was,x=E*E*(3-2*E)):(_.was=null,_.last=v);const T=s*o,C=Math.hypot(mr.x-e,mr.y-i,mr.z-r)/o/(n==="horse"||n==="ox"||n==="packs"?1.6:1);ms.compose(Ke.set(e,i,r),Lv.setFromAxisAngle(Mo,a),dn.set(T,T,T)),hc(n,C<yo[0]?0:C<yo[1]?1:2,p,b,x,_)}const Lv=new Yn,Oa=[.3,.2,.11],Il=[.2,.2,.21];function Fv(n){const t=[],e=[],i=[];for(const[a,s]of n){const o=a.toNonIndexed();t.push(...o.attributes.position.array),e.push(...o.attributes.normal.array);for(let l=0;l<o.attributes.position.count;l++)i.push(...s)}const r=new ve;return r.setAttribute("position",new Nt(t,3)),r.setAttribute("normal",new Nt(e,3)),r.setAttribute("color",new Nt(i,3)),r}function Uv(n){const t=(o,l=.016)=>[new cs(l,l*1.1,o,7).translate(0,-o/2,0),Oa],e=(o,l,c,h,u,d,f=Il)=>[new Yi(h,u,d).translate(o,l,c),f],i=()=>{const o=new Tf;return o.moveTo(0,0),o.quadraticCurveTo(.45,.02,.8,-.2),o.quadraticCurveTo(.42,-.06,0,-.08),[new Nc(o,{depth:.006,bevelEnabled:!1,curveSegments:7}).rotateX(Math.PI/2).translate(0,-.03,0),Il]},r=new cs(.075,.035,.15,4,1).rotateY(Math.PI/4).scale(1,1,.28).rotateZ(Math.PI/2).translate(.08,-.05,0),a={axe:[t(.85),[r,Il]],hoe:[t(1.45),e(.07,-.01,0,.16,.012,.13)],rake:[t(1.75),e(0,-.01,0,.03,.03,.56,Oa),...[-3,-2,-1,0,1,2,3].map(o=>e(.035,-.03,o*.085,.07,.012,.012,Oa))],scythe:[t(1.6,.018),i(),e(.05,-.62,0,.1,.025,.025,Oa),e(.05,-1.15,0,.1,.025,.025,Oa)],hammer:[t(.36,.013),e(0,-.03,0,.13,.05,.05)],staff:[t(1.75,.015)]},s=new Ci({vertexColors:!0,side:2});for(const o in a){const l=new Ss(Fv(a[o]),s,260);l.castShadow=!0,l.frustumCulled=!1,l.count=0,n.add(l),Nn[o]=l}}const Lu={axe:[.62,1],hammer:[.3,1],hoe:[.62,-1],rake:[.8,-1],scythe:[.85,-1]};function Iv(n,t,e,i,r,a,s,o){const l=Nn[n];if(l.count>=260)return;const c=be.skel[t].hold[e-be.skel[t].at];if(c){if(n==="staff")Ke.copy(c.r),nn.set(-.06,1,.1).normalize(),dn.copy(Ke).addScaledVector(nn,.5),dn.y=Math.max(dn.y,Ke.y+.3);else{const[h,u]=Lu[n];if(nn.copy(c.tr).multiplyScalar(u),n!=="hammer"){dn.subVectors(c.r,c.l);const d=dn.length();d>.1&&(dn.dot(nn)<0&&dn.negate(),nn.lerp(dn.multiplyScalar(1/d),Math.min(1,d*3))),u<0&&nn.y>-.35&&(nn.y=-.35)}nn.normalize(),Ke.copy(c.r),dn.copy(Ke).addScaledVector(nn,h),u<0&&dn.y<.03&&(dn.y=.03)}if(nn.subVectors(dn,Ke).normalize(),ja.setFromUnitVectors(Mo,nn),n!=="staff"){Ke.set(1,0,0).applyQuaternion(ja);const h=n==="scythe"?[-1,0,.25]:n==="axe"?[0,-.7,.8]:[0,-.6,-1],u=new F(...h).addScaledVector(nn,-(h[0]*nn.x+h[1]*nn.y+h[2]*nn.z)).normalize();Ul.setFromUnitVectors(Ke,u),ja.premultiply(Ul)}ms.compose(Ke.set(i,r,a),Ul.setFromAxisAngle(Mo,s),dn.clone().set(o,o,o)),Ru.compose(Nv.copy(c.r).addScaledVector(nn,n==="staff"?.5:Lu[n][0]),ja,Tv),l.setMatrixAt(l.count++,ms.multiply(Ru))}}const Nv=new F,kv=[[/Cutting wheat/,"scythe","scythe"],[/Splitting|Dressing a block/,"chop","axe"],[/Breaking|Weeding|herb garden|Levering/,"dig","hoe"],[/dung|Stacking|charcoal/,"rake","rake"],[/Mending a fence|Working at the door/,"hammer","hammer"],[/sheaves|Gleaning|nets|Packing|Unloading|grain|Drawing/,"gather"],[/Selling|Haggling|Visiting|Buying|delivery/,["talk","talk2","wait"]],[/Drinking/,["drink","talk","talk2"]],[/Resting/,"sit"],[/Watching|watch|Checking|stalls|Reading/,["look","wait"]]],Ov={},zv=n=>Ov[n??""]??=kv.find(t=>t[0].test(n))||[0,["idle","wait"]],Fu=[[.05,.032,.02],[.1,.06,.032],[.17,.1,.05],[.28,.17,.08],[.2,.075,.03],[.21,.19,.165]],ta=n=>n-Math.floor(n);function Bv(n){const t=ta(n.ph*7.13),e=ta(n.ph*13.7),i=ta(n.ph*29.3),r=n.sex==="f",a=n.kid,s=a?r?"girl":"boy":r?"woman":"man",o=/Monk|Friar|Clerk|Tax|Groom/.test(n.trade||""),l=/^Old/.test(n.name)||n.age>53,c=n.kind==="hat"?"straw":a?r?t<.5?"long":"coif":"hair":r?n.trade==="Bride"||t<.1?"long":t<.62?"veil":t<.8?"straw":"coif":o?t<.5?"hood":"hair":/Guard/.test(n.trade||"")?"coif":t<.5?"hood":"hair",h=a?n.h*1.75/be.skel[s].tall:n.h,u=(n.skin||1)*.92,d=c==="straw"?[.62,.47,.2]:n.c||[.6,.55,.45],f=n.a;return{k:s,body:o&&!r?"gown":s,hat:`${s}-${c}`,s:h,fat:a?0:e*e*.95-.18,walk:a?"walk":r?i<.5?"walkf":"walkf2":["walk","walk2","walk3"][Math.floor(i*3)],cols:[Xn(f),Xn(n.b&&!r?n.b:[.2,.16,.12]),Xn(d),Xn(l?Fu[5]:Fu[Math.floor(e*5)])],more:[Xn([.68*u,.445*u*(1-.1*t),.33*u*(1-.15*t)]),a||r?0:i<.45?.8:i<.75?.3:.05,Xn(n.b&&r?n.b:[.62,.57,.47]),0],clip:null,pick:ta(n.ph*17.9)}}function Gv(n){mr=n;for(const t in Ri)for(const e of Ri[t])e.n=0;for(const t in Nn)Nn[t].count=0}function Hv(n,t,e,i,r,a,s,o,l,c){const h=n.body??=Bv(n),u=be.skel[h.k],d=s==null?zv(o):null,f=d?Array.isArray(d[1])?d[1][Math.floor(h.pick*d[1].length)]:d[1]:h.walk;be.clips[f];const m=h.s*a;if(h.clip!==f&&(h.was=h.clip&&Uu(h,u,h.clip,h.d??0,l,n.ph,!1)[0],h.clip=f,h.since=l),h.d=s??0,h.dir==null||Math.abs(l-h.seen)>.5)h.dir=r;else{let E=r-h.dir;E-=Math.round(E/6.28318)*6.28318,h.dir+=E*Math.min(1,(l-h.seen)*7)}h.seen=l;let[_,g,p]=Uu(h,u,f,s??0,l,n.ph,c);const b=(l-h.since)/Ev;h.was&&b<1&&b>=0?(g=p>.5?g:_,_=h.was,p=b*b*(3-2*b)):h.was=0;const x=Math.hypot(mr.x-t,mr.y-e,mr.z-i)/a,v=x<yo[0]?0:x<yo[1]?1:2;if(ms.compose(Ke.set(t,e,i),ja.setFromAxisAngle(Mo,h.dir),dn.set(m,m,m)),hc(h.body,v,_,g,p,h),hc(h.hat,v,_,g,p,h),x<160){const E=d?d[2]:n.staff?"staff":null;(E||n.staff&&!/talk|drink|sit/.test(f))&&Iv(E||"staff",h.k,p>.5?g:_,t,e,i,h.dir,m)}}function Uu(n,t,e,i,r,a,s){const o=be.clips[e];let l=o.travel?(s?r*1.3:i/(o.travel*t.leg*n.s))+a:(r+a*40)/o.sec;l=ta(l)*o.n;const c=Math.floor(l)%o.n,h=t.at+o.row;return[h+c,h+(c+1)%o.n,l-Math.floor(l)]}function hc(n,t,e,i,r,a){let s=Ri[n][t];for(;s.n>=s.cap&&t<2;)s=Ri[n][++t];if(s.n>=s.cap)return;const o=s.n++;s.m.setMatrixAt(o,ms),s.at.row.setXYZW(o,e,i,r,a.fat),s.at.cols.setXYZW(o,...a.cols),s.at.more.setXYZW(o,...a.more)}function Vv(){for(const n in Ri)for(const t of Ri[n])if(t.m.count=t.n,t.m.visible=t.n>0,!!t.n)for(const e of[t.m.instanceMatrix,t.at.row,t.at.cols,t.at.more])e.clearUpdateRanges(),e.addUpdateRange(0,t.n*e.itemSize),e.needsUpdate=!0;for(const n in Nn)Nn[n].visible=Nn[n].count>0,Nn[n].instanceMatrix.needsUpdate=!0}function Wv(){for(const n in Ri)for(const t of Ri[n])t.m.visible=!0,t.m.count=Math.max(1,t.m.count);for(const n in Nn)Nn[n].visible=!0,Nn[n].count=Math.max(1,Nn[n].count)}const Yf=1,$f=5.5,ts=20.9,Xv=190,qv=ts-$f,It={wheat:{n:"Wheat",u:"sack",w:3,base:12},flour:{n:"Flour",u:"sack",w:3,base:18},barley:{n:"Barley",u:"sack",w:3,base:8},ale:{n:"Ale",u:"barrel",w:4,base:20},wool:{n:"Wool",u:"pack",w:3,base:46},cloth:{n:"Cloth",u:"bolt",w:2,base:84},fish:{n:"Fish",u:"basket",w:2,base:14},timber:{n:"Timber",u:"load",w:5,base:15},charcoal:{n:"Charcoal",u:"bag",w:2,base:12},iron:{n:"Iron",u:"bar",w:3,base:38},tools:{n:"Tools",u:"crate",w:2,base:62},salt:{n:"Salt",u:"sack",w:2,base:24}},$t={town:{n:"Stannerby",x:608,z:-190,uses:{flour:8,ale:4,fish:5,salt:1.5,cloth:.6,timber:3,tools:.5},turns:[[{wool:1},{cloth:1},3.2],[{iron:1,charcoal:2},{tools:1.2},2]]},thorn:{n:"Thornhay",x:-648,z:146,makes:{wheat:17},uses:{ale:1.4,fish:1,salt:.5,tools:.4,cloth:.3,timber:.8}},mill:{n:"Watermill",x:-118,z:114,turns:[[{wheat:1},{flour:1},15]]},cross:{n:"Penny Cross",x:104,z:326,uses:{ale:1.4,flour:1.5,fish:1,tools:.3,charcoal:.6},turns:[[{barley:1},{ale:1},11]]},ash:{n:"Ashwold",x:-1330,z:-896,makes:{timber:7,charcoal:7},uses:{flour:1.6,ale:1,tools:.5,salt:.3,cloth:.2}},fold:{n:"Upper Fold",x:262,z:1416,makes:{wool:3.6},uses:{flour:1.6,ale:.8,salt:.5,tools:.3,timber:.6}},barrow:{n:"Low Barrow",x:1498,z:888,makes:{barley:13},uses:{ale:1.2,fish:.8,tools:.4,salt:.4,cloth:.2,timber:.6}},mere:{n:"Mereside",x:1428,z:-644,makes:{fish:8},uses:{flour:1.6,ale:1,salt:1.2,timber:.8,tools:.3,cloth:.2}}};for(const n of Object.values($t)){n.makes??={},n.uses??={},n.turns??=[];const t={},e=(i,r)=>{t[i]=Math.max(t[i]||0,r)};for(const i of[n.makes,n.uses])for(const r in i)e(r,i[r]);for(const[i,r,a]of n.turns){for(const s in i)e(s,i[s]*a);for(const s in r)e(s,r[s]*a)}n.ideal={};for(const i in It)t[i]&&(n.ideal[i]=Math.max(3,t[i]*3))}const So={"Bennet Dale":["thorn","mill","wheat",14],"Ivo Lark":["mill","town","flour",11],"Emma Fuller":["cross","barrow","ale",7],"Hugh Pike":["mere","town","fish",7],"Colin Reed":["ash","town","charcoal",9],"Joan Garth":["barrow","cross","barley",10],"Alan Stile":["fold","town","wool",4],"Drew Coppin":["away","town","salt",5]},gr={strips:{n:"Two strips of land",at:"thorn",cost:240,known:8,out:{wheat:2.4}},flock:{n:"A flock of sheep",at:"fold",cost:420,known:12,out:{wool:.9}},boat:{n:"A fishing boat",at:"mere",cost:280,known:8,out:{fish:2.4}},kiln:{n:"A charcoal kiln",at:"ash",cost:230,known:8,out:{charcoal:2.4}},brew:{n:"A brewhouse",at:"cross",cost:480,known:14,in:{barley:2},out:{ale:2}},loom:{n:"A weaving shop",at:"town",cost:680,known:20,in:{wool:1},out:{cloth:1}},smithy:{n:"A smithy",at:"town",cost:960,known:30,in:{iron:1,charcoal:2},out:{tools:1.4}}},ea=[["Hired hand","Be worth 350",n=>wo(n)>=350],["Trader","Own a property",n=>Object.keys(n.hold).length>=1],["Freeholder","Be worth 1500",n=>wo(n)>=1500],["Merchant","Own 3 properties",n=>Object.keys(n.hold).length>=3],["Burgess","",()=>!1]],Kf={load:"Carries more",deal:"Better prices",fight:"Good in a fight",cook:"Food costs less",heal:"Heals the hurt",none:"None yet"},jv=[[/Carter|Drover|Porter/,"load"],[/Clerk|Spicer|Chandler|Weaver|Miller/,"deal"],[/Guard|Quarry|Woodcutter|soldier|Mason/,"fight"],[/Baker|Cook/,"cook"],[/healer/,"heal"]],Yv=n=>(jv.find(t=>t[0].test(n))||[0,"none"])[1],Vo={party:8,horses:4},Vi={horse:110,cart:95},br=(n,t,e)=>Math.max(t,Math.min(e,n));function Iu(n=7){const t={v:Yf,seed:n,n:0,day:1,hour:6.6,money:38,goods:{wool:4},horses:1,cart:!1,at:"thorn",trip:null,x:$t.thorn.x,z:$t.thorn.z,unpaid:0,rank:0,stock:{},back:{},load:{},known:{thorn:10},seen:{},jobs:[],mine:[],hold:{},store:{},log:[],event:null,calm:3,first:0,news:[],stats:{sold:0,jobs:0,days:0},party:[{id:"you",name:"You",trade:"Hired hand",skill:"none",wage:0,hurt:0},{id:"tib",name:"Tib Rudd",trade:"Cook and healer",skill:"heal",wage:1,hurt:0},{id:"saer",name:"Old Saer",trade:"Former soldier",skill:"fight",wage:1,hurt:0},{id:"perkin",name:"Perkin",trade:"Runaway, aged 13",skill:"none",wage:0,hurt:0}]};for(const e in $t){const i=$t[e],r=t.stock[e]={};for(const a in i.ideal)r[a]=i.ideal[a]*(i.makes[a]||i.turns.some(s=>s[1][a])?2:.8)}return bs(t),ad(t),En(t,"You have 4 packs of wool to sell. Stannerby pays best."),t}function an(n){const t=oi(n.seed*7919+n.n++*104729>>>0);return t(),t()}const es=(n,t)=>t[Math.floor(an(n)*t.length)];function En(n,t){n.log.unshift([n.day,t]),n.log.length=Math.min(n.log.length,40),n.news.push(t)}const Si=(n,t,e)=>{const i=$t[n].ideal[t];return i?It[t].base*br(Math.pow(1.15*i/(Math.max(0,e)+.15*i),.55),.45,2.2):0},gs=(n,t)=>n.party.filter(e=>e.skill===t&&!e.hurt).length,Jf=(n,t)=>Math.min(.05,gs(n,"deal")*.025)+Math.min(.04,(n.known[t]||0)/1500),Zf=(n,t,e)=>Math.max(1,Math.ceil(Si(t,e,n.stock[t][e]-.5)*(1.07-Jf(n,t)))),Qf=(n,t,e)=>Math.floor(Si(t,e,n.stock[t][e]+.5)*(.93+Jf(n,t))),yi=n=>n.party.reduce((e,i)=>e+(i.hurt?0:2+(i.skill==="load"?5:0)),0)+n.horses*12+(n.cart&&n.horses?26:0),$v=n=>n.mine.filter(t=>t.kind==="haul").reduce((t,e)=>t+e.n*It[e.good].w,0),jn=n=>Object.entries(n.goods).reduce((t,[e,i])=>t+i*It[e].w,0)+$v(n);function wo(n){let t=n.money+n.horses*60+(n.cart?50:0);for(const e in n.goods)t+=n.goods[e]*It[e].base;for(const e in n.store)for(const i in n.store[e])t+=n.store[e][i]*It[i].base*.7;for(const e in n.hold)t+=gr[e].cost*(1+(n.hold[e].level-1)*.8)*.8;return Math.round(t)}function bs(n){const t=n.at;if(!t)return;const e=n.seen[t]={day:n.day,p:{}};for(const i in $t[t].ideal)e.p[i]=Math.round(Si(t,i,n.stock[t][i]))}const Sn=(n,t,e)=>{n.known[t]=br((n.known[t]||0)+e,0,100)},td={buy(n,t,e=1){const i=n.at;if(!i||!(t in $t[i].ideal))return"Not sold here";for(let r=0;r<e;r++){const a=Zf(n,i,t);if(n.stock[i][t]<1)return r?"":"None left";if(n.money<a)return r?"":"Not enough money";if(jn(n)+It[t].w>yi(n))return r?"":"No room";n.money-=a,n.stock[i][t]--,n.goods[t]=(n.goods[t]||0)+1,Sn(n,i,a/160)}return bs(n),""},sell(n,t,e=1){const i=n.at;if(!i||!(t in $t[i].ideal))return"Not wanted here";for(let r=0;r<e;r++){if(!(n.goods[t]>=1))return r?"":"You have none";const a=Qf(n,i,t);n.money+=a,n.stats.sold+=a,n.stock[i][t]++,--n.goods[t]||delete n.goods[t],Sn(n,i,a/80)}return n.first===0&&(n.first=1),bs(n),na(n),""},go(n,t,e,i){if(n.event)return"First decide what to do";const r=$t[t]||{x:e,z:i};if(n.at===t)return"You are there";const a=Lf({x:n.x,z:n.z},r);if(!a?.length)return"No way there";const s=[0];for(let o=1;o<a.length;o++)s.push(s[o-1]+Math.hypot(a[o][0]-a[o-1][0],a[o][1]-a[o-1][1]));if(jn(n)>yi(n))return"Too much to carry";if(!$t[t]){const[o,l]=a.slice(-2);for(let c=0;c<=20;c++){const h=o[0]+(l[0]-o[0])*c/20,u=o[1]+(l[1]-o[1])*c/20;if(Rr(h,u)<26&&Math.abs(h-Dn.x)>8)return"No way there"}}return n.trip={to:t,path:a,cum:s,s:0,len:s[s.length-1]},n.at=null,""},stop(n){return n.trip?(n.trip=null,""):"You are not on the road"},hire(n,t){const e=nd(n,t);return e.no?e.no:(n.money-=e.fee,n.party.push({id:t.id,name:t.name,trade:t.trade,skill:e.skill,wage:e.wage,hurt:0}),En(n,`${t.name} joined you.`),"")},part(n,t){const e=n.party.findIndex(r=>r.id===t);if(e<1)return"You cannot";const[i]=n.party.splice(e,1);return En(n,`${i.name} went home.`),""},horse(n){return n.at!=="town"&&n.at!=="cross"?"Not sold here":n.horses>=Vo.horses?"You have enough":n.money<Vi.horse?"Not enough money":(n.money-=Vi.horse,n.horses++,"")},cart(n){return n.at!=="town"&&n.at!=="cross"?"Not sold here":n.cart?"You have one":n.horses?n.money<Vi.cart?"Not enough money":(n.money-=Vi.cart,n.cart=!0,""):"You need a horse"},labour(n){if(n.at===null||!ns[n.at])return"No work here";if(n.hour>14)return"Too late today";const t=br((18-n.hour)/11,.4,1),e=n.party.filter(r=>!r.hurt).length,i=Math.round(e*4*t);return n.busy={till:18,pay:i,act:ns[n.at]},""},take(n,t){const e=n.jobs.find(i=>i.id===t);return!e||e.at!==n.at?"Not offered here":n.mine.length>=4?"You have 4 jobs already":e.kind==="haul"&&jn(n)+e.n*It[e.good].w>yi(n)?"No room":(n.jobs.splice(n.jobs.indexOf(e),1),n.mine.push(e),"")},give(n,t){const e=n.mine.find(i=>i.id===t);if(!e||e.to!==n.at)return"Not here";if(e.kind==="want"){if(!(n.goods[e.good]>=e.n))return`You need ${e.n}`;(n.goods[e.good]-=e.n)||delete n.goods[e.good]}return n.stock[e.to][e.good]=(n.stock[e.to][e.good]||0)+e.n,n.money+=e.pay,n.stats.jobs++,n.mine.splice(n.mine.indexOf(e),1),Sn(n,e.to,7),e.at!==e.to&&Sn(n,e.at,5),En(n,`Paid ${e.pay} for the ${It[e.good].n.toLowerCase()}.`),na(n),""},own(n,t){const e=gr[t],i=n.hold[t],r=ed(n,t);return n.at!==e.at?"Not here":i?.level>=3?"As large as it can be":(n.known[e.at]||0)<e.known?"They do not know you well enough":n.money<r?"Not enough money":(n.money-=r,i?i.level++:(n.hold[t]={level:1,sell:!0,made:0},En(n,`You own ${e.n.toLowerCase()} at ${$t[e.at].n}.`)),na(n),"")},keep(n,t){return n.hold[t]?(n.hold[t].sell=!n.hold[t].sell,""):"Not yours"},fetch(n,t){const e=n.store[n.at];if(!(e?.[t]>=1))return"None in store";if(jn(n)+It[t].w>yi(n))return"No room";for(;e[t]>=1&&jn(n)+It[t].w<=yi(n);)e[t]--,n.goods[t]=(n.goods[t]||0)+1;return""},leave(n,t){if(!Object.values(gr).some((i,r)=>i.at===n.at&&n.hold[Object.keys(gr)[r]]))return"You have no store here";if(!n.goods[t])return"You have none";const e=n.store[n.at]??={};return e[t]=(e[t]||0)+n.goods[t],delete n.goods[t],""},choose(n,t){const e=od(n),i=e?.opts[t];if(!i)return"No such choice";if(i.can&&!i.can(n,n.event))return"You cannot";const r=i.do(n,n.event);return n.event=null,n.calm=5,En(n,r),na(n),""}},ns={thorn:"Bringing in the harvest",barrow:"Bringing in the barley",fold:"Shearing",ash:"Felling trees",mere:"Hauling nets"},ed=(n,t)=>Math.round(gr[t].cost*(1+(n.hold[t]?.level||0)*.6));function nd(n,t){const e=Yv(t.trade||""),i=e==="none"?1:2,r=e==="none"?6:14;let a="";return t.kid?a="Too young":/Monk|Bride|Groom|Tax|Friar|Shepherd|Guard/.test(t.trade||"")||t.group?a="Has other duties":n.party.some(s=>s.id===t.id)?a="With you already":n.party.length>=Vo.party?a="Your company is full":!t.where||n.at!==t.where?a="Too far away to ask":(n.known[t.where]||0)<4?a="Does not know you yet":n.money<r&&(a="Not enough money"),{skill:e,wage:i,fee:r,no:a}}const Wo=n=>Xv*(n.cart?.92:1)*(jn(n)>yi(n)*.9?.93:1);function Kv(n,t){let e=t;for(;e>1e-9;){if(n.event)return"event";const i=Math.min(e,.1,ts-n.hour+1e-6);if(e-=i,n.hour+=i,Qv(n,i),ex(n),n.busy&&n.hour>=n.busy.till&&(n.money+=n.busy.pay,Sn(n,n.at,2),En(n,`Paid ${n.busy.pay} for the day's work.`),n.busy=null,na(n),n.hour<ts))return"paid";if(n.trip){const r=n.trip;if(r.s+=Wo(n)*i,n.calm-=i,Jv(n),r.s>=r.len)return n.trip=null,n.at=$t[r.to]?r.to:null,n.at?(Zv(n),"arrived"):"stopped";if(n.calm<0&&an(n)<.13*i&&rx(n))return"event"}if(n.hour>=ts)return nx(n),"night"}return""}function Jv(n){const{path:t,cum:e,s:i}=n.trip;let r=1;for(;r<e.length-1&&e[r]<i;)r++;const a=t[r-1],s=t[r]||a,o=br((i-e[r-1])/(e[r]-e[r-1]||1),0,1);n.x=a[0]+(s[0]-a[0])*o,n.z=a[1]+(s[1]-a[1])*o}function Zv(n){bs(n),n.known[n.at]??=0,Sn(n,n.at,.5),En(n,`You reached ${$t[n.at].n}.`)}function Qv(n,t){const e=t/qv;for(const i in $t){const r=$t[i],a=n.stock[i];for(const s in r.makes)a[s]+=r.makes[s]*e*br((3.4-a[s]/r.ideal[s])/1.4,0,1);for(const s in r.uses)a[s]=Math.max(0,a[s]-r.uses[s]*e*br(a[s]/(.3*r.ideal[s]),0,1));for(const[s,o,l]of r.turns){let c=l*e;for(const h in s)c=Math.min(c,a[h]/s[h]*.5);for(const h in o)c*=br((3.4-a[h]/r.ideal[h])/1.4,0,1);for(const h in s)a[h]-=s[h]*c;for(const h in o)a[h]+=o[h]*c}}for(const i in n.hold)tx(n,i,e)}function tx(n,t,e){const i=gr[t],r=n.hold[t],a=n.stock[i.at];let s=r.level*e;if(i.in){let o=0;for(const l in i.in){const c=n.store[i.at]?.[l]||0;s=Math.min(s,(c+a[l]*.8)/i.in[l])}for(const l in i.in){let c=i.in[l]*s;const h=n.store[i.at],u=Math.min(h?.[l]||0,c);u&&(h[l]-=u),c-=u,a[l]-=c,o+=c*Si(i.at,l,a[l])}r.due=(r.due||0)+o}for(const o in i.out){const l=i.out[o]*s;if(r.sell)r.due=(r.due||0)-l*Si(i.at,o,a[o])*.93,a[o]+=l;else{const c=n.store[i.at]??={};c[o]=(c[o]||0)+l}}}const id={};function ex(n){for(const t in So){const[e,i,r,a]=So[t],s=id[t];if(!s)continue;const o=t,l=n.load[o];if(!l&&n.hour>=s[0]&&n.hour<s[0]+1&&n.left?.[t]!==n.day){(n.left??={})[t]=n.day;let c=r,h=a;e==="away"?(c=n.day%2?"salt":"iron",h=c==="salt"?7:5):(h=Math.floor(Math.min(a,n.stock[e][r]-$t[e].ideal[r]*.5)),Si(i,r,n.stock[i][r]||0)<Si(e,r,n.stock[e][r])&&(h=Math.floor(h/3)),h>0&&(n.stock[e][r]-=h)),n.load[o]={q:c,n:Math.max(0,h),day:n.day}}else if(l&&(n.hour>=s[1]||l.day<n.day))if(l.n&&(n.stock[i][l.q]=(n.stock[i][l.q]||0)+l.n),delete n.load[o],e==="away"){const c=Math.max(0,Math.floor(n.stock[i].cloth-$t[i].ideal.cloth*.8));n.stock[i].cloth-=Math.min(c,5);const h=Math.max(0,Math.floor(n.stock[i].tools-$t[i].ideal.tools*1.6));n.stock[i].tools-=Math.min(h,2)}else{const c=n.back[o]={};let h=a*It[r].w*.6;for(let u=0;u<24&&h>0;u++){let d=0,f=null;for(const m in $t[e].ideal){const _=n.stock[i][m];if(!(_>($t[i].ideal[m]||0)*.3+1))continue;const g=(Si(e,m,(n.stock[e][m]||0)+(c[m]||0))-Si(i,m,_)*1.08)/It[m].w;g>d&&(d=g,f=m)}if(!f)break;n.stock[i][f]--,c[f]=(c[f]||0)+1,h-=It[f].w}}}}function nx(n){n.day++,n.hour=$f,n.stats.days++,n.busy=null;for(const r in n.back){const a=So[r][0];for(const s in n.back[r])n.stock[a][s]=(n.stock[a][s]||0)+n.back[r][s]}n.back={};for(const r in $t)for(const a in $t[r].ideal)n.stock[r][a]+=($t[r].ideal[a]-n.stock[r][a])*.035;ix(n);let t=0;for(const r in n.hold){const a=n.hold[r];a.made=-Math.round(a.due||0),t+=a.made,a.due=0}n.money+=t;const e=rd(n),i=e.food+e.wages;if(n.money>=i)n.money-=i,n.unpaid=0;else if(n.money=0,n.unpaid++,En(n,"You could not pay for food and wages."),n.unpaid>2&&n.party.length>2){const r=n.party[n.party.length-1];n.party.pop(),En(n,`${r.name} left you.`),n.unpaid=1}n.spent=i,n.earned=t;for(const r of n.party)r.hurt&&(r.hurt=Math.max(0,r.hurt-(gs(n,"heal")?2:1)));for(const r of[...n.mine])if(r.due<n.day)if(n.mine.splice(n.mine.indexOf(r),1),Sn(n,r.to,-8),r.kind==="haul"){const a=Math.min(n.money,Math.round(r.n*It[r.good].base*.8));n.money-=a,En(n,`The ${It[r.good].n.toLowerCase()} came too late. You paid ${a}.`)}else En(n,`${$t[r.to].n} no longer needs the ${It[r.good].n.toLowerCase()}.`);n.jobs=n.jobs.filter(r=>r.due>n.day+1),ad(n),n.at&&bs(n),na(n)}function ix(n){const t=(e,i)=>n.stock[e][i]/$t[e].ideal[i];for(const e in It){const i=Object.keys($t).filter(r=>$t[r].ideal[e]);for(const r of i){if(t(r,e)>.65)continue;const a=i.reduce((o,l)=>t(o,e)>t(l,e)?o:l);if(t(a,e)<.9)continue;const s=Math.min($t[r].ideal[e]*.22,n.stock[a][e]*.15);n.stock[a][e]-=s,n.stock[r][e]+=s}}}const rd=n=>({food:Math.ceil(n.party.length*(gs(n,"cook")?.5:1)+n.horses),wages:n.party.reduce((t,e)=>t+e.wage,0)});function na(n){for(;n.rank<ea.length-1&&ea[n.rank][2](n);)n.rank++,n.party[0].trade=ea[n.rank][0],En(n,`You are now a ${ea[n.rank][0].toLowerCase()}.`)}function ad(n){for(const t in $t){if(n.jobs.filter(r=>r.at===t).length>=2)continue;const e=$t[t],i=Object.keys(e.uses).filter(r=>n.stock[t][r]<e.ideal[r]*.7&&!n.jobs.some(a=>a.to===t&&a.good===r));if(i.length&&an(n)<.5){const r=es(n,i),a=Math.max(1,Math.round((8+an(n)*10)/It[r].w));n.jobs.push({id:n.n,kind:"want",at:t,to:t,good:r,n:a,pay:Math.round(a*It[r].base*(1.35+an(n)*.3)),due:n.day+4});continue}if(an(n)<.4){const r=Object.keys(e.ideal).filter(l=>e.makes[l]||e.turns.some(c=>c[1][l])),a=r.length&&es(n,r),s=es(n,Object.keys($t).filter(l=>l!==t&&l!=="mill")),o=a&&Math.max(1,Math.round((6+an(n)*8)/It[a].w));if(a&&n.stock[t][a]>o+2){const l=Math.hypot($t[s].x-e.x,$t[s].z-e.z);n.stock[t][a]-=o,n.jobs.push({id:n.n,kind:"haul",at:t,to:s,good:a,n:o,pay:Math.round(6+l/110+o*It[a].base*.1),due:n.day+3+Math.round(l/1500)})}}}}const Nu=n=>n.party.reduce((t,e)=>t+(e.hurt||e.id==="perkin"?0:e.skill==="fight"?2.4:1),0),ku=(n,t)=>{let e=0;for(const i in{...n.goods}){const r=Math.ceil(n.goods[i]*t);n.goods[i]-=r,e+=r,n.goods[i]||delete n.goods[i]}return e},Nl=(n,t)=>{const e=es(n,n.party.filter(i=>i.id!=="perkin"));return e.hurt=Math.max(e.hurt,t),e.name},za=(n,t)=>{const e=Math.min(n.money,t);return n.money-=e,e},kl=n=>n==="You"?"You were":`${n} was`,sd={robbers:{t:"Robbers",s:(n,t)=>`${t.n} armed men step out of the trees.`,f:(n,t)=>[["They have",t.n],["You have",n.party.filter(e=>!e.hurt&&e.id!=="perkin").length],["They want",`${t.ask} pence`]],when:n=>n.goods&&jn(n)>6&&n.day>2,make:n=>({n:2+Math.floor(an(n)*(n.day>20?5:3)),ask:Math.round(10+wo(n)*.05)}),w:1.1,opts:[{n:"Stand and fight",do(n,t){const e=Nu(n)/(Nu(n)+t.n*1.05);if(an(n)<e){const a=6+Math.floor(an(n)*14);n.money+=a;const s=an(n)<.4?` ${kl(Nl(n,4))} hurt.`:"";return`You drove them off and found ${a} pence.${s}`}const i=Nl(n,7);return`They beat you and took ${ku(n,.5)||"none"} of your goods. ${kl(i)} hurt.`}},{n:"Pay them",can:(n,t)=>n.money>=t.ask,do(n,t){return`You paid ${za(n,t.ask)} pence and they let you by.`}},{n:"Run",do(n){return an(n)<(n.cart?.35:.65)?"You got away.":`You got away, but ${ku(n,.3)||"nothing"} of your goods fell behind.`}}]},wheel:{t:"A broken wheel",s:()=>"A carter is stuck across the road with a broken wheel.",f:()=>[],when:()=>!0,w:1,opts:[{n:"Help mend it",do(n){Bi(n,1.5);const t=n.trip.to in $t?n.trip.to:"town";return Sn(n,t,5),`It took a while. The carter will speak well of you in ${$t[t].n}.`}},{n:"Ask 6 pence to help",do(n){return Bi(n,1.5),n.money+=6,"You were paid 6 pence."}},{n:"Go round",do(){return"You left them to it."}}]},pilgrim:{t:"A sick pilgrim",s:()=>"An old pilgrim sits by the road and cannot go on.",f:()=>[],when:()=>!0,w:1,opts:[{n:"Treat them",can:n=>gs(n,"heal")>0,do(n){return Bi(n,.5),n.money+=9,Sn(n,"town",3),"They were better within the hour and gave you 9 pence."}},{n:"Carry them along",do(n){return Bi(n,.8),Sn(n,"town",4),Sn(n,"thorn",4),"You brought them along. People heard of it."}},{n:"Walk on",do(){return"You walked on."}}]},toll:{t:"A toll",s:()=>"The lord's men have put a bar across the road.",f:(n,t)=>[["Toll",`${t.ask} pence`]],when:n=>n.day>1,make:n=>({ask:2+Math.ceil(jn(n)/8)}),w:.9,opts:[{n:"Pay",can:(n,t)=>n.money>=t.ask,do(n,t){return`You paid ${za(n,t.ask)} pence.`}},{n:"Argue",do(n,t){return an(n)<.4+gs(n,"deal")*.2?"They let you through for nothing.":(Bi(n,1),`It took an hour, and you paid ${za(n,t.ask+2)} pence.`)}},{n:"Take the field path",do(n){return Bi(n,1.2),"You went round by the fields."}}]},pedlar:{t:"A pedlar",s:(n,t)=>`A pedlar has ${t.n} ${It[t.q].n.toLowerCase()} to sell cheaply.`,f:(n,t)=>[["Price for all",t.ask],["Usual price",t.n*It[t.q].base]],when:n=>yi(n)-jn(n)>=6&&n.money>40,make:n=>{const t=es(n,["cloth","salt","tools","fish","iron"]),e=Math.max(1,Math.min(3,Math.floor((yi(n)-jn(n))/It[t].w),Math.floor(n.money/It[t].base)));return{q:t,n:e,ask:Math.round(e*It[t].base*.7)}},w:1,opts:[{n:"Buy",can:(n,t)=>n.money>=t.ask,do(n,t){return za(n,t.ask),n.goods[t.q]=(n.goods[t.q]||0)+t.n,`You bought ${t.n} ${It[t.q].n.toLowerCase()} for ${t.ask}.`}},{n:"No",do(){return"You wished them well."}}]},rain:{t:"Heavy rain",s:()=>"The road is turning to mud.",f:()=>[],when:()=>!0,w:.7,opts:[{n:"Wait under the trees",do(n){return Bi(n,1.6),"You waited it out."}},{n:"Push on",do(n){return an(n)<.3?`${kl(Nl(n,3))} hurt on the wet road.`:"You were soaked, but lost no time."}}]},stray:{t:"A stray horse",s:()=>"A horse stands loose on the road with a brand on it.",f:()=>[],when:n=>n.day>4&&n.horses<Vo.horses,w:.35,opts:[{n:"Take it back",do(n){return Bi(n,1.5),n.money+=15,Sn(n,"thorn",5),"The owner gave you 15 pence."}},{n:"Keep it",do(n){if(an(n)<.5)return n.horses++,"You kept the horse.";for(const t in n.known)Sn(n,t,-4);return`The owner found you. You paid ${za(n,20)} pence, and people talk.`}},{n:"Leave it",do(){return"You left it there."}}]}},Bi=(n,t)=>{n.hour=Math.min(ts-.05,n.hour+t)},od=n=>n.event&&sd[n.event.id];function rx(n){const t=Object.entries(sd).filter(([i,r])=>i!==n.lastEvent&&r.when(n));let e=an(n)*t.reduce((i,[,r])=>i+r.w,0);for(const[i,r]of t)if((e-=r.w)<=0)return n.event={id:i,...r.make?.(n)||{}},n.lastEvent=i,!0;return!1}const ax=n=>JSON.stringify({...n,news:[]});function sx(n){try{const t=JSON.parse(n);return t?.v===Yf?t:null}catch{return null}}function ox(n){if(n.first===0)return n.at==="town"?"Sell the wool at the market":n.trip?"":"Tap Map, then Stannerby, and go there";if(n.first===1&&!n.mine.length&&!n.stats.jobs&&!Object.keys(n.hold).length&&n.day<12)return n.at?"Buy what is cheap here, or look for work":"";const t=ea[n.rank];return t[1]?`Next: ${t[1].toLowerCase()}`:""}const on=n=>document.querySelector(n),Ol="valley-save",uc=n=>n[0].toUpperCase()+n.slice(1),kn=$t;let V=null,li=!1,Sr=!1,Fe=null,hr="market",Ya=1,uo="",Zc=null,fc=0,_r=!1,Ou="";for(const n of $i)So[n.title]&&(id[n.title]=[n.t0,Math.min(20.5,n.t0+n.len/Ti/n.pace)]);const Qc={town:"Stannerby",thorn:"Thornhay",mill:"Watermill",cross:"Penny Cross",ash:"Ashwold",fold:"Upper Fold",barrow:"Low Barrow",mere:"Mereside"},lx=Object.fromEntries(Object.entries(Qc).map(([n,t])=>[t,n])),dc={get:()=>{try{return localStorage.getItem(Ol)}catch{return null}},set:n=>{try{n?localStorage.setItem(Ol,n):localStorage.removeItem(Ol)}catch{}}},ca=()=>{li&&dc.set(ax(V))},ia=(n,t)=>`${t} ${It[n].u}${t===1?"":It[n].u.endsWith("x")||It[n].u.endsWith("ch")?"es":"s"} of ${It[n].n.toLowerCase()}`,ld=n=>n<1?`${Math.max(5,Math.round(n*12)*5)} min`:`${Math.round(n*2)/2} h`,cx=n=>`${Math.floor(n)}:${String(Math.floor(n*6%6)*10).padStart(2,"0")}`;function cd(n){Fe=n,V=sx(dc.get())||Iu(Math.floor(Math.random()*1e6));const t=!!dc.get()&&V.day+V.stats.sold>1;pc(),on("#start").innerHTML=`<button class="cta" data-start="go">${t?`Carry on, day ${V.day}`:"Start"}</button>${t?'<button data-start="new">New game</button>':""}`,on("#start").onclick=i=>{const r=i.target.closest("button");if(r){if(r.dataset.start==="new"){if(!_r){_r=!0,r.textContent="Tap again to erase the old game";return}V=Iu(Math.floor(Math.random()*1e6)),pc()}_r=!1,li=!0,on("#wait").classList.add("off"),setTimeout(()=>{on("#wait").style.display="none"},900),Fe.begin(),V.event&&md(),ca()}},addEventListener("visibilitychange",()=>{document.hidden&&ca()}),addEventListener("pagehide",ca);const e=i=>{const r=i.target.closest("[data-do]");if(!r||r.getAttribute("aria-disabled"))return;const[a,...s]=r.dataset.do.split(" ");hx[a](...s)};on("#who").addEventListener("click",e),on("#card").addEventListener("click",e)}function Ye(n,...t){const e=td[n](V,...t);return e&&hd(e),pc(),ud(),ca(),Fe.redraw(),!e}function hd(n){fc=5,on("#note").textContent=n,on("#note").classList.add("up")}function ud(){V.news.length&&(hd(V.news.slice(-2).join(" ")),V.news.length=0)}const hx={tab(n){hr=n,uo="",is={},Fe.redraw()},many(){Ya=Ya===1?5:1,Fe.redraw()},row(n){uo=uo===n?"":n,Fe.redraw()},buy(n){Ye("buy",n,Ya)},sell(n){Ye("sell",n,Ya)},take(n){Ye("take",+n)},give(n){Ye("give",+n)},own(n){Ye("own",n)},keep(n){Ye("keep",n)},fetch(n){Ye("fetch",n)},leave(n){Ye("leave",n)},horse(){Ye("horse")},cart(){Ye("cart")},labour(){Ye("labour")&&(Fe.select(null),Fe.speed(1))},rest(){Sr=!0,Fe.select(null)},stop(){Ye("stop")},part(n){if(_r!==n){_r=n,Fe.redraw();return}_r=!1,Ye("part",n)},go(n,t,e){V.busy=null,Sr=!1,Ye("go",n,+t,+e)&&(Fe.select(null),Fe.follow(),Fe.speed(30))},hire(n){const t=Ai[n];Ye("hire",{id:"p"+n,name:t.name,trade:t.trade,kid:t.age<14,group:t.group,where:xd(t)})},choose(n){Ye("choose",+n)&&(zu(),Fe.speed(V.trip?30:1))},morning(){zu(),V.trip||Fe.speed(1)},see(n){Fe.show(Qc[n])}},th=()=>!li||!!Zc;function fd(n,t){if(fc>0&&(fc-=n)<=0&&on("#note").classList.remove("up"),th())return;const e=V.busy||Sr?t?130:0:t;if(!e)return;const i=Kv(V,n*e/zo);i&&(i==="night"?(Sr=!1,ux()):i==="event"?md():(Fe.speed(1),i==="arrived"&&(is={},hr=V.mine.some(r=>r.to===V.at)?"work":"market",Fe.show(Qc[V.at]))),ca()),ud()}const dd=n=>th()?0:V.busy||Sr?n?130:0:n;function zu(){Zc=null,on("#card").style.display="none",on("#dark").classList.remove("dusk")}function pd(n){Zc=n,on("#card").innerHTML=n,on("#card").style.display="block",Fe.select(null)}const ma=n=>`<dl>${n.map(([t,e])=>`<dt>${t}</dt><dd>${e}</dd>`).join("")}</dl>`;function md(){const n=od(V);pd(`<h2>${n.t}</h2><p>${n.s(V,V.event)}</p>${ma(n.f(V,V.event))}<div class="opts">${n.opts.map((t,e)=>`<button data-do="choose ${e}" ${t.can&&!t.can(V,V.event)?'aria-disabled="true"':""}>${t.n}</button>`).join("")}</div>`)}function ux(){on("#dark").classList.add("dusk");const n=[["Food and wages",-V.spent]];Object.keys(V.hold).length&&n.unshift(["Your properties",`${V.earned>0?"+":""}${V.earned}`]),n.push(["Money",V.money]),pd(`<h2>Day ${V.day}</h2><p>${V.at?`You slept at ${kn[V.at].n}.`:"You camped by the road."}</p>${ma(n)}${V.unpaid?`<p class="bad">You owe your company ${V.unpaid} day${V.unpaid>1?"s":""}.</p>`:""}<div class="opts"><button class="cta" data-do="morning">${V.trip?"Walk on":"Get up"}</button></div>`)}let Bu="";function gd(){const n=`<button id="purse" aria-label="Your company"><b>${V.money}</b> pence<i></i>Day <b>${V.day}</b>, ${cx(V.hour)}<i></i>Load <b>${jn(V)}/${yi(V)}</b></button>`,t=li?V.busy?V.busy.act:Sr?"Resting":V.trip?`To ${kn[V.trip.to]?.n||"open ground"}, ${ld((V.trip.len-V.trip.s)/Wo(V))}`:ox(V):"",e=n+t;e!==Bu&&(Bu=e,on("#top").innerHTML=n,on("#hint").textContent=t)}const Re=(n,t,e,i="")=>`<button data-do="${n}" class="${i}" ${e?'aria-disabled="true"':""}>${t}</button>`,zl=(n,t)=>n<t*.85?"low":n>t*1.15?"high":"";function fx(n){const t=td.go,e={...V,trip:null,goods:V.goods,event:null};return t(e,n.k||"",n.x,n.z)?0:e.trip.len/Wo(V)}let is={},Gu="",Hu=0;const dx=n=>{const t=`${n.k||n.x}|${V.x|0}|${V.z|0}|${Wo(V)}`;return t!==Gu&&(Gu=t,Hu=fx(n)),Hu},Eo=n=>{if(!li)return"";const t=dx(n);return t?Re(`go ${n.k||"-"} ${n.x} ${n.z}`,`Go here, ${ld(t)}`,0,"cta wide"):""},bd=n=>lx[n];function _d(n){const t=kn[n],e=V.at===n,i=Math.round(V.known[n]||0);if(!e){const h=V.seen[n],u=h?Object.entries(h.p).map(([_,g])=>`<div class="g"><b>${It[_].n}</b><span class="${zl(g,It[_].base)}">${g}</span></div>`).join(""):"",d=[...new Set([...Object.keys(t.makes),...t.turns.flatMap(_=>Object.keys(_[1]))])].map(_=>It[_].n.toLowerCase()).join(", "),f=Object.keys(t.ideal).filter(_=>!d.includes(It[_].n.toLowerCase())).map(_=>It[_].n.toLowerCase()).join(", "),m=V.mine.filter(_=>_.to===n);return`${ma([["Sells",uc(d)],["Buys",uc(f)],...m.length?[["Your jobs here",m.map(_=>ia(_.good,_.n)).join(", ")]]:[]])}${h?`<p class="sub">Prices on day ${h.day}</p><div class="grid">${u}</div>`:""}${Eo({k:n,x:t.x,z:t.z})}`}const r=V.jobs.filter(h=>h.at===n),a=V.mine.filter(h=>h.to===n),s=Object.entries(gr).filter(([,h])=>h.at===n),o=n==="town"||n==="cross",l=[["market","Market"],["work",`Work${r.length+a.length?` ${r.length+a.length}`:""}`],...s.length||o?[["own","Property"]]:[]];l.some(h=>h[0]===hr)||(hr="market");let c=`<div class="seg">${l.map(([h,u])=>Re(`tab ${h}`,u,0,h===hr?"on":"")).join("")}</div><div class="roll">`;if(hr==="market"){const h=is.k===n+V.day?is.l:Object.keys(t.ideal).sort((u,d)=>(V.goods[d]||0)-(V.goods[u]||0)||V.stock[n][d]/t.ideal[d]-V.stock[n][u]/t.ideal[u]);is={k:n+V.day,l:h},c+=`<div class="m head"><span>Good</span><span>Here</span><span>You</span>${Re("many",`By ${Ya}`)}</div>`+h.map(u=>{const d=Zf(V,n,u),f=Qf(V,n,u),m=V.goods[u]||0,_=Math.floor(V.stock[n][u]);let g="";if(uo===u){const p=Object.keys(kn).filter(b=>b!==n&&V.seen[b]?.p[u]).map(b=>`${kn[b].n} ${V.seen[b].p[u]} (day ${V.seen[b].day})`);g=`<div class="more">Weight ${It[u].w}. Usual price ${It[u].base}.${p.length?` ${p.join(", ")}.`:" You have not seen its price elsewhere."}</div>`}return`<div class="m"><button class="name" data-do="row ${u}">${It[u].n}</button><span>${_}</span><span>${m}</span>${Re(`sell ${u}`,`Sell <b class="${zl(f,It[u].base)}">${f}</b>`,!m)}${Re(`buy ${u}`,`Buy <b class="${zl(d,It[u].base)}">${d}</b>`,_<1||V.money<d)}</div>${g}`}).join("")}else if(hr==="work"){const h=(u,d,f)=>`<div class="j"><div><b>${u}</b><small>${d}</small></div>${f}</div>`;c+=a.map(u=>h(`Hand over ${ia(u.good,u.n)}`,`Pays ${u.pay}`,Re(`give ${u.id}`,"Hand over",u.kind==="want"&&!(V.goods[u.good]>=u.n)))).join("")+r.map(u=>h(u.kind==="haul"?`Take ${ia(u.good,u.n)} to ${kn[u.to].n}`:`Find ${ia(u.good,u.n)}`,`Pays ${u.pay}, by day ${u.due}, weight ${u.n*It[u.good].w}`,Re(`take ${u.id}`,"Accept"))).join(""),ns[n]&&(c+=h(ns[n],V.hour>14?"Come back in the morning":"Until 18:00, about "+Math.round(V.party.filter(u=>!u.hurt).length*4*Math.min(1,(18-V.hour)/11))+" pence",Re("labour","Work",V.hour>14))),!r.length&&!a.length&&!ns[n]&&(c+='<p class="sub">No work today.</p>')}else{for(const[u,d]of s){const f=V.hold[u],m=ed(V,u),_=[["Makes",Object.entries(d.out).map(([g,p])=>`${Math.round(p*(f?.level||1)*10)/10} ${It[g].n.toLowerCase()} a day`).join(", ")],...d.in?[["Uses",Object.entries(d.in).map(([g,p])=>`${p*(f?.level||1)} ${It[g].n.toLowerCase()} a day`).join(", ")]]:[],...f?[["Size",`${f.level}/3`],["Yesterday",`${f.made} pence`]]:i<d.known?[["Known here",`${i}/${d.known}`]]:[]];c+=`<div class="own"><b>${d.n}</b>${ma(_)}<div class="pair">${(f?.level||0)<3?Re(`own ${u}`,`${f?"Enlarge":"Buy"} ${m}`,V.money<m||i<d.known):""}${f?Re(`keep ${u}`,f.sell?"Sold here":"Kept in store"):""}</div></div>`}const h=Object.entries(V.store[n]||{}).filter(([,u])=>u>=1);for(const[u,d]of h)c+=`<div class="j"><div><b>${Math.floor(d)} ${It[u].n.toLowerCase()}</b><small>In your store</small></div>${Re(`fetch ${u}`,"Load")}</div>`;if(s.some(([u])=>V.hold[u]))for(const u in V.goods)c+=`<div class="j"><div><b>${V.goods[u]} ${It[u].n.toLowerCase()}</b><small>With you</small></div>${Re(`leave ${u}`,"Store")}</div>`;o&&(c+=`<div class="j"><div><b>Horse</b><small>Carries 12, eats 1 a day</small></div>${Re("horse",`Buy ${Vi.horse}`,V.money<Vi.horse||V.horses>=Vo.horses)}</div><div class="j"><div><b>Cart</b><small>Carries 26, needs a horse</small></div>${V.cart?"<span>Yours</span>":Re("cart",`Buy ${Vi.cart}`,V.money<Vi.cart||!V.horses)}</div>`)}return c+`</div><div class="foot"><span>Known here ${i}/100</span>${Re("rest","Rest until morning")}</div>`}function vd(){const n=rd(V),t=ea[V.rank];return`<div class="roll">${ma([["Worth",wo(V)],["Food and wages",`${n.food+n.wages} a day`],["Horses",`${V.horses}${V.cart?" and a cart":""}`],...t[1]?[["Next step",t[1]]]:[]])}${V.party.map((e,i)=>`<div class="j"><div><b>${e.name}</b><small>${i?`${e.trade}. ${e.hurt?`Hurt, ${e.hurt} days`:e.skill==="none"?`${e.wage?e.wage:"No"} wage`:`${Kf[e.skill]}, wage ${e.wage}`}`:e.hurt?`Hurt, ${e.hurt} days`:t[0]}</small></div>${i?Re(`part ${e.id}`,_r===e.id?"Sure?":"Send home"):""}</div>`).join("")}${Object.keys(V.goods).length?`<p class="sub">Goods</p><div class="grid">${Object.entries(V.goods).map(([e,i])=>`<div class="g"><b>${It[e].n}</b><span>${i}</span></div>`).join("")}</div>`:""}${V.mine.length?`<p class="sub">Jobs</p>${V.mine.map(e=>`<div class="j"><div><b>${ia(e.good,e.n)} to ${kn[e.to].n}</b><small>Pays ${e.pay}, by day ${e.due}</small></div>${Re(`see ${e.to}`,"Show")}</div>`).join("")}`:""}<p class="sub">Lately</p>${V.log.slice(0,6).map(([e,i])=>`<p class="log">Day ${e}. ${i}</p>`).join("")}</div>${V.trip?Re("stop","Stop here",0,"wide"):Re("rest","Rest until morning",0,"wide")}`}const xd=n=>{const t=n.now;if(!t||t.hide)return"";for(const e in kn)if(Math.hypot(kn[e].x-t.x,kn[e].z-t.z)<(e==="town"?190:150))return e;return""};function yd(n){const t=Ai.indexOf(n);if(t<0||!li)return"";const e=nd(V,{id:"p"+t,name:n.name,trade:n.trade,kid:n.age<14,group:n.group,where:xd(n)});return e.no&&!/money|far|know/.test(e.no)?"":`${ma([["Skill",Kf[e.skill]],["Wage",`${e.wage} a day`]])}${Re(`hire ${t}`,e.no||`Hire for ${e.fee}`,!!e.no,"wide")}`}const dr=Tn.members.slice(),px=dr.find(n=>n.kind==="horse"),mx=dr.find(n=>n.kind==="packs"),gx=dr.find(n=>n.kind==="dog"),bx={you:dr[0],tib:dr[1],saer:dr[2],perkin:dr[3]},_x=$i.flatMap(n=>n.members).find(n=>n.kind==="cart"),Bl=[[0,.7],[1.4,-.6],[5.6,1],[4.4,-1.1],[7,.2],[8.2,-1],[9.4,.8],[10.6,-.4]];function pc(){const n=V.party.map(i=>i.id).join()+V.horses+V.cart;if(n===Ou)return;Ou=n;for(const i of Ai)i.joined=!1;const t=V.party.map((i,r)=>{let a=bx[i.id];if(!a){const s=Ai[+i.id.slice(1)];if(!s)return null;s.joined=!0,a=i.id in Gl?Gl[i.id]:Gl[i.id]={...s,now:void 0,note:""}}return a.back=Bl[r][0],a.lat=Bl[r][1],a.group=Tn,a.name=i.name,a}).filter(Boolean),e=Bl[V.party.length-1][0]+2.6;for(let i=0;i<V.horses;i++){const r=vx[i]??=[{...px,now:void 0,ph:i*1.7},{...mx,now:void 0}],a=V.cart&&i===0;r[1].of=r[0],r[0].group=r[1].group=Tn,r[0].back=r[1].back=a?e:e+(V.cart?6:0)+i*3,r[0].lat=r[1].lat=.1,t.push(r[0]),a||t.push(r[1])}V.cart&&(io??={..._x,now:void 0,group:Tn},io.back=e+3.4,io.lat=.1,t.push(io)),t.push(gx),Tn.members=t}const Gl={},vx=[];let io=null;function eh(n,t){const e=Tn,i=V.trip,r=Math.max(1.5,Ti/zo*t*1.7);e.state=i?"going":"done",e.what=i?`Walking to ${kn[i.to]?.n||"open ground"}`:V.busy?V.busy.act:V.at?`At ${kn[V.at].n}`:"Resting",e.title="You",e.members.forEach((a,s)=>{const o=a.now??={x:1e9,z:0,dir:0,dist:0};let l,c,h;if(i){if(Ho(i.path,i.cum,i.s-a.back,a.lat,ro),l=ro.x,c=ro.z,h=ro.dir,i.s<a.back){const b=s*2.4;l+=Math.sin(b)*Math.min(3,(a.back-i.s)*.5),c+=Math.cos(b)*Math.min(3,(a.back-i.s)*.5)}}else{const b=a.kind==="packs"?a.of:a,x=b.kind?e.members.indexOf(b):s,v=x*6.283/Math.max(5,e.members.length),E=a.animal&&a.kind!=="dog"?5.5:2.3;l=V.x+Math.sin(v)*E,c=V.z+Math.cos(v)*E,h=v+Math.PI}const u=l-o.x,d=c-o.z,f=Math.hypot(u,d),m=f>14+r*.3?f:Math.min(f,r*n);o.hide=!1,o.act=V.busy?V.busy.act:"Talking",o.pose=0,f>.02&&(o.x+=u/f*m,o.z+=d/f*m);const _=i?i.s<i.len&&t>0:f>.06;f<14&&(o.dist+=m),o.walk=_&&!a.still?1:0;let p=((_&&!i?Math.atan2(u,d):h)-o.dir)%6.2832;p=p>Math.PI?p-6.2832:p<-Math.PI?p+6.2832:p,o.dir+=p*(1-Math.exp(-n*7*Math.max(1,t/6)))})}const ro={};function Md(){for(const n of $i){const t=V.load[n.title];t&&(n.carry=t.n?uc(ia(t.q,t.n)):"Nothing today")}}const xx=Object.freeze(Object.defineProperty({__proto__:null,act:Ye,cartsCarry:Md,companyPanel:vd,get g(){return V},goButton:Eo,hirePanel:yd,init:cd,paused:th,placeKey:bd,placePanel:_d,placeYou:eh,rate:dd,get rest(){return Sr},save:ca,get started(){return li},strip:gd,tick:fd},Symbol.toStringTag,{value:"Module"})),Ze=n=>document.querySelector(n),{clamp:De,lerp:ye,smooth:vr,ground:Ne,walkY:wr,rng:Xo,SPECIAL:Yt}=Xc,Ts=n=>(Ze("#step").textContent=n,new Promise(t=>setTimeout(t,20))),yx=matchMedia("(prefers-reduced-motion: reduce)").matches,As=matchMedia("(pointer: coarse)").matches,ji=Ze("#c"),hn=new h_({canvas:ji,antialias:!0,powerPreference:"high-performance"});let ra=Math.min(devicePixelRatio,As?2:1.75);hn.setPixelRatio(ra);hn.toneMapping=4;hn.toneMappingExposure=1.18;hn.shadowMap.enabled=!0;hn.shadowMap.type=2;const Le=new u_,sn=new Un(38,1,1,3e4);Le.fog=new Dc(12108996,1e-4);const Ln=new K_(16777215,3),mc=new j_(12374240,6974021,1);Ln.castShadow=!0;const gc=As?2048:3072;Ln.shadow.mapSize.set(gc,gc);Le.add(Ln,Ln.target,mc);const $e={time:{value:0},sunDir:{value:new F(0,1,0)},sunCol:{value:new Xt},skyTop:{value:new Xt},skyLow:{value:new Xt},night:{value:0}},$r=new re,Mx=new Yn,Vu=new $n,xe=new F,Sx=new F,Ie=new Xt,Cr=(n,t,e,i=0,r=1,a=r)=>(Vu.set(0,i,0),$r.compose(xe.set(n,t,e),Mx.setFromEuler(Vu),Sx.set(r,a,r))),qo=new Pe(new Uo(2e4,32,20),new On({side:1,depthWrite:!1,fog:!1,uniforms:$e,vertexShader:"varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",fragmentShader:`varying vec3 d; uniform vec3 sunDir,sunCol,skyTop,skyLow; uniform float time;
  float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.1+7.; a*=.5; } return s; }
  void main(){ vec3 v=normalize(d); float y=max(v.y,0.); vec3 c=mix(skyLow,skyTop,pow(smoothstep(0.,.6,y),.6)); float s=max(dot(v,sunDir),0.); c+=sunCol*(pow(s,900.)*6.+pow(s,8.)*.12);
  vec2 q=v.xz/(y+.12)*1.1+time*.004; float k=smoothstep(.5,.82,fb(q))*smoothstep(.02,.2,y); float lit=clamp(fb(q)-fb(q+sunDir.xz*.12)+.55,0.,1.); c=mix(c,mix(skyLow*.8,sunCol*.5+skyLow*.6,lit),k*.8); gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));qo.frustumCulled=!1;qo.renderOrder=-1;Le.add(qo);await Ts("Ploughing the fields");If(document);const jo=n=>{const t=document.createElement("canvas");return t.width=t.height=n,t},wx=n=>{const t=new ls(n);return t.colorSpace=Ve,t.flipY=!1,t.anisotropy=hn.capabilities.getMaxAnisotropy(),t},To=jo(4096);Oo(To.getContext("2d"),4096,-2800,-2800,Rn);const bc=wx(To);bc.onUpdate=()=>{To.width=To.height=1,bc.onUpdate=null};const $a=420,ha=256,vi=8,Ex=jo(ha),Wu=Ex.getContext("2d",{willReadFrequently:!0}),Hl=[256,128,64,32,16,8,4,2,1].map(n=>{const t=new Uint8Array(n*n*4),e=new Ms(t,n,n);return e.colorSpace=Ve,{n,d:t,t:e}}),pr={value:new Me(0,0,$a,0)},Sd=()=>{const n=new Ms(null,ha*vi,ha*vi);return n.colorSpace=Ve,n.anisotropy=8,n.minFilter=1008,n.magFilter=1006,n.generateMipmaps=!0,n.source.dataReady=!1,n.needsUpdate=!0,hn.initTexture(n),n.generateMipmaps=!1,n},_c={value:Sd()};let Vl=Sd(),_s=null;const Tx=new ct,Ax=(n,t)=>{const e=n.d,i=t.d,r=n.n*4;for(let a=0,s=0;a<t.n;a++)for(let o=0,l=a*2*r;o<t.n;o++,l+=8)for(let c=0;c<4;c++,s++)i[s]=e[l+c]+e[l+4+c]+e[l+r+c]+e[l+r+4+c]+2>>2};function wd(n){const t=_s;if(!t)return;const e=performance.now(),i=$a/vi;do{const r=t.n%vi,a=t.n/vi|0;Oo(Wu,ha,t.x-$a/2+r*i,t.z-$a/2+a*i,i),t.n++,Hl[0].d.set(Wu.getImageData(0,0,ha,ha).data),Hl.forEach((s,o)=>{o&&Ax(Hl[o-1],s),hn.copyTextureToTexture(s.t,Vl,null,Tx.set(r*s.n,a*s.n),o)})}while(t.n<vi*vi&&performance.now()-e<n);t.n===vi*vi&&([_c.value,Vl]=[Vl,_c.value],pr.value.set(t.x,t.z,$a,pr.value.w),vc=!0,_s=null)}let vc=!1;const Ed=jo(2048),Td=Ed.getContext("2d",{willReadFrequently:!0});Oo(Td,2048,-2800,-2800,Rn,!0);const Rx=Td.getImageData(0,0,2048,2048).data,xc=new Uint8Array(2048*2048);for(let n=0;n<xc.length;n++)xc[n]=Rx[n*4];Ed.width=1;const Cx=(n,t)=>xc[De((t+qe)/Rn*2048|0,0,2047)*2048+De((n+qe)/Rn*2048|0,0,2047)],Ad=jo(512);{const n=Ad.getContext("2d"),t=n.createImageData(512,512),e=Xo(9),i=(r,a,s)=>{const o=f=>(f%s+s)%s,l=Math.floor(r*s),c=Math.floor(a*s),h=vr(0,1,r*s-l),u=vr(0,1,a*s-c),d=(f,m)=>{const _=Math.sin(o(f)*127.1+o(m)*311.7+s)*43758.5;return _-Math.floor(_)};return ye(ye(d(l,c),d(l+1,c),h),ye(d(l,c+1),d(l+1,c+1),h),u)};for(let r=0;r<512*512;r++){const a=r%512/512,s=(r>>9)/512,o=r*4;t.data[o]=255*(i(a,s,8)*.4+i(a,s,24)*.35+i(a,s,90)*.25),t.data[o+1]=255*(i(a,s,60)*.5+e()*.5),t.data[o+2]=0,t.data[o+3]=255}n.putImageData(t,0,0)}const vs=new ls(Ad);vs.wrapS=vs.wrapT=1e3;vs.anisotropy=8;const Rd=n=>{const t=new Ci({vertexColors:!n});return t.onBeforeCompile=e=>{Object.assign(e.uniforms,{bigT:{value:bc},insT:_c,insU:pr,noiseT:{value:vs}}),e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
varying vec2 gw;`).replace("#include <begin_vertex>",`#include <begin_vertex>
gw = position.xz;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 gw; uniform sampler2D bigT,insT,noiseT; uniform vec4 insU;`).replace("#include <color_fragment>",`#include <color_fragment>
  ${n?`vec3 g = texture2D(bigT, gw/${Rn.toFixed(1)}+.5).rgb; vec2 q = (gw-insU.xy)/insU.z+.5; vec2 e = abs(q-.5); float k = insU.w*(1.-smoothstep(.42,.5,max(e.x,e.y))); vec3 gi = texture2D(insT,q).rgb; g = mix(g,gi,k); diffuseColor.rgb = g;`:""}
  float n1 = texture2D(noiseT, gw/210.).r, n2 = texture2D(noiseT, gw/31.).r, n3 = texture2D(noiseT, gw/3.7).g; float near = 1.-smoothstep(20.,260.,vViewPosition.z*-1. < 0. ? length(vViewPosition) : 0.);
  diffuseColor.rgb *= (.78+.44*n1)*(.86+.28*n2)*(1.+near*(n3-.5)*.5);`)},t};{const n=new Sa(Rn,Rn,vn,vn).rotateX(-Math.PI/2),t=n.attributes.position;for(let i=0;i<t.count;i++)t.setY(i,Df[i]);n.computeVertexNormals();const e=new Pe(n,Rd(!0));e.receiveShadow=!0,e.castShadow=!0,Le.add(e)}await Ts("Raising the hills");{const e=new Sa(19e3,19e3,150,150).rotateX(-Math.PI/2),i=e.attributes.position,r=new Float32Array(i.count*3),a=[];for(let o=0;o<i.count;o++){const l=i.getX(o),c=i.getZ(o),h=Math.max(Math.abs(l),Math.abs(c))<qe,u=Bc(l,c),d=Wc(l,c,u,.2);i.setY(o,u-(h?60:0)),Ie.setRGB(d[0]/255,d[1]/255,d[2]/255,Ve),r.set([Ie.r,Ie.g,Ie.b],o*3)}e.setAttribute("color",new gn(r,3));const s=e.index;for(let o=0;o<s.count;o+=3){let l=!0;for(let c=0;c<3;c++){const h=s.getX(o+c);Math.max(Math.abs(i.getX(h)),Math.abs(i.getZ(h)))>=qe&&(l=!1)}l||a.push(s.getX(o),s.getX(o+1),s.getX(o+2))}e.setIndex(a),e.computeVertexNormals(),Le.add(new Pe(e,Rd(!1)))}const Wl=new On({fog:!0,uniforms:{...uf.clone(ut.fog),...$e,noiseT:{value:vs}},vertexShader:"varying vec3 w; varying float vFogDepth; void main(){ vec4 p = modelMatrix*vec4(position,1.); w = p.xyz; vec4 mvPosition = viewMatrix*p; vFogDepth = -mvPosition.z; gl_Position = projectionMatrix*mvPosition; }",fragmentShader:`varying vec3 w; varying float vFogDepth; uniform vec3 fogColor; uniform float fogDensity,time; uniform vec3 sunDir,sunCol,skyTop,skyLow; uniform sampler2D noiseT;
  void main(){ vec2 f = vec2(-.9,-.35)*time; float d=length(cameraPosition-w); vec2 a = texture2D(noiseT,(w.xz+f)/13.).rg-.5, b = texture2D(noiseT,(w.zx-f*.6)/47.).rg-.5; vec2 s = (a*.22+b*.3)*mix(1.,.35,smoothstep(100.,1500.,d)); vec3 n = normalize(vec3(s.x,1.,s.y)), v = normalize(cameraPosition-w), r = reflect(-v,n); float fr = .04+.96*pow(1.-max(dot(n,v),0.),4.);
  vec3 deep = vec3(.035,.06,.045)*(sunCol*.55+skyLow*.6); vec3 c = mix(deep, mix(skyLow,skyTop,smoothstep(0.,.7,max(r.y,0.)))*.9, clamp(fr+.1,0.,1.)); c += sunCol*pow(max(dot(r,sunDir),0.),220.)*2.2; c = mix(c,fogColor,1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth)); gl_FragColor = vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});{const n=No(Wi.filter((a,s)=>s%3===0),30),t=[],e=[];n.forEach((a,s)=>{const o=n[Math.min(s+1,n.length-1)],l=n[Math.max(s-1,0)],c=Math.hypot(o[0]-l[0],o[1]-l[1])||1,h=-(o[1]-l[1])/c*44,u=(o[0]-l[0])/c*44,d=Pi(a[0]);if(t.push(a[0]+h,d,a[1]+u,a[0]-h,d,a[1]-u),s){const f=s*2;e.push(f-2,f,f-1,f,f+1,f-1)}});const i=new ve;i.setAttribute("position",new Nt(t,3)),i.setIndex(e),Wl.side=2,Le.add(new Pe(i,Wl));const r=new Pe(new Uc(pe.r*1.3,60).rotateX(-Math.PI/2),Wl);r.position.set(pe.x,pe.y-.4,pe.z),Le.add(r)}await Ts("Building the villages");const[Px,Dx]=rv(),Ra=new Ci({map:Px,emissiveMap:Dx,emissive:16777215,emissiveIntensity:0,vertexColors:!0}),ga=(n,t,e,i=!0)=>{const r=new Ss(n,t,e);return r.castShadow=i,r.receiveShadow=!0,r.frustumCulled=!1,Le.add(r),r};for(const n in ps){const t=Kn.filter(i=>i.kind===n),e=ga(_e[n]().done(),Ra,t.length);t.forEach((i,r)=>{e.setMatrixAt(r,Cr(i.x,Ne(i.x,i.z),i.z,i.a,i.s));const a=.82+i.tint*.3;e.setColorAt(r,Ie.setRGB(a*1.02,a,a*(.93+i.tint*7%1*.08)))}),e.computeBoundingSphere()}const Yo=new qc,ke=(n,[t,e],i=0,r=1,a=0)=>Yo.add(n,t,Ne(t,e)+a,e,i,r);ke(_e.church(),Yt.church,.35);ke(_e.church(!0),Yt.tchurch,.12);ke(_e.priory(),Yt.priory,0);ke(_e.keep(),Yt.keep,.6);ke(_e.mill(),Yt.mill,.15);ke(_e.inn(),Yt.inn,0);ke(_e.alehouse(),Yt.alehouse,0);ke(_e.well(),[-655,132]);ke(_e.well(),[1492,900]);ke(_e.cross(),[600,-204]);ke(_e.cross(),[90,340],0,.7);ke(_e.clamp(),Yt.burners);{const n=Xo(31);for(let t=0;t<9;t++)ke(_e.logs(),[-1400+(n()-.5)*60,-760+(n()-.5)*50],n()*3);for(let t=0;t<26;t++)ke(_e.block(),[300+(n()-.5)*74,-1035+(n()-.5)*60],n()*3,.7+n()*.7);for(const t of ai)for(let e=0;e<5;e++){const i=n()*6.28,r=t.r*(.6+n()*.5),a=t.x+Math.cos(i)*r,s=t.z+Math.sin(i)*r;Mr(a,s)>5&&Kn.every(o=>Math.hypot(o.x-a,o.z-s)>11)&&ke(_e.rick(),[a,s],0,.8+n()*.4)}}const Lx=[[.75,.3,.22],[.35,.45,.6],[.85,.7,.35],[.45,.55,.32],[.9,.86,.75]];Hc.forEach(n=>ke(_e.stall(Lx[n[3]%5]),[n[0],n[1]],n[2]));{const n=We.r,t=We,e=[],i=s=>Math.hypot(s[0]-t.x,s[1]-t.z);for(const s of Ar)for(let o=1;o<s.line.length;o++){const l=s.line[o-1],c=s.line[o],h=i(l)-n,u=i(c)-n;if(h*u<0){const d=h/(h-u),f=ye(l[0],c[0],d)-t.x,m=ye(l[1],c[1],d)-t.z,_=Math.atan2(f,m);e.every(g=>Math.abs(ah(g-_))>.12)&&e.push(_)}}e.sort((s,o)=>s-o);const r=s=>[t.x+Math.sin(s)*n,t.z+Math.cos(s)*n],a=7.4/n;e.forEach((s,o)=>{ke(av(),r(s),s);const l=s+a,c=(e[o+1]??e[0]+6.28319)-a,h=Math.max(1,Math.round((c-l)*n/24));for(let u=0;u<h;u++){const d=ye(l,c,u/h),f=ye(l,c,(u+1)/h),m=r(d),_=r(f);ke(Nf(Math.hypot(m[0]-_[0],m[1]-_[1]),6.5),[(m[0]+_[0])/2,(m[1]+_[1])/2],(d+f)/2),u&&u%3===0&&ke(new qc().tube(0,-5,0,3.4,3.2,14.5,10,P.stone).tube(0,9.5,0,3.7,.1,4.4,10,P.slate),m)}})}{const n=Dn,t=Yo,e=26,i=n.w/2+.5,r=s=>n.z-n.len/2+n.len*s/e,a=Pi(n.x);for(let s=0;s<e;s++){const o=r(s),l=r(s+1),c=Qr(o),h=Qr(l),u=(f,m,_)=>[n.x+f,m,_];t.quad(u(-i,c,l*0+o),u(-i,h,l),u(i,h,l),u(i,c,o),P.stone,[.9,.84,.72]);const d=f=>{const m=Math.abs((f-n.z+60)%15-7.5)/6;return m<1&&Math.abs(f-n.z)<38?a-3+Math.sqrt(1-m*m)*6.2:a-3};for(let f=0;f<4;f++){const m=ye(o,l,f/4),_=ye(o,l,(f+1)/4),g=Qr(m)+.95,p=Qr(_)+.95;t.quad(u(i,Math.min(d(_),g-1),_),u(i,Math.min(d(m),g-1),m),u(i,g,m),u(i,p,_),P.stone,void 0,.5),t.quad(u(-i,Math.min(d(m),g-1),m),u(-i,Math.min(d(_),g-1),_),u(-i,p,_),u(-i,g,m),P.stone,void 0,.5),t.quad(u(i,Math.min(d(m),g-1),m),u(i,Math.min(d(_),g-1),_),u(-i,Math.min(d(_),g-1),_),u(-i,Math.min(d(m),g-1),m),P.stone,[.5,.5,.5]);for(const b of[-1,1]){const x=i-.45;t.quad(u(b*x,g-.95,b>0?m:_),u(b*x,g-.95,b>0?_:m),u(b*x,p,b>0?_:m),u(b*x,g,b>0?m:_),P.stone,void 0,.5,.3);const v=u(b*i,g,m),E=u(b*i,p,_),T=u(b*x,p,_),C=u(b*x,g,m);b>0?t.quad(v,C,T,E,P.stone,void 0,.5,.2):t.quad(C,v,E,T,P.stone,void 0,.5,.2)}}}for(let s=-2;s<=2;s++)for(const o of[-1,1])t.tube(n.x+o*(i+.6),a-4,n.z+s*15,1.6,1.5,6.2,6,P.stone)}{const n=Yo;for(let t=0;t<12;t++){const e=Yt.jetty[1]-t*2.6,i=Yt.jetty[0]+t*3.6;n.box(i,pe.y+.4,e,4.4,.2,2.4,P.plank);for(const r of[-1,1])n.box(i,pe.y-3,e+r,.22,3.9,.22,P.plank,[.6,.5,.4])}}const yc=new Pe(Yo.done(),Ra);yc.castShadow=yc.receiveShadow=!0;Le.add(yc);const $o=(n,t,e,i)=>{const r=new Pe(n.done(),Ra);return r.castShadow=r.receiveShadow=!0,r.position.set(t,e,i),Le.add(r),r};$o(_e.windmill(),Yt.windmill[0],Ne(...Yt.windmill),Yt.windmill[1]).rotation.y=-.7;const Fx=_e.sails().done(),Pr=new Pe(Fx,Ra.clone());Pr.material.side=2;Pr.castShadow=!0;const Ko=new Wa;Ko.position.set(Yt.windmill[0],Ne(...Yt.windmill)+7.6,Yt.windmill[1]);Ko.rotation.y=-.7;Pr.position.z=3.1;Ko.add(Pr);Le.add(Ko);const rs=$o(_e.wheel(),0,0,0);rs.material=Pr.material;{const[n,t]=Yt.mill;rs.position.set(n-6.6*Math.cos(.15),Pi(n)+1.9,t+6.6*Math.sin(.15)),rs.rotation.order="YXZ",rs.rotation.y=.15}const Cd=Array.from({length:5},()=>$o(_e.boat(),0,0,0)),Pd=[0,1].map(()=>$o(_e.barge(),0,0,0));for(const n of[...Cd,...Pd])n.material=Pr.material;{const n=ga(_e.stook().done(),Ra,bo.length);bo.forEach((t,e)=>n.setMatrixAt(e,Cr(t[0],Ne(t[0],t[1])-.05,t[1],t[2],1.05)))}await Ts("Growing the woods");const Ao=new Ci({map:cv(),alphaTest:.35,side:2,vertexColors:!0}),Mc=new Ci({vertexColors:!0}),Xu=new Ci({color:5062707});Ao.onBeforeCompile=n=>{n.uniforms.time=$e.time,n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
uniform float time;`).replace("#include <begin_vertex>",`#include <begin_vertex>
transformed.xz += .07*sin(time*1.3+position.yx*1.7+instanceMatrix[3].x);`),n.fragmentShader=n.fragmentShader.replace("#include <normal_fragment_begin>","vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;")};const ao=[ac(),ac(!0),jc(0).scale(1.28,.95,1.28)],Ux=jc(0).scale(.8,.82,.8).translate(0,1.1,0),qu=uv(),aa=[],fo=400;{const n=new Map;for(const t of ko){const e=Math.floor(t.x/fo)+","+Math.floor(t.z/fo);(n.get(e)||n.set(e,[]).get(e)).push(t)}for(const t of n.values()){const e=t.length,i=new Float32Array(e*16),r=new Float32Array(e*3);let a=0,s=0,o=0;t.forEach((d,f)=>{const m=Ne(d.x,d.z);Cr(d.x,m-.3,d.z,d.t*40,d.s,d.s*(d.pine?1.25:.9+d.t*13%1*.3)),d.pine&&($r.elements[0]*=.7,$r.elements[2]*=.7,$r.elements[8]*=.7,$r.elements[10]*=.7),$r.toArray(i,f*16);const _=d.t*5%1;d.pine?Ie.setRGB(.095,.135,.085):Ie.setRGB(.155+_*.09,.195+_*.045,.075+d.t*3%1*.035),Ie.toArray(r,f*3),a+=d.x/e,s+=m/e,o+=d.z/e});const l=new Tr(new F(a,s,o),fo*.85),c=new da(i,16),h=new da(r,3),u=(d,f,m)=>{const _=new Ss(d,f,e);return _.instanceMatrix=c,m&&(_.instanceColor=h),_.boundingSphere=l,_.castShadow=!0,_.receiveShadow=d===ao[0],_.visible=!1,Le.add(_),_};aa.push({x:a,y:s,z:o,l:[[u(ao[0],Ao,1),u(qu,Xu)],[u(ao[1],Ao,1),u(Ux,Mc,1),u(qu,Xu)],[u(ao[2],Mc,1)]]})}}{const n=ga(jc(0).translate(0,-2.6,0).scale(.33,.27,.33),Mc,Qa.length),t=ga(ac(!0,[[0,2.4,0,2.9],[0,1.6,0,2.7]]).scale(.36,.36,.36),Ao,Qa.length);t.instanceMatrix=n.instanceMatrix,Qa.forEach((e,i)=>{t.setColorAt(i,Ie.setRGB(.17+i%5*.014,.2,.08)),n.setMatrixAt(i,Cr(e[0],Ne(e[0],e[1])-.3,e[1],i,e[2])),n.setColorAt(i,Ie.setRGB(.17+i%7*.01,.22,.08))})}const xs=As?9e3:15e3,Ix=(()=>{const n=[],t=[],e=[],i=Xo(2);for(let a=0;a<7;a++){const s=i()*6.28,o=(i()-.5)*.5,l=(i()-.5)*.5,c=.7+i()*.5,h=(i()-.5)*.35,u=(i()-.5)*.35,d=.028;n.push(o-Math.cos(s)*d,0,l-Math.sin(s)*d,o+Math.cos(s)*d,0,l+Math.sin(s)*d,o+h,c,l+u),t.push(.6,.6,.6,.6,.6,.6,1.15,1.15,1.15);for(let f=0;f<3;f++)e.push(0,1,0)}const r=new ve;return r.setAttribute("position",new Nt(n,3)),r.setAttribute("color",new Nt(t,3)),r.setAttribute("normal",new Nt(e,3)),r})(),Dd=new Ci({vertexColors:!0,side:2});Dd.onBeforeCompile=n=>{n.uniforms.time=$e.time,n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
uniform float time;`).replace("#include <begin_vertex>",`#include <begin_vertex>
transformed.xz += position.y*position.y*.16*sin(time*1.6+instanceMatrix[3].x*.35+instanceMatrix[3].z*.22);`),n.fragmentShader=n.fragmentShader.replace("#include <normal_fragment_begin>","vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;")};const Mi=ga(Ix,Dd,xs,!1);Mi.setColorAt(0,Ie);let nh=1e9,Ld=0,ju=(n,t)=>{let e=Math.imul(n,374761393)+Math.imul(t,668265263)|0;return e=Math.imul(e^e>>>13,1274126177),((e^e>>>16)>>>0)/4294967296};const Yu=new Float32Array(xs*16),$u=new Float32Array(xs*3);let as=null;function*Nx(n,t){const i=Math.sqrt(xs/Math.PI)*.62*1.02,r=Math.round(n/.62),a=Math.round(t/.62),s=Math.ceil(i/.62);let o=0;for(let l=-s;l<=s;l++){yield;for(let c=-s;c<=s;c++){const h=Math.hypot(c,l)*.62;if(h>i||o>=xs)continue;const u=ju(r+c,a+l),d=ju(r+c+999,a+l-77),f=(r+c+u-.5)*.62,m=(a+l+d-.5)*.62,_=Cx(f,m);let g=0;if(_<25)continue;if(_<75){g=(.16+u*.3)*(Io(f/9,m/9)+.3);const b=.8+d*.35;d>.985?Ie.setRGB(.42,.38,u>.5?.33:.1):Ie.setRGB(.19*b,.2*b,.085*b)}else if(_<125)g=.95+d*.2,Ie.setRGB(.62,.42+u*.06,.15);else if(_<175)g=.72+d*.15,Ie.setRGB(.33,.33+u*.05,.1);else if(_<225){if(u>.8)continue;g=.16,Ie.setRGB(.55,.42,.18)}else{if(u>.14)continue;g=.2,Ie.setRGB(.2,.22,.08)}const p=1-vr(i*.7,i,h);Cr(f,Ne(f,m)-.03,m,u*6,_>75&&_<175?1.25:.8,g*p).toArray(Yu,o*16),Ie.toArray($u,o++*3)}}Mi.instanceMatrix.array.set(Yu.subarray(0,o*16)),Mi.instanceColor.array.set($u.subarray(0,o*3)),Mi.count=o,Mi.instanceMatrix.needsUpdate=Mi.instanceColor.needsUpdate=!0}function Fd(n,t){nh=n,Ld=t,as=Nx(n,t)}function Ud(n){if(!as)return;const t=performance.now();do if(as.next().done){as=null;return}while(performance.now()-t<n)}await Ts("Waking everyone up");const kx=lv(),ba={};{await Cv(Le,420);const n={cart:20};for(const t in n){const e=n[t],i=ov[t](),r={};for(const[a,s]of[["cA",3],["cB",3],["cC",3],["anim",4]])r[a]=new da(new Float32Array(e*s),s),r[a].setUsage(35048),i.setAttribute(a,r[a]);ba[t]={m:ga(i,kx,e),at:r,n:0,cap:e}}}function Ox(n,t,e,i,r,a,s,o,l,c){const h=ba[n];if(h.n>=h.cap)return;const u=h.n++;h.m.setMatrixAt(u,Cr(e,i,r,a,s)),h.at.cA.setXYZ(u,...t.a),t.b&&h.at.cB.setXYZ(u,...t.b),t.c&&h.at.cC.setXYZ(u,...t.c),h.at.anim.setXYZW(u,o,l,c,t.skin||1)}const ur=[];function ih(n,t){for(const s in ba)ba[s].n=0;ur.length=0;const e=De(K.d/240,1,2.3),i=K.d*2.2+120,r=(s,o)=>Math.abs(s-K.x)<i&&Math.abs(o-K.z)<i;if(Gv(Ce),K.d>2600){Ku();return}const a=(s,o)=>{if(o.hide||!r(o.x,o.z))return;const l=wr(o.x,o.z),c=(s.h||1)*e,h=o.walk?o.dist*2.2/(s.h||1)+s.ph:0;if(!s.animal){Hv(s,o.x,l,o.z,o.dir,e,o.walk?o.dist:null,o.act,t,os>4),ur.push({x:o.x,y:l+c,z:o.z,p:s});return}if(s.kind!=="cart"){Du(s.kind,s,o.x,l,o.z,o.dir,1,e,o.walk?os>4?t*2.2:o.dist:null,!1,t,(s.kind==="packs"&&s.of||s).ph),s.still||ur.push({x:o.x,y:l+c,z:o.z,p:s});return}Ox(s.kind,s,o.x,l,o.z,o.dir,c,h,s.still?0:o.walk?.55:o.pose?.35:.04,o.pose),s.still||ur.push({x:o.x,y:l+c,z:o.z,p:s})};for(const s of Ai)s.joined||a(s,jf(s,n));for(const s of $i){s!==Tn&&Jc(s,n);for(const o of s.members)a(o,o.now)}for(const s of Yc){if(!r(s.x,s.z))continue;const o=e*1;for(const l of s.list)qf(l,t),l.b??=s.kind==="sheep"?[.09,.08,.07]:[.08,.06,.05],Du(s.kind,l,l.nx,Ne(l.nx,l.nz),l.nz,l.nd,l.s,o,l.go,l.eat,t,l.ph);ur.push({x:s.x,y:Ne(s.x,s.z)+1,z:s.z,h:s})}Ku()}function Ku(){Vv();for(const n in ba){const t=ba[n];if(t.m.count=t.n,t.m.visible=t.n>0,!!t.n){t.m.instanceMatrix.needsUpdate=!0;for(const e in t.at)t.at[e].needsUpdate=!0}}}{const n=[],t=[],e=Xo(6),i=(s,o,l,c)=>{for(let h=0;h<9;h++)n.push(s,o,l),t.push(h/9,e(),c)};Kn.forEach((s,o)=>{s.kind!=="barn"&&o%3===0&&i(s.x,Ne(s.x,s.z)+(s.v===We?13:6.8),s.z,.8)}),i(Yt.burners[0],Ne(...Yt.burners)+2.6,Yt.burners[1],3),i(Yt.burners[0]+1,Ne(...Yt.burners)+2.6,Yt.burners[1],3),i(Yt.inn[0]-4,Ne(...Yt.inn)+12.5,Yt.inn[1],1.1),i(Yt.alehouse[0]+3,Ne(...Yt.alehouse)+8,Yt.alehouse[1],1);const r=new ve;r.setAttribute("position",new Nt(n,3)),r.setAttribute("puff",new Nt(t,3));const a=new p_(r,new On({transparent:!0,depthWrite:!1,uniforms:{...$e,px:{value:1}},vertexShader:"attribute vec3 puff; uniform float time,px; varying float f; void main(){ f = fract(puff.x+time*.045+puff.y*.02); vec3 p = position; float s = puff.z; p.y += f*22.*s; p.x += (f*f*16.+sin(f*7.+puff.y*20.)*1.2)*s; p.z += (f*f*5.+cos(f*6.+puff.y*9.))*s; vec4 v = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*v; gl_PointSize = px*(1.+f*7.)*s/-v.z; }",fragmentShader:`varying float f; uniform vec3 sunCol,skyLow; void main(){ float d = length(gl_PointCoord-.5)*2.; float a = smoothstep(1.,0.,d)*.2*smoothstep(0.,.08,f)*(1.-f); gl_FragColor = vec4(skyLow*.55+sunCol*.22,a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));a.frustumCulled=!1,Le.add(a);var zx=a}const Id=new ve;Id.setAttribute("position",new Nt([0,0,.25,0,0,-.25,.8,.12,-.1,0,0,-.25,0,0,.25,-.8,.12,-.1],3));const ss=new Ss(Id,new Rc({color:2435114,side:2}),40);ss.frustumCulled=!1;Le.add(ss);const jr=n=>Ai.filter(t=>t.v===n).length,Yr=Object.fromEntries(ai.map(n=>[n.id,n])),Ge=(n,t,e,i,r,a,s,o,l,c)=>({name:n,sub:t,x:e,z:i,h:r,lo:a,hi:s,cls:o,r:l,facts:c,place:!0}),_a=[Ge("Stannerby","Market town",600,-215,34,260,9e3,"big",0,[["Buys","Wool, grain, fish, charcoal"],["Makes","Cloth, bread, tools"],["Today","Market day"]]),Ge("Thornhay","Village",-650,150,16,190,7e3,"",0,[["People",jr(Yr.thorn)],["Grows","Wheat and barley"],["Today","Harvest"],["Lord","Stanner Keep"]]),Ge("Penny Cross","Crossroads",100,340,14,190,4200,"",0,[["People",jr(Yr.cross)],["Makes","Ale"],["Lives off","Travellers"]]),Ge("Ashwold","Forest village",-1330,-890,16,190,7e3,"",0,[["People",jr(Yr.ash)],["Makes","Timber and charcoal"]]),Ge("Upper Fold","Hill village",240,1410,14,190,7e3,"",0,[["People",jr(Yr.fold)],["Makes","Wool"],["Buys","Grain from Thornhay"]]),Ge("Low Barrow","Village",1500,890,14,190,7e3,"",0,[["People",jr(Yr.barrow)],["Grows","Barley and hay"]]),Ge("Mereside","Fishing village",1410,-660,14,190,7e3,"",0,[["People",jr(Yr.mere)],["Makes","Eels and pike"]]),Ge("St Orrin's Priory","Monastery",Yt.priory[0],Yt.priory[1]+10,34,60,3600,"small",48,[["Monks",9],["Owns","A third of the valley"],["Known for","The saint's bones"]]),Ge("Stanner Keep","Castle",...Yt.keep,34,60,3600,"small",38,[["Lord","Sir Aubrey Stanner"],["Takes","One sack in ten"],["Guards",24]]),Ge("Watermill","Mill",...Yt.mill,14,40,1500,"small",12,[["Miller","Gerard Quill"],["Grinds","Wheat from Thornhay"],["Sends to","Bakers in Stannerby"],["Keeps","One sack in sixteen"]]),Ge("Windmill","Mill",...Yt.windmill,16,40,1500,"small",12,[["Grinds","Barley"],["Sends to","The inn at Penny Cross"]]),Ge("The Six Bells","Inn",...Yt.inn,15,40,1300,"small",16,[["Bed for the night","1 penny"],["Stable","Half a penny"],["Ale from","Its own brewhouse"]]),Ge("The Bush","Alehouse",...Yt.alehouse,10,40,500,"small",9,[["Ale","Farthing a pot"],["Busy from","6 in the evening"]]),Ge("Thornhay church","Church",...Yt.church,16,40,500,"small",17,[["Today","A wedding"]]),Ge("Whitestone Quarry","Quarry",300,-1040,12,80,3e3,"small",60,[["Workers",11],["Sends to","The church at Stannerby"]]),Ge("Burners' camp","Charcoal burners",...Yt.burners,12,50,2200,"small",16,[["Makes","Charcoal"],["Sends to","Smiths in Stannerby"]]),Ge("The Mere","Lake",pe.x,pe.z,2,300,4600,"small",0,[]),Ge("Stanner Bridge","Bridge",600,40,10,60,1600,"small",0,[["Toll","A farthing a cart"],["Paid to","The town"]])],Bx=Ze("#labels"),Nd=(n,t)=>{const e=document.createElement("span");return e.textContent=n,t&&(e.className=t),Bx.append(e),e};for(const n of _a)n.el=Nd(n.name,n.cls),n.y=Math.max(Ne(n.x,n.z),Pi(n.x))+n.h;const rh=$i.map(n=>({g:n,el:Nd(n.id?"You":n.title,"small")})),K={x:-60,z:260,d:3700,az:.32,tilt:0},kd=n=>ye(.2,.66,vr(1.2,3.1,Math.log10(n)));let so=0,ri=1,In=1,ie=null,Ut=null,ln=!1,wn=null,Ro=1,os=1,fr=0,Od=null,pn=8.7,_i=0,or=null;const Ce=new F,Ju=new F,Ba=()=>Tn.members[0].now,Gx=(n,t,e,i)=>{const r=Kn.filter(s=>Math.hypot(s.x-n,s.z-t)<e+14),a=s=>r.every(o=>{const l=De((o.x-n)*Math.sin(s)+(o.z-t)*Math.cos(s),0,e);return Math.hypot(n+Math.sin(s)*l-o.x,t+Math.cos(s)*l-o.z)>o.r+1.5});for(let s=0;s<24;s++){const o=i+(s%2?1:-1)*Math.ceil(s/2)*.26;if(a(o))return o}return i},zd={valley:()=>({x:innerWidth<innerHeight?60:-60,z:260,d:innerWidth<innerHeight?5e3:3100,az:.32}),town:()=>({x:600,z:-200,d:330,az:-.35}),village:()=>({x:-640,z:172,d:175,az:.75}),road:()=>({x:Ba().x,z:Ba().z,d:innerWidth<innerHeight?19:15,az:Gx(Ba().x,Ba().z,22,Ba().dir+3.14-2.35)})};function ah(n){return n%=6.2832,n>3.1416?n-6.2832:n<-3.1416?n+6.2832:n}function Jo(n,t=0){const e={...K};if(n.az=e.az+ah(n.az-e.az),yx){Object.assign(K,n,{tilt:t});return}ie={f:e,to:n,tilt:t,t:0,len:2.6,up:Math.hypot(n.x-e.x,n.z-e.z)}}const Bd={valley:-.2,road:-.05};function sh(n){ln=n==="road",Jo(zd[n](),Bd[n]||0),wn=n==="road"?Tn.members[0]:null,_n(null),Ca(n)}const Ca=n=>document.querySelectorAll("#views button").forEach(t=>t.classList.toggle("on",t.dataset.v===n));let Xl=0;function Gd(n){const t=1-Math.exp(-n*6);if(ie){ie.t=Math.min(1,ie.t+n/ie.len),ln&&wn&&(ie.to.x=wn.now.x,ie.to.z=wn.now.z);const a=ie.t,s=a<.5?4*a*a*a:1-Math.pow(2-2*a,3)/2,o=Math.max(0,Math.log(ie.up*.9/Math.max(ie.f.d,ie.to.d)))*Math.sin(s*Math.PI),l=ie.f.d>ie.to.d,c=l?1-Math.pow(1-s,2.2):Math.pow(s,2.2);K.x=ye(ie.f.x,ie.to.x,c),K.z=ye(ie.f.z,ie.to.z,c),K.d=Math.exp(ye(Math.log(ie.f.d),Math.log(ie.to.d),s)+o),K.az=ye(ie.f.az,ie.to.az,s),K.tilt=ye(ie.f.tilt,ie.tilt,s),ie.t>=1&&(ie=null)}else ln&&wn?.now&&(K.x=wn.now.x,K.z=wn.now.z);K.d=De(K.d,5,6500),K.x=De(K.x,-2650,2650),K.z=De(K.z,-2650,2650);const e=De(kd(K.d)+K.tilt,.06,1.45),i=wr(K.x,K.z)+Math.min(1.3,K.d*.1);or=or==null||Math.abs(i-or)>60?i:ye(or,i,1-Math.exp(-n*7)),Ju.set(K.x,or,K.z),Ce.set(K.x+Math.sin(K.az)*Math.cos(e)*K.d,or+Math.sin(e)*K.d,K.z+Math.cos(K.az)*Math.cos(e)*K.d);const r=Math.max(wr(Ce.x,Ce.z),Pi(Ce.x))+1.4;Ce.y<r&&(Ce.y=r);{let a=0;if(K.d<90)for(const s of Kn)Math.hypot(s.x-Ce.x,s.z-Ce.z)-s.r<3&&(a=Math.max(a,Ne(s.x,s.z)+(s.v===We?14.5:8.5)-Ce.y));Xl=ye(Xl,Math.max(0,a),t),Ce.y+=Xl}sn.near=Math.max(.25,K.d*.03),sn.far=26e3;{const a=ri<600&&po.style.display==="block"?.17:0;so=ye(so,a,1-Math.exp(-n*6)),so>.002?sn.setViewOffset(ri,In,0,so*In,ri,In):sn.clearViewOffset()}sn.position.copy(Ce),sn.lookAt(Ju),sn.updateProjectionMatrix(),sn.updateMatrixWorld()}const oo=[[5.3,3952248,12032662,16754808,.6,1.05],[6.4,5929894,15779740,16759160,2.2,.75],[8.2,5211837,13621718,16769200,3.5,.95],[12,4160701,12834530,16774110,4.1,1.15],[16.5,4882616,13883084,16769716,3.6,.95],[18.4,5928096,15778970,16756848,2.7,.95],[19.6,4873352,13605512,16751208,1.1,1.15],[20.3,3425646,8354450,11575480,.5,1.1],[21,2372438,5923974,8952268,.5,.9]].map(n=>[n[0],new Xt(n[1]),new Xt(n[2]),new Xt(n[3]),n[4],n[5]]);let Zu=0,Qu=1e9,tf=0;hn.shadowMap.autoUpdate=!1;function Hd(){let n=0;for(;n<oo.length-2&&oo[n+1][0]<pn;)n++;const t=oo[n],e=oo[n+1],i=De((pn-t[0])/(e[0]-t[0]),0,1);$e.skyTop.value.lerpColors(t[1],e[1],i),$e.skyLow.value.lerpColors(t[2],e[2],i),$e.sunCol.value.lerpColors(t[3],e[3],i);const r=ye(t[4],e[4],i);Ln.color.copy($e.sunCol.value),Ln.intensity=r,mc.intensity=ye(t[5],e[5],i)*1.5,mc.color.lerpColors($e.skyTop.value,$e.skyLow.value,.5).lerp(Ie.setRGB(.55,.62,.78),.35),$e.sunCol.value.multiplyScalar(Math.min(1,r/2.4));const a=De((pn-5.1)/15.2,.03,.97)*Math.PI;$e.sunDir.value.set(Math.cos(a),Math.sin(a)*.85+.03,.5).normalize(),Le.fog.color.copy($e.skyLow.value).lerp($e.skyTop.value,.25),Le.fog.density=ye(21e-5,68e-6,vr(1.5,3.5,Math.log10(K.d)))*(pn<9?1.25-.1*(pn-6.5):1),Ra.emissiveIntensity=vr(18.7,20,pn)*.9+(1-vr(5.4,6.2,pn))*.8;const s=De(K.d*(K.d>900?.85:1.15),22,3e3),o=Ln.shadow.camera,l=$e.sunDir.value;let c=o.right||0;const h=K.d<150?1:K.d<700?3:10,u=Math.hypot(K.x-Qu,K.z-tf)>c*.12,d=c>s*.98&&c<s*1.5;if(++Zu<h&&d&&!u)return;Zu=0,Qu=K.x,tf=K.z,hn.shadowMap.needsUpdate=!0,d||(c=s*1.18);const f=c*2/gc;c!==o.right&&(o.left=o.bottom=-c,o.right=o.top=c,o.near=1,o.far=9e3,o.updateProjectionMatrix());const m=K.x-Math.sin(K.az)*c*.25,_=K.z-Math.cos(K.az)*c*.25;Ln.target.position.set(Math.round(m/f)*f,Math.round((or||0)/f)*f,Math.round(_/f)*f),Ln.position.copy(Ln.target.position).addScaledVector(l,4e3),Ln.shadow.bias=-4e-5-f*12e-6,Ln.shadow.normalBias=f*1.2}const po=Ze("#who");let ql="";const Hx=n=>{const t=n.now,e=n.group;return e?e.state==="done"?"Arrived":e.state==="before"?"Getting ready":e.what:t.going?`Walking (next: ${t.going.toLowerCase()})`:t.act};function Vx(){if(!Ut)return null;if(Ut.h&&!Ut.place)return{t:Ut.h.kind==="sheep"?"Sheep":"Cattle",s:`A ${Ut.h.kind==="sheep"?"flock":"herd"} of ${Ut.h.list.length}`,f:[["Doing","Grazing"]]};if(Ut.house){const e=Ut.house,i=e.folk||[],r=i.filter(a=>a.now?.hide).length;return{t:e.kind==="barn"?"Barn":e.by?`The ${e.by} house`:"House",s:e.v.name,f:e.kind==="barn"?[["Holds","This year's corn"]]:i.length?[["Lives here",i.map(a=>a.name.split(" ")[0]).join(", ")],["At home now",r||"Nobody"]]:[["At home now","Nobody"]]}}if(Ut.place){const e=bd(Ut.name);return e?{t:Ut.name,s:Ut.sub,f:[],h:_d(e)}:{t:Ut.name,s:Ut.sub,f:Ut.facts,h:Ut.name==="The Mere"?"":Eo(Ut)}}if(Ut.land)return{t:"Open ground",s:"",f:[],h:Eo(Ut.land)||'<p class="sub">There is no way there on foot.</p>'};if(Ut.p?.group===Tn||Ut.company)return{t:"Your company",s:"",f:[],h:vd()};const n=Ut.p;if(n.animal)return{t:n.group.title,s:n.group.what,f:[["Going to",n.group.to],["Carrying",n.group.carry]]};const t=[["Doing",Hx(n)]];if(n.group){const e=n.group;t.push(["From",e.from],["Going to",e.to],["Carrying",e.carry]),e.state==="going"&&t.push(["Arrives",Wx(e.t0+e.len/Ti/e.pace,!0)]),n.note&&t.push(["Note",n.note])}else if(n.home){const e=n.home.folk.filter(i=>i!==n).map(i=>i.name.split(" ")[0]);t.push(["Lives in",n.v.name]),e.length&&t.push(["Lives with",e.join(", ")])}return{t:n.name,s:n.trade+(n.age?`, aged ${n.age}`:""),f:t,h:yd(n)}}const Wx=(n,t)=>{const e=Math.floor(n*60/5)*5;return t&&n>=24?"Tomorrow":`${Math.floor(e/60)%24}:${String(e%60).padStart(2,"0")}`};let oh=!1;addEventListener("pointerdown",()=>{oh=!0},!0);for(const n of["pointerup","pointercancel"])addEventListener(n,()=>setTimeout(()=>{oh=!1},0),!0);function Zo(n){if(oh&&n==="tick")return;const t=Vx(),e=JSON.stringify([t,ln,wn?.name]);if(e===ql)return;const i=t&&ql&&Ze("#who h2").textContent===t.t,r=i?po.querySelector(".roll")?.scrollTop:0;if(ql=e,po.style.display=t?"block":"none",!t)return;if(Ze("#more").innerHTML=t.h||"",r){const s=po.querySelector(".roll");s&&(s.scrollTop=r)}Ze("#who h2").textContent=t.t,Ze("#who p").textContent=t.s,Ze("#who dl").replaceChildren(...t.f.flatMap(([s,o])=>{const l=document.createElement("dt"),c=document.createElement("dd");return l.textContent=s,c.textContent=o,[l,c]}));const a=Ze("#follow");a.style.display=Ut.p&&Ut.p.group!==Tn?"":"none",a.textContent=ln&&wn===Ut.p?"Stop following":"Follow"}function _n(n){Ut=n,Zo()}Ze("#shut").onclick=()=>_n(null);Ze("#follow").onclick=()=>{ln=!(ln&&wn===Ut.p),wn=ln?Ut.p:null,Ca(""),ln&&Jo({x:Ut.p.now.x,z:Ut.p.now.z,d:Math.min(K.d,17),az:K.az},K.tilt),Zo()};const jl=new J_,ef=new ct;function Vd(n,t){ef.set(n/ri*2-1,1-t/In*2),jl.setFromCamera(ef,sn);const e=jl.ray.origin,i=jl.ray.direction;if(i.y>-.01)return null;let r=0;for(let a=0;a<90;a++){const s=e.y+i.y*r-wr(e.x+i.x*r,e.z+i.z*r);if(s<.05)break;if(r+=Math.max(s*.6,.05),r>12e3)return null}return{x:e.x+i.x*r,z:e.z+i.z*r}}const Co=(n,t,e,i=xe)=>(i.set(n,t,e).project(sn),i.x=(i.x+1)/2*ri,i.y=(1-i.y)/2*In,i);function Wd(n,t){let e=null,i=As?30:20;for(const a of ur){if(Co(a.x,a.y,a.z),xe.z>1)continue;const s=Math.hypot(xe.x-n,xe.y-t)+(a.p?.animal?6:0)+(a.h?4:0);s<i&&(i=s,e=a)}if(e&&K.d<1400){_n(e.p?{p:e.p}:{h:e.h});return}for(const a of rh)if(a.on&&Math.hypot(a.sx-n,a.sy-t)<36){_n({p:a.g.members.find(s=>!s.animal)});return}for(const a of _a)if(a.on&&Math.abs(a.sx-n)<a.el.offsetWidth/2+8&&Math.abs(a.sy-t)<22){_n(a),K.d>1200&&Jo({x:a.x,z:a.z,d:a.cls==="small"?170:420,az:K.az}),Ca("");return}const r=Vd(n,t);if(r){const a=_a.find(s=>s.r&&Math.hypot(s.x-r.x,s.z-r.z)<s.r);if(a){_n(a);return}if(K.d<900){const s=Kn.find(o=>Math.hypot(o.x-r.x,o.z-r.z)<o.r+1);if(s){_n({house:s});return}}if(!Ut&&K.d<1500){_n({land:{x:Math.round(r.x),z:Math.round(r.z)}});return}}_n(null)}function Sc(n,t){const e=K.d*2*Math.tan(sn.fov*Math.PI/360)/In,i=De(kd(K.d)+K.tilt,.06,1.45),r=t*e/Math.max(.35,Math.sin(i)),a=Math.cos(K.az),s=Math.sin(K.az);K.x-=n*e*a+r*s,K.z-=-n*e*s+r*a}function Xd(n,t,e){const i=ln?null:Vd(t,e),r=K.d;if(K.d=De(K.d*n,5,6500),i&&Math.hypot(i.x-K.x,i.z-K.z)<r*3){const a=1-K.d/r;K.x+=(i.x-K.x)*a,K.z+=(i.z-K.z)*a}}const Xi=new Map;let Po=0,xi=null;const ua=()=>{ie=null,Ca("")};ji.addEventListener("pointerdown",n=>{ji.setPointerCapture(n.pointerId),Xi.set(n.pointerId,[n.clientX,n.clientY]),Xi.size===1&&(Po=0),xi=null});ji.addEventListener("pointermove",n=>{const t=Xi.get(n.pointerId);if(!t)return;const e=n.clientX-t[0],i=n.clientY-t[1];if(Po+=Math.abs(e)+Math.abs(i),t[0]=n.clientX,t[1]=n.clientY,!(Po<7))if(Xi.size===1)ua(),n.buttons&6||n.shiftKey||ln&&K.d<60?(K.az-=e*.005,K.tilt=De(K.tilt+i*.004,-.8,1.2)):(ln=!1,Sc(e,i));else{const[r,a]=[...Xi.values()],s={d:Math.hypot(r[0]-a[0],r[1]-a[1]),a:Math.atan2(a[1]-r[1],a[0]-r[0]),x:(r[0]+a[0])/2,y:(r[1]+a[1])/2};xi&&(ua(),Xd(xi.d/s.d,s.x,s.y),K.az+=ah(s.a-xi.a),ln?K.tilt=De(K.tilt+(s.y-xi.y)*.004,-.8,1.2):Sc(s.x-xi.x,s.y-xi.y)),xi=s}});const qd=n=>{Xi.delete(n.pointerId)&&(xi=null,!Xi.size&&Po<7&&n.type==="pointerup"&&n.button===0&&Wd(n.clientX,n.clientY))};ji.addEventListener("pointerup",qd);ji.addEventListener("pointercancel",qd);ji.addEventListener("contextmenu",n=>n.preventDefault());ji.addEventListener("wheel",n=>{n.preventDefault(),ua(),fr=De(fr+De(n.deltaY*(n.deltaMode?30:1),-240,240)*.0016,-1.6,1.6),Od=[n.clientX,n.clientY]},{passive:!1});const ys=new Set;addEventListener("keydown",n=>{n.key==="Escape"&&_n(null),n.key===" "&&n.target.tagName!=="BUTTON"&&(n.preventDefault(),va(Ro?0:1)),ys.add(n.key.toLowerCase())});addEventListener("keyup",n=>ys.delete(n.key.toLowerCase()));addEventListener("blur",()=>ys.clear());function Xx(n){const t=(s,o)=>ys.has(s)||ys.has(o)?1:0,e=t("d","arrowright")-t("a","arrowleft"),i=t("w","arrowup")-t("s","arrowdown"),r=t("e","e")-t("q","q"),a=t("-","_")-t("+","=");(e||i)&&(ua(),ln=!1,Sc(-e*n*700,i*n*700)),r&&(ua(),K.az+=r*n),a&&(ua(),K.d*=Math.exp(a*n*1.6))}document.querySelectorAll("#views [data-v]").forEach(n=>n.onclick=()=>sh(n.dataset.v));const va=n=>{Ro=n,document.querySelectorAll("#time button").forEach(t=>t.classList.toggle("on",+t.dataset.s===n))};document.querySelectorAll("#time button").forEach(n=>n.onclick=()=>va(+n.dataset.s));Ze("#company").onclick=()=>_n(Ut?.company?null:{company:!0});Ze("#top").onclick=()=>Ze("#company").click();function lh(){ri=innerWidth,In=innerHeight,hn.setSize(ri,In,!1),sn.aspect=ri/In,sn.fov=ri<In?46:36,zx.material.uniforms.px.value=In*ra/(2*Math.tan(sn.fov*Math.PI/360))}addEventListener("resize",lh);let Yl=[];function qx(){Yl.length=0;const n=(a,s,o)=>{for(const l of Yl)if(Math.abs(l[0]-xe.x)<(l[2]+s)/2&&Math.abs(l[1]-xe.y)<(l[3]+o)/2)return!1;return Yl.push([xe.x,xe.y,s,o]),!0},t=(a,s,o,l,c,h)=>{Co(o,l,c),a.w??=s.offsetWidth,a.on=h&&xe.z<1&&xe.x>-40&&xe.x<ri+40&&xe.y>0&&xe.y<In-110&&n(s,a.w+8,24),s.style.opacity=a.on?1:0,xe.z<1&&(a.sx=xe.x,a.sy=xe.y,s.style.transform=`translate(${(xe.x-a.w/2).toFixed(1)}px,${(xe.y-10).toFixed(1)}px)`)},e=K.d;for(const a of _a){const s=Math.hypot(Ce.x-a.x,Ce.z-a.z);t(a,a.el,a.x,a.y,a.z,e>a.lo*.8&&s<a.hi*1.3&&e<a.hi)}for(const a of rh){const s=a.g.members.find(o=>!o.animal).now;t(a,a.el,s.x,wr(s.x,s.z)+3+e*.012,s.z,a.g.state==="going"&&e>70&&e<(a.g.id?7e3:1500)&&Math.hypot(Ce.x-s.x,Ce.z-s.z)<Math.max(2200,a.g.id?9e3:0))}const i=Ze("#mark");let r=null;Ut?.p?.now&&!Ut.p.now.hide?r=[Ut.p.now.x,wr(Ut.p.now.x,Ut.p.now.z)+2.05*De(K.d/240,1,2.3)*(Ut.p.kind==="horse"||Ut.p.kind==="cart"?1.15:Ut.p.h||1),Ut.p.now.z]:Ut?.house&&(r=[Ut.house.x,Ne(Ut.house.x,Ut.house.z)+(Ut.house.v===We?14:7),Ut.house.z]),r&&Co(...r),i.style.opacity=r&&xe.z<1?1:0,r&&(i.style.transform=`translate(${xe.x-6}px,${xe.y-14}px) rotate(45deg)`)}const ei=new Pe(new ve,new On({transparent:!0,depthTest:!1,depthWrite:!1,uniforms:{w:{value:1},from:{value:0}},vertexShader:"attribute vec3 side; uniform float w; varying float s; void main(){ s = side.z; gl_Position = projectionMatrix*modelViewMatrix*vec4(position+vec3(side.x,0.,side.y)*w,1.); }",fragmentShader:"uniform float w,from; varying float s; void main(){ if (s < from || fract(s/(w*9.)) > .55) discard; gl_FragColor = vec4(1.,1.,1.,.8); }"}));ei.frustumCulled=!1;ei.renderOrder=5;Le.add(ei);let $l=null;function jx(){const n=li&&V.trip;if(ei.visible=!!n&&K.d>45,!n){$l=null;return}if($l!==n.path){$l=n.path;const t=[],e=[],i=[],r=n.path;r.forEach((s,o)=>{const l=r[Math.min(o+1,r.length-1)],c=r[Math.max(o-1,0)],h=Math.hypot(l[0]-c[0],l[1]-c[1])||1,u=-(l[1]-c[1])/h,d=(l[0]-c[0])/h,f=wr(s[0],s[1])+.4;if(t.push(s[0],f,s[1],s[0],f,s[1]),e.push(u,d,n.cum[o],-u,-d,n.cum[o]),o){const m=o*2;i.push(m-2,m,m-1,m,m+1,m-1)}});const a=new ve;a.setAttribute("position",new Nt(t,3)),a.setAttribute("side",new Nt(e,3)),a.setIndex(i),ei.geometry.dispose(),ei.geometry=a,ei.material.side=2}ei.material.uniforms.w.value=Math.max(.25,K.d*.0022),ei.material.uniforms.from.value=n.s}let Kl=0,Ga=0,wc=performance.now();function ch(n,t){const e=t??Math.min(.1,(n-wc)/1e3);wc=n,fd(e,Ro),os=li?dd(Ro):1;const i=os?1:0;if(_i+=e*i,$e.time.value+=e*i,li?pn=V.hour:pn+=e/zo,gd(),fr){const r=Math.abs(fr)<.002?fr:fr*(1-Math.exp(-e*13));fr-=r,Xd(Math.exp(r),...Od)}if(Xx(e),eh(e,os),(K.d<500||t!=null||Ga%2===0)&&ih(pn,_i),Gd(e),Hd(),qo.position.copy(Ce),K.d<750&&(!_s&&(!vc||Math.hypot(K.x-pr.value.x,K.z-pr.value.y)>60)&&(_s={x:K.x,z:K.z,n:0}),wd(K.d<420?3:1.5)),pr.value.w=De(pr.value.w+(K.d<620&&vc?e*2.5:K.d>900?-e*4:0),0,1),Mi.visible=K.d<120,Mi.visible){const r=Math.min(20,K.d*.5),a=K.x+Math.sin(K.az)*r*.2,s=K.z+Math.cos(K.az)*r*.2;Math.hypot(a-nh,s-Ld)>3&&!as&&Fd(a,s),Ud(1.5)}for(const r of aa){const a=Math.max(0,Math.hypot(Ce.x-r.x,Ce.y-r.y,Ce.z-r.z)-fo*.6),s=a<130?0:a<(As?620:1100)?1:2;r.on!==s&&(r.l.forEach((o,l)=>o.forEach(c=>c.visible=l===s)),r.on=s)}if(Pr.rotation.z=-_i*.7,rs.rotation.x=_i*.5,Cd.forEach((r,a)=>{const s=a*1.3+_i*.004,o=90+a*26;r.position.set(pe.x+Math.cos(s)*o,pe.y-.35+Math.sin(_i+a)*.04,pe.z+Math.sin(s)*o),r.rotation.set(0,-s,Math.sin(_i*.8+a)*.04)}),Pd.forEach((r,a)=>{const s=Wi,o=(pn*190*1.6+1500+a*2600)%5200/45+95,l=Math.floor(o)%(s.length-1),c=s[l],h=s[l+1],u=o%1;r.position.set(ye(c[0],h[0],u),0,ye(c[1],h[1],u)),r.position.y=Pi(r.position.x)+.25,r.rotation.y=Math.atan2(h[0]-c[0],h[1]-c[1]),r.visible=Math.abs(r.position.x)<2800&&Math.abs(r.position.x-600)>26}),K.d<2200)for(let r=0;r<40;r++){const a=r>>3,s=_i*(.12+r%5*.013)+r*1.9,o=[[-560,214],[560,-250],[-820,60],[1480,-720],[90,400]][a],l=14+r%8*6;ss.setMatrixAt(r,Cr(o[0]+Math.cos(s)*l,Ne(...o)+30+r%6*3+Math.sin(s*2)*2,o[1]+Math.sin(s)*l,-s,.55,1+Math.sin(_i*9+r)*4))}ss.visible=K.d<2200,ss.instanceMatrix.needsUpdate=!0,jx(),hn.render(Le,sn),qx(),Ga%30===0&&Md(),Ga++%12===0&&Zo("tick"),t==null&&(Kl=ye(Kl,e,.03),Ga%90===0&&Ga>200&&Kl>.03&&ra>1&&!Xi.size&&!ie&&(ra=Math.max(1,ra-.35),hn.setPixelRatio(ra),lh()))}$i.forEach(n=>Jc(n,pn));lh();va(1);cd({select:_n,redraw:()=>Zo(),speed:va,show:n=>{const t=_a.find(e=>e.name===n);_n(t)},follow:()=>{wn=Tn.members[0],ln=!0,ie=null;const n=wn.now,t=De(K.d,60,700);Jo({x:n.x,z:n.z,d:t,az:K.az},0),Ca("road")},begin:()=>{pn=V.hour,va(1),sh("road"),ie&&(ie.to.d=24)}});{const n=We;for(const t of aa)for(const e of t.l)for(const i of e)i.visible=!0,i.frustumCulled=!1;Object.assign(K,{x:n.x,z:n.z,d:90});for(const t of aa)t.on=-1;eh(.016,1),ih(9,0),Gd(.016),Hd(),_s={x:n.x,z:n.z,n:0},wd(1e4),Fd(n.x,n.z+200),Ud(1e4),Mi.visible=ei.visible=!0;for(const t of aa)for(const e of t.l)for(const i of e)i.visible=!0;Wv(),hn.shadowMap.needsUpdate=!0,hn.render(Le,sn);for(const t of aa)for(const e of t.l)for(const i of e)i.frustumCulled=!0,i.visible=!1;nh=1e9;for(const t of[..._a,...rh])t.w=t.el.offsetWidth}Object.assign(K,zd.valley(),{tilt:Bd.valley});Ca("valley");ch(wc,.016);window.valley={free(){ie=null,ln=!1},view:K,setView:sh,frame:ch,set hour(n){pn=n,V&&(V.hour=n)},Play:xx,drawPeople:ih,get hour(){return pn},setSpeed:va,gl:hn,select:_n,F:Sv,L:Xc,tap:Wd,shown:ur,scr:(n,t,e)=>(Co(n,t,e),[xe.x,xe.y]),get sel(){return Ut},get fly(){return ie}};Ze("#wait").classList.add("ready");let jd=!1;Object.defineProperty(window.valley,"hold",{set(n){jd=n}});(function n(t){requestAnimationFrame(n),t&&!jd&&ch(t)})();
