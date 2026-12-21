// Scalar light fields. The same arithmetic runs in WebGL and the software fallback.
// Keep coefficients floating point to support GLSL ES 1.00.
const {sin,cos,atan2,pow,log}=Math
function field(x,y,r,a,q,t) {
 switch(n){
  case 0:return .46+.4*sin(9.*x*y+q*sin(x*3.+t)+3.*cos(y*2.-t))+.15*cos(a*4.+t)
  case 1:return .05+min(1.,.024/abs(r-.58))+.46*exp(-5.*abs(r-.58))*(1.+cos(a*3.+t))-.74*max(0.,1.-r*1.8)*q
  case 2:return .4+.31*cos((14.+q*4.)*sqrt((x-.54)*(x-.54)+y*y)-t*4.)+.32*cos((14.+q*4.)*sqrt((x+.54)*(x+.54)+y*y)-t*4.)
  case 3:return .13+.2*r+.66*pow(abs(cos(6.*y+2.*sin(x*4.+t)+q*cos(x+y*3.-t))),18.)
  case 4:return .21+.5*pow(abs(sin((x-y*.7)*q*3.+1.5*sin(y*2.+x+t))),5.)+.28*pow(abs(cos(4.*y-t+x)),4.)
  case 5:return .15+.48*abs(fract((x+y)*q+t*.12)-fract((x-y)*q))+.46*exp(-3.*abs(y+.5*sin(t)+.28*x))
  case 6:return .12+.88*pow(abs(sin(a*2.+log(r+.02)*q+t*1.6)),6.)/(.45+r)-.42*exp(-r*9.)
  case 7:return .08+.24*exp(-abs(y)*3.)+.69*min(1.,exp(10.*(.43-sqrt(x*x+(abs(y)-.23)*(abs(y)-.23))))) * (y<0.?1.:.5+.5*sin(62.*y+q*sin(10.*x+20.*y+t*3.)))
  case 8:return .08+.62*exp(-3.*pow(abs(x+.13*sin(x*10.*q)-.54*sin(t)),2.)-4.*y*y)+.45*exp(-9.*abs(y-.34*cos(t)-.2*sin(q*10.*x)))*(.7+.3*sin(15.*x))
  case 9:return .13+.78*pow(abs(cos((3.+q)*(atan2(y,x-.62)-atan2(y,x+.62))+t)),8.)
  case 10:return .04+.28*abs(sin(4.*a))+.71*pow(fract(log(.03+max(abs(x),abs(y)))*q-t*.65),8.)
  case 11:return .08+.85*min(1.,pow(.18*q/(.15+4.*((x-.69*sin(t))*(x-.69*sin(t))+y*y))+.34/(.18+5.*((y-.46*cos(t))*(y-.46*cos(t))+(x+.5)*(x+.5)))+.22/(.12+5.*((x-.7)*(x-.7)+(y+.5)*(y+.5))),3.))
  case 12:return (.16+.7*pow(abs(cos(a-t)),q)+.2*sin(83.*r)) * min(1.,max(0.,(r-.16)*40.))
  case 13:return .45+.29*sin(8.*x+q*sin(6.*y+sin(4.*x+t))+cos(3.*x*y+t))+.26*sin(3.*y+cos(x+2.*t)*4.)
  case 14:return .11+.32*exp(-abs(y-x*.6)*2.)+.67*pow(abs(cos(q*x+sin(y*5.+t))+sin(q*y+cos(5.*x-t)))*.5,8.)
  case 15:return .09+.8*exp(-4.*abs(abs(y)-.13*sin(x*q+t)-.06*cos(8.*x-t*2.)))+.2*exp(-abs(y*4.))
  case 16:return .06+.87*fract(a*6.3661977+q*r*.3+t*.6)*(.6+.4*cos(a*7.+t))
  case 17:return .075+(.75+.24*sin(x*39.+t+.8*cos(x*12.)))*exp(-abs(y+.29*sin(x*q+t*.6)+.12*cos(7.*x-t))*max(2.,7.+y*8.))
  case 18:return .08+.89*exp(-8.*abs(abs(sin(q*x+.6*cos(y*5.+t)))-abs(cos(q*y+.55*cos(3.*x-t)))))+.18*cos(x*y*4.+t)
  case 19:return .09+(.24+.15*sin(46.*r+q*cos(a*4.+t))+.57*pow(abs(sin(a+.42*t)),15.))*min(1.,r*5.)
 }
 return 0.
}
const rgb=[1,3,5].map(start=>parseInt(k.slice(start,start+2),16))
const q=1.2+f*3.7,clock=t*.68
if(!gpu && texture!==false){
 texture=false
 if(typeof WebGLRenderingContext!=='undefined'){
  // Translate just the trusted, numeric expression for this preset.
  const expr=field.toString().split('case '+n+':return ')[1].split('\n')[0].trim().replaceAll('atan2','atan')
  const fragment=`precision highp float;
  varying vec2 uv;
  uniform vec3 tint;
  uniform vec2 pointer;
  uniform float f,t,m;
  void main(){
   float x=uv.x*1.64-pointer.x*.55;
   float y=uv.y-pointer.y*.46;
   float r=length(vec2(x,y));
   float a=atan(y,x);
   float q=f;
   float v=clamp(${expr},0.,1.);
   if(m>1.5)v=smoothstep(.52,.58,v);
   vec3 colour=tint*(.055+.86*v*v)+tint.brg*.55*v*(1.-v)+pow(v,8.)*.33;
   gl_FragColor=vec4(colour,1.);
  }`
  try{hardware(fragment)}catch{gpu=null}
 }
}
let layer=gpu?.paint(clock,q,x,y,rgb,[x,y])
if(!layer){
 const width=min(400,max(160,Math.round(W*.34))),height=Math.round(width/1.64)
 if(buf.width!==width||buf.height!==height){buf.width=width;buf.height=height}
 const frame=g.createImageData(width,height)
 let offset=0
 for(let row=0;row<height;row++){
  const Y=row*2/height-1-y*.46
  for(let col=0;col<width;col++){
   const X=(col*2/width-1)*1.64-x*.55
   let v=clamp(field(X,Y,sqrt(X*X+Y*Y),atan2(Y,X),q,clock))
   if(m===2)v=ease(clamp((v-.52)/.06))
   const light=.055+.86*v*v,scatter=.55*v*(1-v),specular=84*pow(v,8)
   frame.data[offset++]=rgb[0]*light+rgb[2]*scatter+specular
   frame.data[offset++]=rgb[1]*light+rgb[0]*scatter+specular
   frame.data[offset++]=rgb[2]*light+rgb[1]*scatter+specular
   frame.data[offset++]=255
  }
 }
 g.putImageData(frame,0,0)
 layer=buf
}
c.drawImage(layer,-w/2,-h/2,w,h)
