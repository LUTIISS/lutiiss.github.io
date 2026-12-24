(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,38362,a=>{var b=a.i(72018),c=a.i(80845);let d=`#version 300 es
precision mediump float;

layout(location = 0) in vec4 a_position;

uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform float u_imageAspectRatio;
uniform float u_originX;
uniform float u_originY;
uniform float u_worldWidth;
uniform float u_worldHeight;
uniform float u_fit;
uniform float u_scale;
uniform float u_rotation;
uniform float u_offsetX;
uniform float u_offsetY;

out vec2 v_objectUV;
out vec2 v_objectBoxSize;
out vec2 v_responsiveUV;
out vec2 v_responsiveBoxGivenSize;
out vec2 v_patternUV;
out vec2 v_patternBoxSize;
out vec2 v_imageUV;

vec3 getBoxSize(float boxRatio, vec2 givenBoxSize) {
  vec2 box = vec2(0.);
  // fit = none
  box.x = boxRatio * min(givenBoxSize.x / boxRatio, givenBoxSize.y);
  float noFitBoxWidth = box.x;
  if (u_fit == 1.) { // fit = contain
    box.x = boxRatio * min(u_resolution.x / boxRatio, u_resolution.y);
  } else if (u_fit == 2.) { // fit = cover
    box.x = boxRatio * max(u_resolution.x / boxRatio, u_resolution.y);
  }
  box.y = box.x / boxRatio;
  return vec3(box, noFitBoxWidth);
}

void main() {
  gl_Position = a_position;

  vec2 uv = gl_Position.xy * .5;
  vec2 boxOrigin = vec2(.5 - u_originX, u_originY - .5);
  vec2 givenBoxSize = vec2(u_worldWidth, u_worldHeight);
  givenBoxSize = max(givenBoxSize, vec2(1.)) * u_pixelRatio;
  float r = u_rotation * 3.14159265358979323846 / 180.;
  mat2 graphicRotation = mat2(cos(r), sin(r), -sin(r), cos(r));
  vec2 graphicOffset = vec2(-u_offsetX, u_offsetY);


  // ===================================================

  float fixedRatio = 1.;
  vec2 fixedRatioBoxGivenSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );

  v_objectBoxSize = getBoxSize(fixedRatio, fixedRatioBoxGivenSize).xy;
  vec2 objectWorldScale = u_resolution.xy / v_objectBoxSize;

  v_objectUV = uv;
  v_objectUV *= objectWorldScale;
  v_objectUV += boxOrigin * (objectWorldScale - 1.);
  v_objectUV += graphicOffset;
  v_objectUV /= u_scale;
  v_objectUV = graphicRotation * v_objectUV;

  // ===================================================

  v_responsiveBoxGivenSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );
  float responsiveRatio = v_responsiveBoxGivenSize.x / v_responsiveBoxGivenSize.y;
  vec2 responsiveBoxSize = getBoxSize(responsiveRatio, v_responsiveBoxGivenSize).xy;
  vec2 responsiveBoxScale = u_resolution.xy / responsiveBoxSize;

  #ifdef ADD_HELPERS
  v_responsiveHelperBox = uv;
  v_responsiveHelperBox *= responsiveBoxScale;
  v_responsiveHelperBox += boxOrigin * (responsiveBoxScale - 1.);
  #endif

  v_responsiveUV = uv;
  v_responsiveUV *= responsiveBoxScale;
  v_responsiveUV += boxOrigin * (responsiveBoxScale - 1.);
  v_responsiveUV += graphicOffset;
  v_responsiveUV /= u_scale;
  v_responsiveUV.x *= responsiveRatio;
  v_responsiveUV = graphicRotation * v_responsiveUV;
  v_responsiveUV.x /= responsiveRatio;

  // ===================================================

  float patternBoxRatio = givenBoxSize.x / givenBoxSize.y;
  vec2 patternBoxGivenSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );
  patternBoxRatio = patternBoxGivenSize.x / patternBoxGivenSize.y;

  vec3 boxSizeData = getBoxSize(patternBoxRatio, patternBoxGivenSize);
  v_patternBoxSize = boxSizeData.xy;
  float patternBoxNoFitBoxWidth = boxSizeData.z;
  vec2 patternBoxScale = u_resolution.xy / v_patternBoxSize;

  v_patternUV = uv;
  v_patternUV += graphicOffset / patternBoxScale;
  v_patternUV += boxOrigin;
  v_patternUV -= boxOrigin / patternBoxScale;
  v_patternUV *= u_resolution.xy;
  v_patternUV /= u_pixelRatio;
  if (u_fit > 0.) {
    v_patternUV *= (patternBoxNoFitBoxWidth / v_patternBoxSize.x);
  }
  v_patternUV /= u_scale;
  v_patternUV = graphicRotation * v_patternUV;
  v_patternUV += boxOrigin / patternBoxScale;
  v_patternUV -= boxOrigin;
  // x100 is a default multiplier between vertex and fragmant shaders
  // we use it to avoid UV presision issues
  v_patternUV *= .01;

  // ===================================================

  vec2 imageBoxSize;
  if (u_fit == 1.) { // contain
    imageBoxSize.x = min(u_resolution.x / u_imageAspectRatio, u_resolution.y) * u_imageAspectRatio;
  } else if (u_fit == 2.) { // cover
    imageBoxSize.x = max(u_resolution.x / u_imageAspectRatio, u_resolution.y) * u_imageAspectRatio;
  } else {
    imageBoxSize.x = min(10.0, 10.0 / u_imageAspectRatio * u_imageAspectRatio);
  }
  imageBoxSize.y = imageBoxSize.x / u_imageAspectRatio;
  vec2 imageBoxScale = u_resolution.xy / imageBoxSize;

  v_imageUV = uv;
  v_imageUV *= imageBoxScale;
  v_imageUV += boxOrigin * (imageBoxScale - 1.);
  v_imageUV += graphicOffset;
  v_imageUV /= u_scale;
  v_imageUV.x *= u_imageAspectRatio;
  v_imageUV = graphicRotation * v_imageUV;
  v_imageUV.x /= u_imageAspectRatio;

  v_imageUV += .5;
  v_imageUV.y = 1. - v_imageUV.y;
}`,e=8294400;class f{parentElement;canvasElement;gl;program=null;uniformLocations={};fragmentShader;rafId=null;lastRenderTime=0;currentFrame=0;speed=0;currentSpeed=0;providedUniforms;mipmaps=[];hasBeenDisposed=!1;resolutionChanged=!0;textures=new Map;minPixelRatio;maxPixelCount;isSafari=(function(){let a=navigator.userAgent.toLowerCase();return a.includes("safari")&&!a.includes("chrome")&&!a.includes("android")})();uniformCache={};textureUnitMap=new Map;ownerDocument;constructor(a,b,c,d,f=0,g=0,i=2,j=e,k=[]){if(a?.nodeType===1)this.parentElement=a;else throw Error("Paper Shaders: parent element must be an HTMLElement");if(this.ownerDocument=a.ownerDocument,!this.ownerDocument.querySelector("style[data-paper-shader]")){let a=this.ownerDocument.createElement("style");a.innerHTML=h,a.setAttribute("data-paper-shader",""),this.ownerDocument.head.prepend(a)}let l=this.ownerDocument.createElement("canvas");this.canvasElement=l,this.parentElement.prepend(l),this.fragmentShader=b,this.providedUniforms=c,this.mipmaps=k,this.currentFrame=g,this.minPixelRatio=i,this.maxPixelCount=j;let m=l.getContext("webgl2",{antialias:!1,depth:!1,stencil:!1,...d});if(!m)throw Error("Paper Shaders: WebGL is not supported in this browser");this.gl=m,this.gl.pixelStorei(this.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),this.initProgram(),this.setupPositionAttribute(),this.setupUniforms(),this.setUniformValues(this.providedUniforms),this.setupResizeObserver(),visualViewport?.addEventListener("resize",this.handleVisualViewportChange),this.setupIntersectionObserver(),this.setSpeed(f),this.parentElement.setAttribute("data-paper-shader",""),this.parentElement.paperShaderMount=this,this.ownerDocument.addEventListener("visibilitychange",this.handleDocumentVisibilityChange)}initProgram=()=>{let a=function(a,b,c){let d=a.getShaderPrecisionFormat(a.FRAGMENT_SHADER,a.MEDIUM_FLOAT),e=d?d.precision:null;e&&e<23&&(b=b.replace(/precision\s+(lowp|mediump)\s+float;/g,"precision highp float;"),c=c.replace(/precision\s+(lowp|mediump)\s+float/g,"precision highp float").replace(/\b(uniform|varying|attribute)\s+(lowp|mediump)\s+(\w+)/g,"$1 highp $3"));let f=g(a,a.VERTEX_SHADER,b),h=g(a,a.FRAGMENT_SHADER,c);if(!f||!h)return null;let i=a.createProgram();return i?(a.attachShader(i,f),a.attachShader(i,h),a.linkProgram(i),a.getProgramParameter(i,a.LINK_STATUS))?(a.detachShader(i,f),a.detachShader(i,h),a.deleteShader(f),a.deleteShader(h),i):(console.error("Unable to initialize the shader program: "+a.getProgramInfoLog(i)),a.deleteProgram(i),a.deleteShader(f),a.deleteShader(h),null):null}(this.gl,d,this.fragmentShader);a&&(this.program=a,this.gl.useProgram(a))};setupPositionAttribute=()=>{let a=this.gl.getAttribLocation(this.program,"a_position"),b=this.gl.createBuffer();this.gl.bindBuffer(this.gl.ARRAY_BUFFER,b),this.gl.bufferData(this.gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),this.gl.STATIC_DRAW),this.gl.enableVertexAttribArray(a),this.gl.vertexAttribPointer(a,2,this.gl.FLOAT,!1,0,0)};setupUniforms=()=>{let a={u_time:this.gl.getUniformLocation(this.program,"u_time"),u_pixelRatio:this.gl.getUniformLocation(this.program,"u_pixelRatio"),u_resolution:this.gl.getUniformLocation(this.program,"u_resolution")};Object.entries(this.providedUniforms).forEach(([b,c])=>{if(a[b]=this.gl.getUniformLocation(this.program,b),c instanceof HTMLImageElement){let c=`${b}AspectRatio`;a[c]=this.gl.getUniformLocation(this.program,c)}}),this.uniformLocations=a};renderScale=1;parentWidth=0;parentHeight=0;parentDevicePixelWidth=0;parentDevicePixelHeight=0;devicePixelsSupported=!1;intersectionObserver=null;isInViewport=!0;resizeObserver=null;setupResizeObserver=()=>{this.resizeObserver=new ResizeObserver(([a])=>{if(a?.borderBoxSize[0]){let b=a.devicePixelContentBoxSize?.[0];void 0!==b&&(this.devicePixelsSupported=!0,this.parentDevicePixelWidth=b.inlineSize,this.parentDevicePixelHeight=b.blockSize),this.parentWidth=a.borderBoxSize[0].inlineSize,this.parentHeight=a.borderBoxSize[0].blockSize}this.handleResize()}),this.resizeObserver.observe(this.canvasElement)};setupIntersectionObserver=()=>{let a=this.ownerDocument.defaultView;a?.IntersectionObserver&&(this.intersectionObserver=new a.IntersectionObserver(([a])=>{this.isInViewport=a?.isIntersecting??!0,this.updateCurrentSpeed()}),this.intersectionObserver.observe(this.parentElement))};handleVisualViewportChange=()=>{this.resizeObserver?.disconnect(),this.setupResizeObserver()};handleResize=()=>{let a=0,b=0,c=Math.max(1,window.devicePixelRatio),d=visualViewport?.scale??1;if(this.devicePixelsSupported){let e=Math.max(1,this.minPixelRatio/c);a=this.parentDevicePixelWidth*e*d,b=this.parentDevicePixelHeight*e*d}else{var e;let f,g,h=Math.max(c,this.minPixelRatio)*d;this.isSafari&&(h*=Math.max(1,(e=this.ownerDocument,(g=Math.round(100*(f=outerWidth/((visualViewport?.scale??1)*(visualViewport?.width??window.innerWidth)+(window.innerWidth-e.documentElement.clientWidth)))))%5==0?g/100:33===g?1/3:67===g?2/3:133===g?4/3:f))),a=Math.round(this.parentWidth)*h,b=Math.round(this.parentHeight)*h}let f=Math.min(1,Math.sqrt(this.maxPixelCount)/Math.sqrt(a*b)),g=Math.round(a*f),h=Math.round(b*f),i=g/Math.round(this.parentWidth);(this.canvasElement.width!==g||this.canvasElement.height!==h||this.renderScale!==i)&&(this.renderScale=i,this.canvasElement.width=g,this.canvasElement.height=h,this.resolutionChanged=!0,this.gl.viewport(0,0,this.gl.canvas.width,this.gl.canvas.height),this.render(performance.now()))};render=a=>{if(this.hasBeenDisposed)return;if(null===this.program)return void console.warn("Tried to render before program or gl was initialized");let b=a-this.lastRenderTime;this.lastRenderTime=a,0!==this.currentSpeed&&(this.currentFrame+=b*this.currentSpeed),this.gl.clear(this.gl.COLOR_BUFFER_BIT),this.gl.uniform1f(this.uniformLocations.u_time,.001*this.currentFrame),this.resolutionChanged&&(this.gl.uniform2f(this.uniformLocations.u_resolution,this.gl.canvas.width,this.gl.canvas.height),this.gl.uniform1f(this.uniformLocations.u_pixelRatio,this.renderScale),this.resolutionChanged=!1),this.gl.drawArrays(this.gl.TRIANGLES,0,6),0!==this.currentSpeed?this.requestRender():this.rafId=null};requestRender=()=>{null!==this.rafId&&cancelAnimationFrame(this.rafId),this.rafId=requestAnimationFrame(this.render)};setTextureUniform=(a,b)=>{if(!b.complete||0===b.naturalWidth)throw Error(`Paper Shaders: image for uniform ${a} must be fully loaded`);let{texture:c,textureUnit:d}=this.createTexture(a);this.gl.texImage2D(this.gl.TEXTURE_2D,0,this.gl.RGBA,this.gl.RGBA,this.gl.UNSIGNED_BYTE,b),this.mipmaps.includes(a)&&(this.gl.generateMipmap(this.gl.TEXTURE_2D),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MIN_FILTER,this.gl.LINEAR_MIPMAP_LINEAR));let e=this.gl.getError();if(e!==this.gl.NO_ERROR||null===c)return void console.error("Paper Shaders: WebGL error when uploading texture:",e);this.textures.set(a,c);let f=this.uniformLocations[a];if(f){this.gl.uniform1i(f,d);let c=`${a}AspectRatio`,e=this.uniformLocations[c];if(e){let a=b.naturalWidth/b.naturalHeight;this.gl.uniform1f(e,a)}}};createTexture=a=>{let b=this.textures.get(a);b&&this.gl.deleteTexture(b),this.textureUnitMap.has(a)||this.textureUnitMap.set(a,this.textureUnitMap.size);let c=this.textureUnitMap.get(a);this.gl.activeTexture(this.gl.TEXTURE0+c);let d=this.gl.createTexture();return this.gl.bindTexture(this.gl.TEXTURE_2D,d),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_WRAP_S,this.gl.CLAMP_TO_EDGE),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_WRAP_T,this.gl.CLAMP_TO_EDGE),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MIN_FILTER,this.gl.LINEAR),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MAG_FILTER,this.gl.LINEAR),{texture:d,textureUnit:c}};areUniformValuesEqual=(a,b)=>a===b||!!(Array.isArray(a)&&Array.isArray(b))&&a.length===b.length&&a.every((a,c)=>this.areUniformValuesEqual(a,b[c]));setUniformValues=a=>{Object.entries(a).forEach(([a,b])=>{let c=b;if(b instanceof HTMLImageElement&&(c=`${b.src.slice(0,200)}|${b.naturalWidth}x${b.naturalHeight}`),this.areUniformValuesEqual(this.uniformCache[a],c))return;this.uniformCache[a]=c;let d=this.uniformLocations[a];if(!d)return void console.warn(`Uniform location for ${a} not found`);if(b instanceof HTMLImageElement)this.setTextureUniform(a,b);else if(Array.isArray(b)){let c=null,e=null;if(void 0!==b[0]&&Array.isArray(b[0])){let d=b[0].length;if(!b.every(a=>a.length===d))return void console.warn(`All child arrays must be the same length for ${a}`);c=b.flat(),e=d}else e=(c=b).length;switch(e){case 2:this.gl.uniform2fv(d,c);break;case 3:this.gl.uniform3fv(d,c);break;case 4:this.gl.uniform4fv(d,c);break;case 9:this.gl.uniformMatrix3fv(d,!1,c);break;case 16:this.gl.uniformMatrix4fv(d,!1,c);break;default:console.warn(`Unsupported uniform array length: ${e}`)}}else"number"==typeof b?this.gl.uniform1f(d,b):"boolean"==typeof b?this.gl.uniform1i(d,+!!b):console.warn(`Unsupported uniform type for ${a}: ${typeof b}`)})};getCurrentFrame=()=>this.currentFrame;setFrame=a=>{this.currentFrame=a,this.lastRenderTime=performance.now(),this.renderUnlessAnimating()};setSpeed=(a=1)=>{this.speed=a,this.updateCurrentSpeed()};updateCurrentSpeed=()=>{this.setCurrentSpeed(this.ownerDocument.hidden||!this.isInViewport?0:this.speed)};setCurrentSpeed=a=>{this.currentSpeed=a,null===this.rafId&&0!==a&&(this.lastRenderTime=performance.now(),this.rafId=requestAnimationFrame(this.render)),null!==this.rafId&&0===a&&(cancelAnimationFrame(this.rafId),this.rafId=null)};setMaxPixelCount=(a=e)=>{this.maxPixelCount=a,this.handleResize()};setMinPixelRatio=(a=2)=>{this.minPixelRatio=a,this.handleResize()};setUniforms=a=>{this.setUniformValues(a),this.providedUniforms={...this.providedUniforms,...a},this.renderUnlessAnimating()};renderUnlessAnimating=()=>{null===this.rafId&&this.render(performance.now())};handleDocumentVisibilityChange=()=>{this.updateCurrentSpeed()};dispose=()=>{this.hasBeenDisposed=!0,null!==this.rafId&&(cancelAnimationFrame(this.rafId),this.rafId=null),this.gl&&this.program&&(this.textures.forEach(a=>{this.gl.deleteTexture(a)}),this.textures.clear(),this.gl.deleteProgram(this.program),this.program=null,this.gl.bindBuffer(this.gl.ARRAY_BUFFER,null),this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER,null),this.gl.bindRenderbuffer(this.gl.RENDERBUFFER,null),this.gl.bindFramebuffer(this.gl.FRAMEBUFFER,null),this.gl.getError()),this.gl.getExtension("WEBGL_lose_context")?.loseContext(),this.resizeObserver&&(this.resizeObserver.disconnect(),this.resizeObserver=null),this.intersectionObserver&&(this.intersectionObserver.disconnect(),this.intersectionObserver=null),visualViewport?.removeEventListener("resize",this.handleVisualViewportChange),this.ownerDocument.removeEventListener("visibilitychange",this.handleDocumentVisibilityChange),this.uniformLocations={},this.canvasElement.remove(),delete this.parentElement.paperShaderMount}}function g(a,b,c){let d=a.createShader(b);return d?(a.shaderSource(d,c),a.compileShader(d),a.getShaderParameter(d,a.COMPILE_STATUS))?d:(console.error("An error occurred compiling the shaders: "+a.getShaderInfoLog(d)),a.deleteShader(d),null):null}let h=`@layer paper-shaders {
  :where([data-paper-shader]) {
    isolation: isolate;
    position: relative;

    & > canvas {
      contain: strict;
      display: block;
      position: absolute;
      inset: 0;
      z-index: -1;
      width: 100%;
      height: 100%;
      border-radius: inherit;
      corner-shape: inherit;
    }
  }
}`;function i(a){if(a.naturalWidth<1024&&a.naturalHeight<1024){if(a.naturalWidth<1||a.naturalHeight<1)return;let b=a.naturalWidth/a.naturalHeight;a.width=Math.round(b>1?1024*b:1024),a.height=Math.round(b>1?1024:1024/b)}}async function j(a){let b={},c=[];return Object.entries(a).forEach(([a,d])=>{if("string"==typeof d){let e=d||"data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";if(!(a=>{try{if(a.startsWith("/"))return!0;return new URL(a),!0}catch{return!1}})(e))return void console.warn(`Uniform "${a}" has invalid URL "${e}". Skipping image loading.`);let f=new Promise((c,d)=>{let f=new Image;(a=>{try{if(a.startsWith("/"))return!1;return new URL(a,window.location.origin).origin!==window.location.origin}catch{return!1}})(e)&&(f.crossOrigin="anonymous"),f.onload=()=>{i(f),b[a]=f,c()},f.onerror=()=>{console.error(`Could not set uniforms. Failed to load image at ${e}`),d()},f.src=e});c.push(f)}else if(d instanceof HTMLImageElement){let e=d.decode().then(()=>{i(d),b[a]=d});c.push(e)}else b[a]=d}),await Promise.all(c),b}let k=(0,c.forwardRef)(function({fragmentShader:a,uniforms:d,webGlContextAttributes:e,speed:g=0,frame:h=0,width:i,height:k,minPixelRatio:l,maxPixelCount:m,mipmaps:n,style:o,...p},q){var r;let s,t,[u,v]=(0,c.useState)(!1),w=(0,c.useRef)(null),x=(0,c.useRef)(null),y=(0,c.useRef)(e);(0,c.useEffect)(()=>((async()=>{let b=await j(d);w.current&&!x.current&&(x.current=new f(w.current,a,b,y.current,g,h,l,m,n),v(!0))})(),()=>{x.current?.dispose(),x.current=null}),[a]),(0,c.useEffect)(()=>{let a=!1;return(async()=>{let b=await j(d);a||x.current?.setUniforms(b)})(),()=>{a=!0}},[d,u]),(0,c.useEffect)(()=>{x.current?.setSpeed(g)},[g,u]),(0,c.useEffect)(()=>{x.current?.setMaxPixelCount(m)},[m,u]),(0,c.useEffect)(()=>{x.current?.setMinPixelRatio(l)},[l,u]),(0,c.useEffect)(()=>{x.current?.setFrame(h)},[h,u]);let z=(r=[w,q],s=c.useRef(void 0),t=c.useCallback(a=>{let b=r.map(b=>{if(null!=b){if("function"==typeof b){let c=b(a);return"function"==typeof c?c:()=>{b(null)}}return b.current=a,()=>{b.current=null}}});return()=>{b.forEach(a=>a?.())}},r),c.useMemo(()=>r.every(a=>null==a)?null:a=>{s.current&&(s.current(),s.current=void 0),null!=a&&(s.current=t(a))},r));return(0,b.jsx)("div",{ref:z,style:void 0!==i||void 0!==k?{width:"string"==typeof i&&!1===isNaN(+i)?+i:i,height:"string"==typeof k&&!1===isNaN(+k)?+k:k,...o}:o,...p})});function l(a){if(Array.isArray(a))return 4===a.length?a:3===a.length?[...a,1]:n;if("string"!=typeof a)return n;let b,c,d,e=1;if(a.startsWith("#")){var f;(3===(f=(f=a).replace(/^#/,"")).length||4===f.length)&&(f=f.split("").map(a=>a+a).join("")),6===f.length&&(f+="ff"),[b,c,d,e]=/^[0-9a-f]{8}$/i.test(f)?[parseInt(f.slice(0,2),16)/255,parseInt(f.slice(2,4),16)/255,parseInt(f.slice(4,6),16)/255,parseInt(f.slice(6,8),16)/255]:(console.warn("Invalid hex color"),n)}else if(a.startsWith("rgb")){let f,g=(f=a.match(/^rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([0-9.]+))?\s*\)$/i))?[parseInt(f[1]??"0")/255,parseInt(f[2]??"0")/255,parseInt(f[3]??"0")/255,void 0===f[4]?1:parseFloat(f[4])]:null;if(null===g)return n;[b,c,d,e]=g}else{let f;if(!a.startsWith("hsl"))return console.error("Unsupported color format",a),n;let g=(f=a.match(/^hsla?\s*\(\s*(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%\s*(?:,\s*([0-9.]+))?\s*\)$/i))?[parseInt(f[1]??"0"),parseInt(f[2]??"0"),parseInt(f[3]??"0"),void 0===f[4]?1:parseFloat(f[4])]:null;if(null===g)return n;[b,c,d,e]=function(a){let b,c,d,[e,f,g,h]=a,i=e/360,j=f/100,k=g/100;if(0===f)b=c=d=k;else{let a=(a,b,c)=>(c<0&&(c+=1),c>1&&(c-=1),c<1/6)?a+(b-a)*6*c:c<.5?b:c<2/3?a+(b-a)*(2/3-c)*6:a,e=k<.5?k*(1+j):k+j-k*j,f=2*k-e;b=a(f,e,i+1/3),c=a(f,e,i),d=a(f,e,i-1/3)}return[b,c,d,h]}(g)}return[m(b,0,1),m(c,0,1),m(d,0,1),m(e,0,1)]}k.displayName="ShaderMount";let m=(a,b,c)=>Math.min(Math.max(a,b),c),n=[.5,.5,.5,1],o=`
#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846
`,p=`
  float hash11(float p) {
    p = fract(p * 0.3183099) + 0.1;
    p *= p + 19.19;
    return fract(p * p);
  }
`,q=`
  float hash21(vec2 p) {
    p = fract(p * vec2(0.3183099, 0.3678794)) + 0.1;
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
  }
`,r=`
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
    -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
    + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy),
      dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
`,s=`#version 300 es
precision mediump float;

uniform float u_time;

uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform float u_originX;
uniform float u_originY;
uniform float u_worldWidth;
uniform float u_worldHeight;
uniform float u_fit;
uniform float u_scale;
uniform float u_rotation;
uniform float u_offsetX;
uniform float u_offsetY;

uniform float u_pxSize;
uniform vec4 u_colorBack;
uniform vec4 u_colorFront;
uniform float u_shape;
uniform float u_type;

out vec4 fragColor;

${r}
${o}
${p}
${q}

float getSimplexNoise(vec2 uv, float t) {
  float noise = .5 * snoise(uv - vec2(0., .3 * t));
  noise += .5 * snoise(2. * uv + vec2(0., .32 * t));

  return noise;
}

const int bayer2x2[4] = int[4](0, 2, 3, 1);
const int bayer4x4[16] = int[16](
0, 8, 2, 10,
12, 4, 14, 6,
3, 11, 1, 9,
15, 7, 13, 5
);

const int bayer8x8[64] = int[64](
0, 32, 8, 40, 2, 34, 10, 42,
48, 16, 56, 24, 50, 18, 58, 26,
12, 44, 4, 36, 14, 46, 6, 38,
60, 28, 52, 20, 62, 30, 54, 22,
3, 35, 11, 43, 1, 33, 9, 41,
51, 19, 59, 27, 49, 17, 57, 25,
15, 47, 7, 39, 13, 45, 5, 37,
63, 31, 55, 23, 61, 29, 53, 21
);

float getBayerValue(vec2 uv, int size) {
  ivec2 pos = ivec2(fract(uv / float(size)) * float(size));
  int index = pos.y * size + pos.x;

  if (size == 2) {
    return float(bayer2x2[index]) / 4.0;
  } else if (size == 4) {
    return float(bayer4x4[index]) / 16.0;
  } else if (size == 8) {
    return float(bayer8x8[index]) / 64.0;
  }
  return 0.0;
}


void main() {
  float t = .5 * u_time;

  float pxSize = u_pxSize * u_pixelRatio;
  vec2 pxSizeUV = gl_FragCoord.xy - .5 * u_resolution;
  pxSizeUV /= pxSize;
  vec2 canvasPixelizedUV = (floor(pxSizeUV) + .5) * pxSize;
  vec2 normalizedUV = canvasPixelizedUV / u_resolution;

  vec2 ditheringNoiseUV = canvasPixelizedUV;
  vec2 shapeUV = normalizedUV;

  vec2 boxOrigin = vec2(.5 - u_originX, u_originY - .5);
  vec2 givenBoxSize = vec2(u_worldWidth, u_worldHeight);
  givenBoxSize = max(givenBoxSize, vec2(1.)) * u_pixelRatio;
  float r = u_rotation * PI / 180.;
  mat2 graphicRotation = mat2(cos(r), sin(r), -sin(r), cos(r));
  vec2 graphicOffset = vec2(-u_offsetX, u_offsetY);

  float patternBoxRatio = givenBoxSize.x / givenBoxSize.y;
  vec2 boxSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );
  
  if (u_shape > 3.5) {
    vec2 objectBoxSize = vec2(0.);
    // fit = none
    objectBoxSize.x = min(boxSize.x, boxSize.y);
    if (u_fit == 1.) { // fit = contain
      objectBoxSize.x = min(u_resolution.x, u_resolution.y);
    } else if (u_fit == 2.) { // fit = cover
      objectBoxSize.x = max(u_resolution.x, u_resolution.y);
    }
    objectBoxSize.y = objectBoxSize.x;
    vec2 objectWorldScale = u_resolution.xy / objectBoxSize;

    shapeUV *= objectWorldScale;
    shapeUV += boxOrigin * (objectWorldScale - 1.);
    shapeUV += vec2(-u_offsetX, u_offsetY);
    shapeUV /= u_scale;
    shapeUV = graphicRotation * shapeUV;
  } else {
    vec2 patternBoxSize = vec2(0.);
    // fit = none
    patternBoxSize.x = patternBoxRatio * min(boxSize.x / patternBoxRatio, boxSize.y);
    float patternWorldNoFitBoxWidth = patternBoxSize.x;
    if (u_fit == 1.) { // fit = contain
      patternBoxSize.x = patternBoxRatio * min(u_resolution.x / patternBoxRatio, u_resolution.y);
    } else if (u_fit == 2.) { // fit = cover
      patternBoxSize.x = patternBoxRatio * max(u_resolution.x / patternBoxRatio, u_resolution.y);
    }
    patternBoxSize.y = patternBoxSize.x / patternBoxRatio;
    vec2 patternWorldScale = u_resolution.xy / patternBoxSize;

    shapeUV += vec2(-u_offsetX, u_offsetY) / patternWorldScale;
    shapeUV += boxOrigin;
    shapeUV -= boxOrigin / patternWorldScale;
    shapeUV *= u_resolution.xy;
    shapeUV /= u_pixelRatio;
    if (u_fit > 0.) {
      shapeUV *= (patternWorldNoFitBoxWidth / patternBoxSize.x);
    }
    shapeUV /= u_scale;
    shapeUV = graphicRotation * shapeUV;
    shapeUV += boxOrigin / patternWorldScale;
    shapeUV -= boxOrigin;
    shapeUV += .5;
  }

  float shape = 0.;
  if (u_shape < 1.5) {
    // Simplex noise
    shapeUV *= .001;

    shape = 0.5 + 0.5 * getSimplexNoise(shapeUV, t);
    shape = smoothstep(0.3, 0.9, shape);

  } else if (u_shape < 2.5) {
    // Warp
    shapeUV *= .003;

    for (float i = 1.0; i < 6.0; i++) {
      shapeUV.x += 0.6 / i * cos(i * 2.5 * shapeUV.y + t);
      shapeUV.y += 0.6 / i * cos(i * 1.5 * shapeUV.x + t);
    }

    shape = .15 / max(0.001, abs(sin(t - shapeUV.y - shapeUV.x)));
    shape = smoothstep(0.02, 1., shape);

  } else if (u_shape < 3.5) {
    // Dots
    shapeUV *= .05;

    float stripeIdx = floor(2. * shapeUV.x / TWO_PI);
    float rand = hash11(stripeIdx * 10.);
    rand = sign(rand - .5) * pow(.1 + abs(rand), .4);
    shape = sin(shapeUV.x) * cos(shapeUV.y - 5. * rand * t);
    shape = pow(abs(shape), 6.);

  } else if (u_shape < 4.5) {
    // Sine wave
    shapeUV *= 4.;

    float wave = cos(.5 * shapeUV.x - 2. * t) * sin(1.5 * shapeUV.x + t) * (.75 + .25 * cos(3. * t));
    shape = 1. - smoothstep(-1., 1., shapeUV.y + wave);

  } else if (u_shape < 5.5) {
    // Ripple

    float dist = length(shapeUV);
    float waves = sin(pow(dist, 1.7) * 7. - 3. * t) * .5 + .5;
    shape = waves;

  } else if (u_shape < 6.5) {
    // Swirl

    float l = length(shapeUV);
    float angle = 6. * atan(shapeUV.y, shapeUV.x) + 4. * t;
    float twist = 1.2;
    float offset = 1. / pow(max(l, 1e-6), twist) + angle / TWO_PI;
    float mid = smoothstep(0., 1., pow(l, twist));
    shape = mix(0., fract(offset), mid);

  } else {
    // Sphere
    shapeUV *= 2.;

    float d = 1. - pow(length(shapeUV), 2.);
    vec3 pos = vec3(shapeUV, sqrt(max(0., d)));
    vec3 lightPos = normalize(vec3(cos(1.5 * t), .8, sin(1.25 * t)));
    shape = .5 + .5 * dot(lightPos, pos);
    shape *= step(0., d);
  }


  int type = int(floor(u_type));
  float dithering = 0.0;

  switch (type) {
    case 1: {
      dithering = step(hash21(ditheringNoiseUV), shape);
    } break;
    case 2:
    dithering = getBayerValue(pxSizeUV, 2);
    break;
    case 3:
    dithering = getBayerValue(pxSizeUV, 4);
    break;
    default :
    dithering = getBayerValue(pxSizeUV, 8);
    break;
  }

  dithering -= .5;
  float res = step(.5, shape + dithering);

  vec3 fgColor = u_colorFront.rgb * u_colorFront.a;
  float fgOpacity = u_colorFront.a;
  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  float bgOpacity = u_colorBack.a;

  vec3 color = fgColor * res;
  float opacity = fgOpacity * res;

  color += bgColor * (1. - opacity);
  opacity += bgOpacity * (1. - opacity);

  fragColor = vec4(color, opacity);
}
`,t={simplex:1,warp:2,dots:3,wave:4,ripple:5,swirl:6,sphere:7},u={random:1,"2x2":2,"4x4":3,"8x8":4},v={fit:"none",scale:1,rotation:0,offsetX:0,offsetY:0,originX:.5,originY:.5,worldWidth:0,worldHeight:0},w={none:0,contain:1,cover:2},x={name:"Default",params:{...v,speed:1,frame:0,scale:.6,colorBack:"#000000",colorFront:"#00b2ff",shape:"sphere",type:"4x4",size:2}},y=(0,c.memo)(function({speed:a=x.params.speed,frame:c=x.params.frame,colorBack:d=x.params.colorBack,colorFront:e=x.params.colorFront,shape:f=x.params.shape,type:g=x.params.type,pxSize:h,size:i=void 0===h?x.params.size:h,fit:j=x.params.fit,scale:m=x.params.scale,rotation:n=x.params.rotation,originX:o=x.params.originX,originY:p=x.params.originY,offsetX:q=x.params.offsetX,offsetY:r=x.params.offsetY,worldWidth:v=x.params.worldWidth,worldHeight:y=x.params.worldHeight,...z}){let A={u_colorBack:l(d),u_colorFront:l(e),u_shape:t[f],u_type:u[g],u_pxSize:i,u_fit:w[j],u_scale:m,u_rotation:n,u_offsetX:q,u_offsetY:r,u_originX:o,u_originY:p,u_worldWidth:v,u_worldHeight:y};return(0,b.jsx)(k,{...z,speed:a,frame:c,fragmentShader:s,uniforms:A})});var z=a.i(45060),A=a.i(57509),B=a.i(3409);let C=(a,b,c)=>Math.min(c,Math.max(b,a));a.s(["DitherArt",0,function({shape:a="sphere",type:d="4x4",size:e=2,front:f,back:g,surface:h="paper",scale:i=.62,speed:j=1,interactive:k=!1,id:l,className:m}){let n=(0,c.useRef)(null),o=(0,A.c)(),p=(0,B.T)(B.h),q=(0,B.T)(B.k),[r,s]=(0,c.useState)(!1),[t,u]=(0,c.useState)(!1),[v,w]=(0,c.useState)({x:0,y:0,near:0}),x=k&&q&&!p;(0,c.useEffect)(()=>{let a=n.current;if(!a)return;let b=new IntersectionObserver(([a])=>{u(a.isIntersecting),a.isIntersecting&&s(!0)},{rootMargin:"300px"});return b.observe(a),()=>b.disconnect()},[]),(0,c.useEffect)(()=>{if(!x||!t)return;let a=0,b=b=>{cancelAnimationFrame(a),a=requestAnimationFrame(()=>{let a=n.current;if(!a)return;let c=a.getBoundingClientRect(),d=c.left+c.width/2,e=c.top+c.height/2,f=Math.hypot(b.clientX-d,b.clientY-e);w({x:C((b.clientX-d)/(window.innerWidth/2),-1,1),y:C((b.clientY-e)/(window.innerHeight/2),-1,1),near:C(1-f/Math.max(c.width,c.height),0,1)})})};return window.addEventListener("pointermove",b,{passive:!0}),()=>{cancelAnimationFrame(a),window.removeEventListener("pointermove",b)}},[x,t]);let D=x?v:{x:0,y:0,near:0};return(0,b.jsx)("div",{ref:n,id:l,"aria-hidden":"true",className:(0,z.f)("pointer-events-none",m),children:r?(0,b.jsx)(y,{style:{width:"100%",height:"100%"},colorBack:g??("dim"===h?o.paperDim:o.paper),colorFront:f??o.ink,shape:a,type:d,size:Math.round(e+3*D.near),scale:i,offsetX:.06*D.x,offsetY:-(.06*D.y),speed:t&&!p?j:0}):null})}],38362)},14003,a=>{var b=a.i(72018),c=a.i(80845),d=a.i(3409),e=a.i(46883);let f={condor:{name:"Condor",tail:{size:[409.3,362.9],a:[382.9,312.1]},wings:{size:[863.6,443.6],a:[382.9,167.1],b:[835.2,387.8]},nose:{size:[225,200],b:[27.9,55]}},norse:{name:"Norse",tail:{size:[364.3,306.4],a:[337.9,255.7]},wings:{size:[814.3,486.4],a:[405.7,215],b:[786.5,401.5]},nose:{size:[186.4,176.4],b:[27.9,55]}},allegiant:{name:"Allegiant",tail:{size:[289.3,304.3],a:[262.9,253.6]},wings:{size:[674.3,467.1],a:[224.3,176.4],b:[646.3,382.2]},nose:{size:[135,147.9],b:[27.9,69.3]}},edelweiss:{name:"Edelweiss",tail:{size:[331.4,301.4],a:[305,250.7]},wings:{size:[882.1,427.1],a:[484.3,185],b:[853,364.2]},nose:{size:[159.3,173.6],b:[27.9,55]}},etihad:{name:"Etihad",tail:{size:[457.1,357.9],a:[430.7,307.1]},wings:{size:[943.6,588.6],a:[444.3,289.3],b:[914.8,518.6]},nose:{size:[231.4,192.9],b:[27.9,55]}},airbaltic:{name:"airBaltic",tail:{size:[341.4,302.1],a:[315,251.4]},wings:{size:[738.6,485],a:[332.9,208.6],b:[710.6,392.8]},nose:{size:[172.9,175],b:[27.9,55]}},northwest:{name:"Northwest",tail:{size:[397.1,353.6],a:[370.7,302.9]},wings:{size:[808.6,395.7],a:[338.6,123.6],b:[780.2,339.6]},nose:{size:[214.3,198.6],b:[27.9,55]}},swiss:{name:"SWISS",tail:{size:[395,335],a:[368.6,284.3]},wings:{size:[884.3,475.7],a:[418.6,205.7],b:[855.2,418.4]},nose:{size:[206.4,172.1],b:[27.9,55]}},christmas:{name:"Condor Christmas",tail:{size:[427.1,365],a:[400.7,314.3]},wings:{size:[885,532.1],a:[360,233.6],b:[856.6,476]},nose:{size:[245.7,199.3],b:[27.9,55]}},american:{name:"American",tail:{size:[379.3,308.6],a:[352.9,257.9]},wings:{size:[827.1,550.7],a:[395.7,264.3],b:[798.8,460.3]},nose:{size:[192.1,172.1],b:[27.9,55]}}},g=["tail","wings","nose"],h={tail:["allegiant","swiss","condor","etihad","airbaltic","northwest","christmas","norse","edelweiss","american"],wings:["condor","christmas","etihad","allegiant","american","airbaltic","northwest","edelweiss","swiss","norse"],nose:["edelweiss","american","swiss","condor","norse","christmas","etihad","airbaltic","allegiant","northwest"]},i={tail:h.tail[0],wings:h.wings[0],nose:h.nose[0]},j=["nose","wings","tail"],k=(a,b)=>h[a][(h[a].indexOf(b[a])+1)%h[a].length],l=(a,b)=>`/work/small-fleet/kit/${a}-${b}.avif`;function m(a){let{a:b,b:c}=f[a.wings].wings,d=[682-(b[0]+c[0])/2,434-(b[1]+c[1])/2];return{corner:d,a:[d[0]+b[0],d[1]+b[1]],b:[d[0]+c[0],d[1]+c[1]]}}function n(a,b){let c=m(b);if("wings"===a)return c.corner;let[d,e]="tail"===a?[c.a,f[b.tail].tail.a]:[c.b,f[b.nose].nose.b];return[d[0]-e[0],d[1]-e[1]]}let o=([a,b],c=0,d=0)=>`translate(calc(${a+.8988*c} * var(--unit)), calc(${b+.4384*c+d} * var(--unit)))`,p={tail:-1,wings:0,nose:1},q="cubic-bezier(0.25, 1.15, 0.35, 1)";function r({part:a,name:c,place:d,onRef:e}){let[g,h]=f[c][a].size;return(0,b.jsx)("img",{ref:e,src:l(a,c),alt:"",width:Math.round(g),height:Math.round(h),loading:"lazy",draggable:!1,"data-part":a,className:"kit-part",style:{width:`calc(${g} * var(--unit))`,transform:o(d)}})}a.s(["AirplaneKit",0,function({texts:a}){let[h,s]=(0,c.useState)(null),{inView:t}=(0,e.f)(h,"-25% 0px"),{seen:u}=(0,e.f)(h,"100% 0px"),v=(0,d.T)(d.h),[{kit:w,last:x},y]=(0,c.useState)({kit:i,last:null}),[z,A]=(0,c.useState)(null),[B,C]=(0,c.useState)(!1),[D,E]=(0,c.useState)(0),[F,G]=(0,c.useState)(!1),H=(0,c.useRef)({tail:null,wings:null,nose:null}),I=(0,c.useRef)(null);t&&!B&&C(!0),(0,c.useEffect)(()=>{if(u)for(let a of g)new Image().src=l(a,k(a,w))},[u,w]),(0,c.useLayoutEffect)(()=>{x&&!v&&function(a,b,c,d,e){let f=(a,b,d)=>"wings"===c?o(a,0,150*b*d):o(a,230*p[c]*b);b?.animate([{transform:o(n(c,d)),opacity:1},{transform:f(n(c,d),.8,1),opacity:0}],{duration:260,easing:"cubic-bezier(0.5, 0, 0.9, 0.6)",fill:"forwards"});let g=n(c,e);if(a[c]?.animate([{transform:f(g,1,-1),opacity:0},{opacity:1,offset:.35},{transform:o(g),opacity:1}],{duration:520,delay:150,easing:q,fill:"backwards"}),"wings"===c)for(let b of["tail","nose"]){let[c,f]=[n(b,d),n(b,e)];a[b]?.animate([{transform:o(c),easing:"cubic-bezier(0.3, 0, 0.2, 1)"},{transform:o(c,46*p[b]),offset:.28,easing:"cubic-bezier(0.4, 0, 0.2, 1)"},{transform:o(f,46*p[b]),offset:.66,easing:q},{transform:o(f)}],{duration:860})}}(H.current,I.current,x.part,x.before,w)},[w,x,v]);let J=a=>y(b=>({kit:{...b.kit,[a]:k(a,b.kit)},last:{part:a,before:b.kit}}));(0,c.useEffect)(()=>{if(!t||!B||F||v||D>=j.length)return;let a=window.setTimeout(()=>{J(j[D]),E(D+1)},2600);return()=>window.clearTimeout(a)},[t,B,F,v,D]);let K=a=>{G(!0),J(a)},L=a=>{let b=a.currentTarget.getBoundingClientRect(),c=b.width/1150,{a:d,b:e}=m(w),f=[(a.clientX-b.left)/c,(a.clientY-b.top)/c],g=a=>(f[0]-a[0])*.8988+(f[1]-a[1])*.4384;return g(e)>0?"nose":0>g(d)&&f[1]<d[1]+90?"tail":"wings"};return(0,b.jsxs)("div",{children:[(0,b.jsx)("div",{ref:s,"aria-hidden":"true",className:"kit max-md:-mx-5 max-md:w-auto",style:{"--stage":"1150 / 700","--units":1150,"--along-x":.8988,"--along-y":.4384},"data-built":B?x?"changed":"new":void 0,"data-near":z??void 0,onClick:a=>K(L(a)),onPointerMove:a=>{"mouse"===a.pointerType&&A(L(a))},onPointerLeave:()=>A(null),children:g.map(a=>(0,b.jsxs)("div",{className:"contents",children:[x?.part!==a||v?null:(0,b.jsx)(r,{part:a,name:x.before[a],place:n(a,x.before),onRef:a=>{I.current=a}},`gone-${x.before[a]}-${w[a]}`),(0,b.jsx)(r,{part:a,name:w[a],place:n(a,w),onRef:b=>{b&&(H.current[a]=b)}},w[a])]},a))}),(0,b.jsx)("p",{"aria-live":F?"polite":"off",className:"mt-6 text-center font-display text-title font-medium text-balance",children:g.map((d,e)=>(0,b.jsxs)(c.Fragment,{children:[a[d].before,(0,b.jsxs)("span",{className:"whitespace-nowrap",children:[(0,b.jsx)("button",{type:"button","aria-label":`${a[d].swap}: ${f[w[d]].name}`,onClick:()=>K(d),onPointerEnter:()=>A(d),onPointerLeave:()=>A(null),className:"cursor-pointer underline decoration-line decoration-2 underline-offset-[0.2em] transition-colors duration-300 hover:decoration-accent",children:f[w[d]].name}),`${a[d].after}${e<g.length-1?",":""}`]})," "]},d))})]})}],14003)},61968,a=>{var b=a.i(72018),c=a.i(55251),d=a.i(80845),e=a.i(45060),f=a.i(3409),g=a.i(46883);let h=(0,c.default)(()=>a.A(88536),{loadableGenerated:{modules:[89721]},ssr:!1}),i=[{photo:"virgin-a350",alt:"Airbus A350, Virgin Atlantic",className:""},{photo:null,className:""},{photo:"lufthansa-747",alt:"Boeing 747, Lufthansa",className:"hidden md:block"},{photo:"spirit-a320",alt:"Airbus A320, Spirit",className:"max-md:order-4"},{photo:"southwest-737",alt:"Boeing 737, Southwest",className:"col-span-2 max-md:order-1 md:row-span-2"},{photo:null,className:"max-md:order-2"},{photo:"mustang-p51",alt:"North American P-51 Mustang",className:"max-md:order-3"},{photo:"concorde",alt:"Concorde, British Airways",className:"hidden md:block"},{photo:null,className:"max-md:order-5"}];a.s(["AirspaceMosaic",0,function(){let[a,c]=(0,d.useState)(null),{seen:j}=(0,g.f)(a,"50% 0px"),{inView:k}=(0,g.f)(a,"0px"),[l,m]=(0,d.useState)(!1),n=(0,f.T)(f.h),o=(0,f.T)(f.k),p=(0,d.useRef)(2),q=(0,d.useRef)({cells:[],length:100,aim:null});return(0,d.useEffect)(()=>{if(!a)return;let b=()=>{let b=a.getBoundingClientRect(),c=[...a.querySelectorAll("[data-airspace]")].map(a=>a.getBoundingClientRect());c.sort((a,b)=>a.top-b.top),q.current.cells=c.map(a=>({x:a.left+a.width/2-b.left,y:a.top+a.height/2-b.top})),q.current.length=.62*c[0].width},c=new ResizeObserver(b);return c.observe(a),b(),()=>c.disconnect()},[a]),(0,b.jsxs)("div",{ref:c,className:"relative py-6 md:py-10",onPointerMove:b=>{if(!o||!a)return;let c=a.getBoundingClientRect();q.current.aim={x:b.clientX-c.left,y:b.clientY-c.top}},onPointerLeave:()=>{q.current.aim=null},children:[(0,b.jsx)("div",{"aria-hidden":"true",className:(0,e.f)("absolute inset-0 transition-opacity duration-500",l?"opacity-100":"opacity-0"),children:j?(0,b.jsx)(h,{pixel:p,active:k&&!n,animate:!n,airspace:q,onReady:()=>m(!0)}):null}),(0,b.jsx)("ul",{className:"frame relative grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6",children:i.map((a,c)=>a.photo?(0,b.jsx)("li",{className:(0,e.f)("fade-in",a.className),style:{"--delay":`${60*c}ms`},children:(0,b.jsx)("img",{src:`/work/small-fleet/models/${a.photo}.avif`,alt:a.alt,width:1440,height:960,className:"size-full object-cover"})},c):(0,b.jsx)("li",{"data-airspace":"","aria-hidden":"true",className:(0,e.f)("aspect-3/2",a.className)},c))})]})}])},17469,a=>{var b=a.i(72018),c=a.i(80845),d=a.i(95014),e=a.i(45060),f=a.i(57509),g=a.i(3409),h=a.i(46883),i=a.i(52504),j=a.i(33696);let k=a=>`${Math.floor(a/60)}:${String(Math.floor(a%60)).padStart(2,"0")}`;function l({video:a,track:d,label:e,isTurned:g}){let{ink:h}=(0,f.c)(),i=(0,c.useRef)(null),m=(0,c.useRef)(null),n=(0,c.useRef)(null),o=(0,c.useRef)(null);(0,c.useEffect)(()=>{let b=0,c=0,e=()=>{b=requestAnimationFrame(e);let f=a.current,g=m.current;if(!f||!g||!n.current||!i.current||!f.duration)return;let l=o.current??f.currentTime,p=l/f.duration;(0,j.V)(g);let q=Math.ceil(g.width/j.l);(0,j.S)(g,h,a=>(function(a,b,c){let d=c?1:.26;if("flight"===a.kind)return{level:0,tone:d};let e=a.turns.find(({from:a,to:c})=>b>=a&&b<=c);return e?"others"===e.by?{level:(0,j.e)(b,0),tone:d,side:"up"}:{level:(0,j.e)(b,1),tone:d,side:"down"}:{level:0,tone:d}})(d,a/q*f.duration,a/q<=p)),n.current.style.left=`${100*p}%`,null!==o.current&&Math.abs(l-c)>.02?n.current.dataset.way=l<c?"back":"on":null===o.current&&(n.current.dataset.way="on"),c=l,i.current.setAttribute("aria-valuenow",l.toFixed(1)),i.current.setAttribute("aria-valuemax",f.duration.toFixed(1)),i.current.setAttribute("aria-valuetext",k(l))};return b=requestAnimationFrame(e),()=>cancelAnimationFrame(b)},[h,d,a]);let p=b=>{let c=a.current;c?.duration&&(o.current=Math.min(c.duration-.05,Math.max(0,b)),function a(b,c){let d=c();null===d||b.seeking||.04>Math.abs(d-b.currentTime)||(b.currentTime=d,b.addEventListener("seeked",()=>a(b,c),{once:!0}))}(c,()=>o.current))},q=b=>{let c=a.current;if(!c?.duration||!i.current)return;let{left:d,top:e,width:f,height:h}=i.current.getBoundingClientRect();p((g()?(b.clientY-e)/h:(b.clientX-d)/f)*c.duration)};return(0,b.jsxs)("div",{ref:i,role:"slider",tabIndex:0,"aria-label":e,"aria-valuemin":0,"aria-valuenow":0,className:"film-track",onKeyDown:b=>{let c=a.current,d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[b.key];c&&void 0!==d&&(b.preventDefault(),p(c.currentTime+d),c.addEventListener("seeked",()=>o.current=null,{once:!0}))},onPointerDown:a=>{a.currentTarget.setPointerCapture(a.pointerId),q(a)},onPointerMove:a=>{a.currentTarget.hasPointerCapture(a.pointerId)&&q(a)},onPointerUp:()=>{o.current=null},onPointerCancel:()=>{o.current=null},children:[(0,b.jsx)("canvas",{ref:m,"aria-hidden":"true",className:"absolute inset-0 size-full [image-rendering:pixelated]"}),(0,b.jsx)("span",{ref:n,"aria-hidden":"true","data-way":"on",className:"flight"===d.kind?"film-plane":"film-head"})]})}function m({version:a,alt:c,className:d}){let{light:f,dark:g,width:h,height:i}=a,j={width:h,height:i,loading:"lazy",decoding:"async"};return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("img",{...j,alt:c,src:f,className:(0,e.f)(d,g&&"on-dark:hidden")}),g?(0,b.jsx)("img",{...j,alt:c,src:g,className:(0,e.f)(d,"hidden on-dark:block")}):null]})}function n({picture:a,alt:c,className:d="h-auto w-full"}){return a.narrow?(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("div",{className:"md:hidden",children:(0,b.jsx)(m,{version:a.narrow,alt:c,className:d})}),(0,b.jsx)("div",{className:"hidden md:block",children:(0,b.jsx)(m,{version:a,alt:c,className:d})})]}):(0,b.jsx)(m,{version:a,alt:c,className:d})}let o=()=>window.matchMedia("(orientation: portrait) and (width < 48rem)").matches,p={x:0,y:0,turn:0,scale:1},q={duration:620,easing:"cubic-bezier(0.3, 1.18, 0.4, 1)",fill:"backwards"},r={duration:460,easing:"cubic-bezier(0.4, 0, 0.1, 1)",fill:"forwards"},s=({x:a,y:b,turn:c,scale:d})=>`translate(${a}px, ${b}px) rotate(${c}deg) scale(${d})`,t=(a,b)=>o()?{x:b,y:-a}:{x:a,y:b};function u({name:a}){let c="pause"===a||"play"===a;return(0,b.jsx)("svg",{viewBox:"0 0 16 16",fill:c?"currentColor":"none",stroke:c?"none":"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round",className:"size-4","aria-hidden":"true",children:(0,b.jsx)("path",{d:{open:"M9.5 2.5h4v4M13.5 2.5L9 7M6.5 13.5h-4v-4M2.5 13.5L7 9",close:"M3.5 3.5l9 9M12.5 3.5l-9 9",pause:"M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z",play:"M4.5 2.6v10.8L13.5 8z"}[a]})})}function v({video:a}){let d=(0,c.useRef)(null);return(0,c.useEffect)(()=>{let b=window.setInterval(()=>{let b=a.current;b?.duration&&d.current&&(d.current.textContent=`${k(b.currentTime)} / ${k(b.duration)}`)},200);return()=>window.clearInterval(b)},[a]),(0,b.jsx)("span",{ref:d,"aria-hidden":"true",className:"film-time"})}a.s(["Film",0,function({poster:a,still:j,label:k,labels:m,track:w,className:x}){let[y,z]=(0,c.useState)(null),{seen:A}=(0,h.f)(y,"60% 0px"),{inView:B}=(0,h.f)(y,"-10% 0px"),C=(0,c.useRef)(null),D=(0,c.useRef)(null),E=(0,c.useRef)(null),F=(0,c.useRef)(null),G=(0,c.useRef)(null),H=(0,c.useRef)(null),[I,J]=(0,c.useState)(null),[K,L]=(0,c.useState)(!1),[M,N]=(0,c.useState)(!1),O=(0,g.T)(g.h),P=("light"===(0,f.i)()?a.light:a.dark??a.light).replace(/\.webp$/,".mp4"),Q=K?!M:B&&!M&&!O,R=A&&(!O||K);(0,c.useEffect)(()=>{let a=F.current;a&&(Q?a.play().catch(()=>void 0):a.pause())},[Q,P,R,K]),(0,c.useEffect)(()=>{let a=C.current;if(!K||!a)return;let b=a=>a.preventDefault();return(0,i.setScrollLocked)(!0),a.addEventListener("wheel",b,{passive:!1}),a.addEventListener("touchmove",b,{passive:!1}),()=>{(0,i.setScrollLocked)(!1),a.removeEventListener("wheel",b),a.removeEventListener("touchmove",b)}},[K]);let S=()=>{let a=y.getBoundingClientRect(),b=D.current.getBoundingClientRect();return{...t(a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2),turn:o()?-90:0,scale:a.width/D.current.offsetWidth}},T=(a=p)=>{let b=C.current;if("leaving"in b.dataset)return;if(O)return b.close();let c=D.current,d=E.current.style.opacity||1;c.style.transform="";let e=S();b.dataset.leaving="",E.current.animate([{opacity:d},{opacity:0}],{duration:380,easing:"ease-in",fill:"forwards"}),c.animate([{transform:s(a)},{transform:s(e)}],r).finished.then(()=>b.close(),()=>void 0)},U=a=>{let b=H.current;if(H.current=null,!K||!b||!D.current||!E.current)return;if(!b.moved)return N(!M);let c=Math.hypot(a.clientX-b.x,a.clientY-b.y),d=c/Math.max(1,a.timeStamp-b.at)>.7;if("pointerup"===a.type&&(c>90||d))return T(b.moved);D.current.style.transform="",E.current.style.opacity="",D.current.animate([{transform:s(b.moved)},{transform:s(p)}],{...q,duration:420})},V={"--shape":`${a.width} / ${a.height}`,"--ratio":a.width/a.height};return(0,b.jsxs)("div",{ref:z,className:"group relative aspect-(--shape)",style:V,children:[(0,b.jsxs)("dialog",{ref:C,className:"film","aria-label":k,"aria-hidden":!K||void 0,onCancel:a=>{a.preventDefault(),T()},onClose:()=>{for(let a of[D.current,E.current])a.getAnimations().forEach(a=>a.cancel()),a.removeAttribute("style");delete C.current.dataset.leaving,G.current.focus({preventScroll:!0}),L(!1)},onKeyDown:a=>{" "!==a.key||a.target instanceof HTMLButtonElement||(a.preventDefault(),N(!M))},children:[(0,b.jsx)("div",{ref:E,className:"film-shade"}),(0,b.jsxs)("div",{className:"film-stage",children:[(0,b.jsx)("div",{className:"film-room",children:(0,b.jsxs)("div",{ref:D,className:(0,e.f)("film-screen",x),onPointerDown:a=>{K&&(a.currentTarget.setPointerCapture(a.pointerId),H.current={x:a.clientX,y:a.clientY,at:a.timeStamp,moved:null})},onPointerMove:a=>{if(!K||!H.current||!D.current||!E.current)return;let b=a.clientX-H.current.x,c=a.clientY-H.current.y,d=Math.hypot(b,c);(H.current.moved||!(d<8))&&(H.current.moved={...t(b,c),turn:0,scale:1-Math.min(.3,d/1400)},D.current.style.transform=s(H.current.moved),E.current.style.opacity=String(Math.max(.25,1-d/420)))},onPointerUp:U,onPointerCancel:U,children:[(0,b.jsx)(n,{picture:O&&j&&!K?j:a,alt:"",className:"absolute inset-0 size-full object-cover"}),R?(0,b.jsx)("video",{ref:F,src:P,muted:!0,loop:!0,playsInline:!0,preload:"auto",onPlaying:()=>J(P),className:(0,e.f)("absolute inset-0 size-full object-cover",I===P?"opacity-100":"opacity-0")},P):null]})}),K?(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("button",{type:"button",autoFocus:!0,"aria-label":M?m.play:m.pause,onClick:()=>N(!M),className:"film-play film-button bg-ink text-paper",children:(0,b.jsx)(u,{name:M?"play":"pause"})}),(0,b.jsx)(l,{video:F,track:w,label:m.time,isTurned:o}),(0,b.jsx)(v,{video:F}),(0,b.jsx)("button",{type:"button","aria-label":m.close,onClick:()=>T(),className:"film-close film-button border border-line text-ink",children:(0,b.jsx)(u,{name:"close"})})]}):null]})]}),(0,b.jsx)("button",{ref:G,type:"button","aria-label":`${m.open}: ${k}`,onClick:()=>{(0,d.flushSync)(()=>{L(!0),N(!1)}),C.current.showModal(),O||(D.current.animate([{transform:s(S())},{transform:s(p)}],q),E.current.animate([{opacity:0},{opacity:1}],{duration:320,easing:"ease-out"}))},className:"absolute inset-0 cursor-pointer rounded-lg",children:(0,b.jsx)("span",{className:"absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-ink text-paper transition-[opacity,scale] duration-300 group-focus-within:scale-100 group-focus-within:opacity-100 group-hover:scale-100 group-hover:opacity-100 pointer-fine:scale-90 pointer-fine:opacity-0",children:(0,b.jsx)(u,{name:"open"})})})]})}],17469)},60376,a=>{var b=a.i(72018),c=a.i(55251),d=a.i(80845),e=a.i(45060),f=a.i(19772),g=a.i(3409),h=a.i(46883);let i=(0,c.default)(()=>a.A(60983),{loadableGenerated:{modules:[70835]},ssr:!1}),j=["left","middle","right"],k={left:[.1,.2],middle:[.21,.32],right:[.34,.42]},l=[.22,.44],m={left:.4,middle:.75},n=a=>(0,f.f)(a).split(" ").flatMap(a=>{let b=a.split(" ");if(a.length<=18||b.length<3)return[a];let c=Math.ceil(b.length/2);return[b.slice(0,c).join(" "),b.slice(c).join(" ")]});function o({text:a,turn:c,start:e}){let f=n(a),g={"--words":f.length,...c&&{"--from":`${100*c[0]}%`,"--long":`${(c[1]-c[0])*100}%`},...void 0!==e&&{"--start":`${e.toFixed(2)}s`,"--pace":"0.07s"}};return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("span",{className:"sr-only",children:a}),(0,b.jsx)("span",{"aria-hidden":"true",className:"said",style:g,children:f.map((a,c)=>(0,b.jsxs)(d.Fragment,{children:[(0,b.jsx)("span",{style:{"--word":c},children:a}),c<f.length-1?" ":null]},c))})]})}function p({round:a,heads:c,isAsked:d}){let f=function({answers:a}){let b=[m.left+.07*n(a.left).length,m.middle+.07*n(a.middle).length];return{...m,right:Math.max(...b)+.65}}(a);return(0,b.jsx)("ul",{className:"lanes mt-10 grid gap-x-6 gap-y-9 md:mt-14 lg:grid-cols-3","data-lanes":"",children:j.map(g=>(0,b.jsxs)("li",{"data-answer":g,"data-start":f[g],className:(0,e.f)("answer",`answer-${g}`),children:[(0,b.jsx)("p",{className:"answer-name text-sm text-ink-muted",children:c[g]}),(0,b.jsx)("p",{className:(0,e.f)("mt-1 text-pretty","right"===g?"font-display text-title font-medium":"text-lead"),children:(0,b.jsx)(o,{text:a.answers[g],turn:k[g],start:d?f[g]:void 0})})]},g))})}let q="max-w-[18ch] font-display text-headline font-semibold text-balance";function r({round:a,you:c,heads:d,picture:f}){return(0,b.jsxs)("li",{"data-round":"",children:[(0,b.jsxs)("h3",{className:(0,e.f)("question",q),children:[(0,b.jsxs)("span",{className:"sr-only",children:[c,": "]}),(0,b.jsx)(o,{text:a.question})]}),(0,b.jsx)(p,{round:a,heads:d,isAsked:!1}),f?(0,b.jsx)("div",{"data-picture":"",className:"mt-12 md:mt-16",children:f}):null]})}function s({round:a,you:c,heads:g,picture:h}){let[i,j]=(0,d.useState)(null),k=(0,d.useRef)(null),l=null!==i;return(0,d.useEffect)(()=>{l&&k.current?.focus({preventScroll:!0})},[l]),(0,b.jsxs)("li",{"data-round":"","data-wish":l?"asked":"open","data-asked-at":i??void 0,className:"wish",children:[(0,b.jsx)("div",{className:"field relative -mx-3 rounded-3xl px-3 md:-mx-6 md:px-6",children:(0,b.jsx)("h3",{ref:k,tabIndex:-1,className:(0,e.f)(q,"outline-none",!l&&"pr-14 md:pr-20"),children:l?(0,b.jsxs)(b.Fragment,{children:[(0,b.jsxs)("span",{className:"sr-only",children:[c,": "]}),(0,f.f)(a.question)]}):(0,b.jsxs)("button",{type:"button",onClick:a=>j(a.timeStamp),className:"field-button cursor-pointer text-left text-balance",children:[(0,f.f)(a.question),(0,b.jsx)("span",{"aria-hidden":"true",className:"caret"}),(0,b.jsx)("span",{"aria-hidden":"true",className:"field-send",children:(0,b.jsx)("svg",{viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",className:"size-5",children:(0,b.jsx)("path",{d:"M8 13.2V3M3.6 7.2 8 2.8l4.4 4.4"})})})]})})}),(0,b.jsxs)("div",{className:"wish-answers",children:[(0,b.jsx)(p,{round:a,heads:g,isAsked:l}),h?(0,b.jsx)("div",{"data-picture":"",className:"mt-12 md:mt-16",children:h}):null]})]})}let t=[4,6];a.s(["GorynychTalk",0,function({talk:a,pictures:c}){let[f,m]=(0,d.useState)(null),n=(0,d.useRef)(null),{seen:o}=(0,h.f)(f,"50% 0px"),{inView:p}=(0,h.f)(f,"0px"),[q,u]=(0,d.useState)(!1),v=(0,g.T)(g.h),w=(0,d.useRef)(2),x=(0,d.useRef)(null),y=(0,d.useRef)({lanes:[],speaks:{},sees:null,cursor:null,isInSight:!1});return(0,d.useEffect)(()=>{if(!o||!f||!n.current)return;let a=0,b=()=>{y.current=function({section:a,strip:b,cursor:c}){let d=b.getBoundingClientRect(),e={lanes:[...b.querySelectorAll("[data-lane]")].map(a=>a.getBoundingClientRect()).map(({left:a,width:b})=>({from:a-d.left,width:b})),speaks:{},sees:null,cursor:c&&{x:c.x-d.left,y:c.y-d.top},isInSight:d.bottom<.92*window.innerHeight},f=window.innerHeight,g=window.matchMedia("(width >= 64rem)").matches,h=({top:a,bottom:b})=>(f-a)/(f+b-a),i=d.bottom+(f-d.bottom)*.3;for(let b of a.querySelectorAll("[data-round]")){let a=b.querySelector("h3").getBoundingClientRect();if(a.top>f)break;if("open"===b.dataset.wish){a.top>d.bottom&&Object.assign(e,{speaks:{},sees:"wish"});continue}let j=b.querySelector("[data-lanes]").getBoundingClientRect();a.top<.9*f&&a.bottom>d.bottom&&Object.assign(e,{speaks:{},sees:"question"});let m=b.querySelector("[data-picture]")?.getBoundingClientRect();if(j.bottom>d.bottom){let a=[...b.querySelectorAll("[data-answer]")],d=b.dataset.askedAt?(performance.now()-Number(b.dataset.askedAt))/1e3:null;for(let b of a){let a=b.dataset.answer,c=b.querySelectorAll(".said > span").length,[f,i]=g?k[a]:l,m=null===d?(h(g?j:b.getBoundingClientRect())-f)/(i-f):(d-Number(b.dataset.start))/(.07*c);if(m<=0)continue;let n=null!==d&&m<1?Object.fromEntries(Object.entries(e.speaks).filter(([,a])=>a.share<1)):{};e.speaks={...n,[a]:{words:Math.min(1,m)*c,share:Math.min(1,m)}}}let f=c&&a.find(a=>a.matches(":hover")),i=Object.values(e.speaks).every(({share:a})=>a>=1);f&&i&&(e.speaks={[f.dataset.answer]:{words:0,share:1}})}m&&m.top<i&&m.bottom>d.bottom&&Object.assign(e,{speaks:{},sees:"picture"})}return e}({section:f,strip:n.current,cursor:x.current}),p&&!v&&(a=requestAnimationFrame(b))};return b(),()=>cancelAnimationFrame(a)},[f,o,p,v]),(0,b.jsxs)("section",{ref:m,id:"talk","aria-labelledby":"talk-title",className:"talk scroll-mt-6 pt-16 md:pt-24",onPointerMove:a=>{"mouse"===a.pointerType&&(x.current={x:a.clientX,y:a.clientY})},onPointerLeave:()=>{x.current=null},children:[(0,b.jsx)("div",{className:"frame",children:(0,b.jsx)("h2",{id:"talk-title",className:"border-t border-ink pt-5 font-display text-2xl font-semibold tracking-tight",children:a.title})}),(0,b.jsxs)("div",{ref:n,"aria-hidden":"true",className:"talk-heads",children:[(0,b.jsx)("div",{className:(0,e.f)("absolute inset-x-0 top-0 bottom-px transition-opacity duration-300",q?"opacity-100":"opacity-0"),children:o?(0,b.jsx)(i,{pixel:w,active:p&&!v,animate:!v,talk:y,onReady:()=>u(!0)}):null}),(0,b.jsx)("div",{className:"frame relative h-full",children:(0,b.jsx)("div",{className:"grid h-full grid-cols-3 items-end gap-x-6 border-b border-ink",children:j.map(c=>(0,b.jsx)("p",{"data-lane":"",className:"pb-3 text-sm text-ink-muted max-lg:invisible",children:a.heads[c]},c))})})]}),(0,b.jsx)("ol",{className:"frame grid gap-24 pt-14 pb-20 md:gap-36 md:pt-20 md:pb-28",children:a.rounds.map((d,e)=>{let f={round:d,you:a.you,heads:a.heads,picture:c[e]};return t.includes(e)?(0,b.jsx)(s,{...f},d.question):(0,b.jsx)(r,{...f},d.question)})})]})}])},37780,a=>{var b=a.i(72018),c=a.i(55251),d=a.i(80845),e=a.i(45060),f=a.i(3409),g=a.i(4182),h=a.i(46883);let i={crowd:(0,c.default)(()=>a.A(44938),{loadableGenerated:{modules:[73426]},ssr:!1}),fleet:(0,c.default)(()=>a.A(15386),{loadableGenerated:{modules:[47551]},ssr:!1}),dragon:(0,c.default)(()=>a.A(62021),{loadableGenerated:{modules:[95725]},ssr:!1})};a.s(["HeroScene",0,function({scene:a,label:c,className:j}){let[k,l]=(0,d.useState)(null),{inView:m,seen:n}=(0,h.f)(k,"0px"),[o,p]=(0,d.useState)(!1),q=(0,f.T)(f.h),r=(0,d.useRef)(g.O[0]),s=i[a];return(0,d.useEffect)(()=>{if(q){r.current=2;return}if(!o)return;let a=g.O.map((a,b)=>window.setTimeout(()=>{r.current=a},90*b));return()=>a.forEach(window.clearTimeout)},[o,q]),(0,b.jsx)("div",{ref:l,role:"img","aria-label":c,className:(0,e.f)("transition-opacity duration-500",o?"opacity-100":"opacity-0",j),children:n?(0,b.jsx)(s,{pixel:r,active:m&&!q,animate:!q,onReady:()=>p(!0)}):null})}])},63187,a=>{var b=a.i(72018),c=a.i(80845),d=a.i(57509),e=a.i(19772),f=a.i(3409),g=a.i(33696);let h=a=>Math.min(1,Math.max(0,a));a.s(["SpokenHeadline",0,function({lines:a}){let{ink:i}=(0,d.c)(),j=(0,f.T)(f.h),k=(0,c.useRef)(null),l=(0,c.useRef)(null),m=(0,c.useRef)(0),n=(0,c.useMemo)(()=>a.map(a=>(0,e.f)(a).split(" ")),[a]),o=(0,c.useMemo)(()=>(0,g.j)(n.flat()),[n]);return(0,c.useEffect)(()=>{let a=k.current,b=l.current,c=[...a.querySelectorAll("[data-word]")],d=0,e=0,f=0,n=null,p=0,q=1,r=()=>{let{levels:a,heard:d}=o,e=m.current,f=p+e*(q-p),h=e<1||null!==n;c.forEach((a,b)=>a.toggleAttribute("data-heard",e>=d[b])),(0,g.S)(b,i,b=>{let c=(b-p)/(q-p),d=(b+1-p)/(q-p);if(c<0||c>=1)return{level:0,tone:1};let e=a.slice(Math.floor(c*a.length),Math.max(Math.floor(c*a.length)+1,Math.floor(d*a.length)));return{level:Math.min(1,e.reduce((a,b)=>a+b,0)/e.length*(.78+.3*(h?Math.exp(-(((b-f)/3)**2)):0))),tone:b<=f?1:.24}})},s=a=>{let b=0===e?0:Math.min(.05,(a-e)/1e3);e=a,null===n?m.current=h(m.current+b/3.6):m.current+=(n-m.current)*(1-Math.exp(-18*b)),r();let c=null===n?m.current>=1:5e-4>Math.abs(n-m.current);d=c?0:requestAnimationFrame(s),c&&(e=0)},t=()=>{0===d&&(d=requestAnimationFrame(s))},u=()=>{let c=b.getBoundingClientRect(),d=a.getBoundingClientRect(),e=g.G*g.l;p=Math.round((d.left-c.left)/e),q=Math.round((d.right-c.left)/e),(0,g.V)(b)&&r()},v=new ResizeObserver(u);if(v.observe(b),u(),j)return m.current=1,a.dataset.voice="live",r(),()=>v.disconnect();a.dataset.voice="live",r(),f=window.setTimeout(t,450);let w=a=>{"mouse"!==a.pointerType&&"pointermove"===a.type&&0===a.buttons||(window.clearTimeout(f),n=h(((a.clientX-b.getBoundingClientRect().left)/(g.G*g.l)-p)/(q-p)),t())},x=()=>{window.clearTimeout(f),f=window.setTimeout(()=>{n=null,t()},700)};b.addEventListener("pointerdown",w),b.addEventListener("pointermove",w);let y=["pointerleave","pointerup","pointercancel"];return y.forEach(a=>b.addEventListener(a,x)),()=>{v.disconnect(),cancelAnimationFrame(d),window.clearTimeout(f),b.removeEventListener("pointerdown",w),b.removeEventListener("pointermove",w),y.forEach(a=>b.removeEventListener(a,x))}},[i,o,j]),(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("div",{className:"frame",children:(0,b.jsxs)("h1",{ref:k,"data-voice":"waiting",className:"font-display text-display font-semibold",children:[(0,b.jsx)("span",{className:"sr-only",children:a.join(" ")}),(0,b.jsx)("span",{"aria-hidden":"true",className:"block text-balance",children:n.map((a,d)=>(0,b.jsx)("span",{className:"md:block",children:a.map((a,d)=>(0,b.jsxs)(c.Fragment,{children:[(0,b.jsx)("span",{"data-word":"",children:a})," "]},d))},d))})]})}),(0,b.jsx)("canvas",{ref:l,"aria-hidden":"true",className:"mt-8 block h-20 w-full cursor-ew-resize touch-pan-y [image-rendering:pixelated] md:mt-10 md:h-28"})]})}])},60204,a=>{var b=a.i(72018),c=a.i(80845),d=a.i(45060),e=a.i(57509),f=a.i(3409),g=a.i(33696);let h=[2.7,1.9,1.3,3.1,2.2,1.1],i=h.reduce((a,b)=>a+b,0);a.s(["Tracks",0,function({names:a,className:j}){let{ink:k}=(0,e.c)(),l=(0,f.T)(f.h),m=(0,c.useRef)([]),n=(0,c.useRef)(i);return(0,c.useEffect)(()=>{let[a]=m.current,b=0,c=()=>{m.current.forEach((a,b)=>{if(!a)return;(0,g.V)(a);let c=Math.ceil(a.width/g.l);(0,g.S)(a,k,a=>{var d;let e,f;return{level:(e=((d=n.current-(c-a)*.09)%i+i)%i,(f=h.findIndex(a=>e<a||(e-=a,!1)))%2!==b||e>h[f]-.35?0:(0,g.e)(d,b)),tone:1}})})},d=new ResizeObserver(c);if(d.observe(a),c(),l)return()=>d.disconnect();let e=new IntersectionObserver(([a])=>{window.clearInterval(b),a.isIntersecting&&(b=window.setInterval(()=>{n.current+=.09,c()},90))});return e.observe(a),()=>{d.disconnect(),e.disconnect(),window.clearInterval(b)}},[k,l]),(0,b.jsx)("div",{"aria-hidden":"true",className:(0,d.f)("grid gap-6 bg-paper-dim p-5 md:p-8",j),children:a.map((a,c)=>(0,b.jsxs)("div",{children:[(0,b.jsx)("p",{className:"text-sm text-ink-muted",children:a}),(0,b.jsx)("canvas",{ref:a=>{m.current[c]=a},className:"mt-2 block w-full [image-rendering:pixelated]",style:{height:19*g.G}})]},a))})}])},33696,a=>{let b=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(a=>(a+.5)/16),c=a=>"аеёиоуыэюяaeiouy".includes(a)?1:"лмнрйlmnrw".includes(a)?.64:"бвгджзbdgjvz".includes(a)?.48:.3;a.s(["G",0,3,"S",0,function(a,c,d){let e=a.getContext("2d"),{width:f,height:g}=a;if(!e||0===f||0===g)return;let[h,i,j]=[1,3,5].map(a=>Number.parseInt(c.slice(a,a+2),16)),k=e.createImageData(f,g),l=(g-1)/2;for(let a=0;a<f;a+=3){let{level:c,tone:e,side:m}=d(a/3),n=c*l;for(let c=0;c<g;c++){let d=Math.abs(c-l);if(d>Math.max(n,.5)||"up"===m&&c>l||"down"===m&&c<l)continue;let g=n<.5;for(let l=a;l<Math.min(f,a+(g?1:2));l++)(g?1:e*(1-.6*(d/n)**2))<=b[c%4*4+l%4]||k.data.set([h,i,j,255],(c*f+l)*4)}}e.putImageData(k,0,0)},"V",0,function(a){let b=Math.ceil(a.clientWidth/3),c=2*Math.floor(a.clientHeight/3/2)+1;return(a.width!==b||a.height!==c)&&(Object.assign(a,{width:b,height:c}),!0)},"e",0,function(a,b){return .18+.8*Math.abs(.6*Math.sin(11*a+1.7*b)+.4*Math.sin(17.3*a+b))*(.35+.65*Math.abs(Math.sin(2.9*a+b)))},"j",0,function(a){let b=[0,0,0],d=a.map(a=>{let d=[...a.toLowerCase()].filter(a=>/\p{L}/u.test(a)),e=b.length;d.forEach((a,d)=>{let e=(7*a.charCodeAt(0)+13*d)%9/9;for(let[d,f]of[.7,1,.82].entries())b.push(c(a)*f*(.76+(e+.37*d)%1*.24))});let f=(e+b.length)/2;return b.push(...Array.from({length:/[,.:!?]$/.test(a)?7:3},()=>0)),f});return{levels:b,heard:d.map(a=>a/b.length)}},"l",0,3])},19772,a=>{let b=/(?<=^|[\s («“"])([a-zа-яё]{1,3}|\d+)\s+/giu;a.s(["f",0,function(a){return a.replace(/\s+—/g," —").replace(b,"$1 ")}])}]);})()