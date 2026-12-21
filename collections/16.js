// Values are read from the same pipe-delimited fields as the original charts.
// Paired series use a fifth field with comma-separated reference values.
function numbers(source){
  return (source||'').split(',').slice(0,7).map(value=>{
    const number=Number(value.trim())
    return Number.isFinite(number)?clamp(number,-1e10,1e10):0
  })
}
const signed=n===3||n===4
const series=numbers(words[1]).map(value=>signed?value:abs(value))
const length=series.length
const reference=numbers(words[4]).map(value=>abs(value))
const labels=(words[2]||'').split(',')
const suffix=words[3]||''
const label=i=>labels[i]?.trim()||String(i+1)
const ref=i=>reference[i]||0
const format=value=>String(Math.round(value*100)/100)
const metric=value=>format(value)+(suffix?' '+suffix:'')
const total=series.reduce((a,b)=>a+b,0)
const ratio=i=>total?series[i]/total:0
const peak=max(1,...series.map(abs))
const common=max(peak,...reference)
const hover=active?clamp(floor((mx+406)*length/812),0,length-1):-1
const automatic=floor(fract(t/8)*length)
const selection=hasFocus?focusIndex:hover>=0?hover:chosen>=0?chosen:automatic
const pick=clamp(selection,0,length-1)
const amount=series[pick]
const wave=ease(.5+.5*S(t*3))
const white='#f4f5fa',muted='#c4c7d2',grid='#ffffff20',track='#303642',paper='#141720'
const width=812/length
const X=i=>-406+(i+.5)*width
const row=i=>-140+(i+.5)*290/length
const inkAt=i=>i===pick?k:'#727d94'
const barAt=i=>gradient(0,-140,0,160,[inkAt(i),i===pick?k+'77':'#4f586a'])
function line(x1,y1,x2,y2,colour=grid,size=1){
  path([[x1,y1],[x2,y2]],colour,size)
}
function circle(X,Y,r,colour,weight,start=0,extent=T){
  c.beginPath();c.arc(X,Y,r,start,start+extent)
  c.lineWidth=weight;c.strokeStyle=colour;c.stroke()
}
function node(X,Y,i,r=8){
  if(pick===i)disc(X,Y,r+8+wave*6,soft)
  disc(X,Y,r+2,paper)
  disc(X,Y,r,inkAt(i))
  if(pick===i)disc(X,Y,3,white)
}
function rules(){
  for(let j=0;j<5;j++)line(-404,145-70*j,404,145-70*j)
}
function aligned(value,X,Y,sz,colour,limit,align='left'){
  c.font=font(sz,550);c.textBaseline='middle'
  c.textAlign=align;c.fillStyle=colour;c.fillText(value,X,Y,limit)
}
function segment(i){
  return series.slice(0,i).reduce((a,b)=>a+b,0)/(total||1)
}
let reading=metric(amount)
box(-452,-263,904,534,31,'#00000038')
box(-452,-269,904,534,31,gradient(-412,-269,383,265,['#232834',paper,'#0f131d']),'#ffffff33')
aligned(text,-405,-216,30,white,459)
line(-406,-174,406,-174)
c.lineJoin='round';c.lineCap='round'
switch(n){
  case 0:{
    const axes=max(3,length)
    const position=(i,r)=>[r*S(T*i/axes),5-r*C(T*i/axes)]
    const polygon=r=>Array.from({length:axes+1},(_,i)=>position(i,r))
    const steps=3+floor(5*f)
    for(let j=1;j<=steps;j++)path(polygon(126*j/steps),grid,1)
    const points=series.map((value,i)=>position(i,126*value/max(peak,suffix==='%'?100:1)))
    for(let j=0;j<length;j++){
      const [a,b]=position(j,126)
      line(0,5,a,b,j===pick?mid:grid,2)
      const [u,v]=position(j,152)
      type(label(j),u*1.44,v,17,j===pick?k:muted,146)
    }
    if(length>=3)path(points,soft,1,true)
    path([...points,points[0]],k,3)
    points.forEach(([a,b],i)=>node(a,b,i,6))
    break
  }
  case 1:{
    const left=segment(1)*800
    const inset=1+f*5
    for(let i=0;i<length;i++){
      const X0=i?-400+left:-400
      const B=i?260*series[i]/(total-series[0]||1):260
      const Y=i?-125+260*(segment(i)-segment(1))/(1-segment(1)||1):-125
      const A=i?800-left:left
      if(A<=2*inset||B<=2*inset||!series[i])continue
      box(X0+inset,Y+inset,A-2*inset,B-2*inset,8,barAt(i))
      if(B>31&&A>56)type(label(i),X0+A*.5,Y+B*.5,20,white,A-30)
    }
    break
  }
  case 2:{
    rules()
    series.forEach((value,i)=>{
      const Y=145-252*value/peak
      line(X(i),145,X(i),Y,inkAt(i),4)
      node(X(i),Y,i,7+f*15)
      type(format(value),X(i),Y-35,18,white,width-14)
    })
    break
  }
  case 3:{
    line(0,-140,0,150,muted)
    const size=(10+21*f)*min(1,7/length)
    series.forEach((value,i)=>{
      const edge=327*value/peak
      box(min(0,edge),row(i)-size/2,abs(edge),size,5,inkAt(i))
      type((value>0?'+':'')+format(value),edge+(value<0?-36:36),row(i),18,white,61)
    })
    break
  }
  case 4:{
    rules()
    const sums=series.map((_,i)=>series.slice(0,i+1).reduce((a,b)=>a+b,0))
    const base=min(0,...sums),span=max(1,max(0,...sums)-base)
    const Y=value=>145-270*(value-base)/span
    const points=[[-406,Y(0)]]
    sums.forEach((value,i)=>{
      points.push([X(i),Y(sums[i-1]||0)],[X(i),Y(value)])
    })
    points.push([406,Y(total)])
    c.save();c.globalAlpha=.16+.54*f
    path([...points,[406,Y(0)]],k,1,true);c.restore()
    path(points,k,4)
    node(X(pick),Y(sums[pick]),pick)
    reading=metric(sums[pick])
    break
  }
  case 5:{
    c.lineCap='butt'
    circle(0,121,213,track,69,PI,PI)
    series.forEach((value,i)=>{
      const start=PI+PI*segment(i),span=PI*ratio(i)
      const gap=min(span*.28,.005+f*.063)
      circle(0,121,213,inkAt(i),i===pick?74:61,start+gap*.5,span-gap)
    })
    type(format(100*ratio(pick))+'%',0,54,57,white,254)
    type(label(pick),0,110,20,muted,264)
    break
  }
  case 6:{
    const bearings=['N','NE','E','SE','S','SW','W','NW']
    for(let j=1;j<=4;j++)circle(0,5,j*31,grid,1)
    series.forEach((value,i)=>{
      const key=bearings.indexOf(label(i).toUpperCase())
      const angle=T*(key<0?i/length:key/8)-PI/2
      const size=125*value/peak
      const span=.11+.24*f
      c.beginPath();c.moveTo(0,5);c.arc(0,5,size,angle-span,angle+span)
      c.fillStyle=inkAt(i);c.fill()
      type(label(i),161*C(angle),5+148*S(angle),17,muted,88)
    })
    break
  }
  case 7:{
    series.forEach((value,i)=>{
      const X1=-225+610*ref(i)/common,X2=-225+610*value/common
      aligned(label(i),-401,row(i),18,muted,140)
      line(-225,row(i),390,row(i))
      line(X1,row(i),X2,row(i),inkAt(i),5)
      circle(X1,row(i),5+6*f,white,2)
      node(X2,row(i),i,6+6*f)
    })
    reading=metric(amount)+' / '+format(ref(pick))+' planned'
    break
  }
  case 8:{
    const r=min(95,width*.41)
    series.forEach((value,i)=>{
      circle(X(i),0,r,track,7+12*f)
      circle(X(i),0,r,inkAt(i),7+12*f,-PI/2,T*clamp(value/100))
      type(format(value)+'%',X(i),0,r*.39,white,r*1.46)
    })
    break
  }
  case 9:{
    const count=min(180,Math.ceil(total))
    const cols=max(1,Math.ceil(sqrt(count*2.65)))
    const rows=Math.ceil(count/cols),step=min(745/cols,274/(rows||1))
    let idx=0
    for(let j=0;j<count;j++){
      while(idx<length-1&&(j+.5)/count>=segment(idx+1))idx++
      const a=(j%cols-(cols-1)/2)*step,b=(floor(j/cols)-(rows-1)/2)*step
      disc(a,b,step*(.19+f*.22),idx===pick?k:track)
    }
    break
  }
  case 10:{
    rules()
    for(let j=0;j<=6;j++)line(-400+j*133,-135,-400+j*133,145)
    const maxHours=max(1,...reference)
    series.forEach((value,i)=>{
      const a=-350+700*ref(i)/maxHours,b=113-209*value/peak
      if(i===pick){line(a,b,a,145,mid,2);line(-404,b,a,b,mid,2)}
      node(a,b,i,9+15*f)
      type(label(i),a,b-35,17,white,105)
    })
    reading=format(ref(pick))+' h  /  '+metric(amount)
    break
  }
  case 11:{
    series.forEach((value,i)=>{
      const r=137-i*111/length,weight=(.35+.4*f)*min(23,111/length)
      circle(-117,5,r,track,weight)
      circle(-117,5,r,inkAt(i),weight,-PI/2,T*clamp(value/100))
      if(value>100)circle(-117,5,r,white,weight*.48,-PI/2,T*clamp((value-100)/100))
      disc(111,row(i),6,inkAt(i))
      aligned(label(i),135,row(i),18,white,112)
      aligned(format(value)+'%',340,row(i),19,inkAt(i),84,'right')
    })
    break
  }
  case 12:{
    rules()
    series.forEach((value,i)=>{
      const height=value*(168+f*80)/peak
      box(X(i)-width*.5,145-height,width,height,0,barAt(i),paper)
      type(format(value),X(i),121-height,19,white,width-10)
    })
    break
  }
  case 13:{
    const ordinate=rank=>-110+233*clamp((rank-1)/max(1,common-1))
    for(let j=0;j<length;j++){
      const i=(pick+1+j)%length,a=ordinate(ref(i)),b=ordinate(series[i])
      c.beginPath();c.moveTo(-217,a);c.bezierCurveTo(90,a,-90,b,217,b)
      c.lineWidth=2+f*6;c.strokeStyle=inkAt(i);c.stroke()
      node(-217,a,i,6);node(217,b,i,6)
      aligned(format(ref(i))+'  '+label(i),-395,a,17,white,158)
      aligned(label(i)+'  '+format(series[i]),395,b,17,white,158,'right')
    }
    reading=format(ref(pick))+' → '+format(amount)
    break
  }
  case 14:{
    const sumRef=reference.slice(0,length).reduce((a,b)=>a+b,0)||1
    let before=-127,after=-127
    series.forEach((value,i)=>{
      const old=ref(i)*265/sumRef,newSize=ratio(i)*265
      const space=min(old*.3,newSize*.3,2+f*11)
      c.beginPath();c.moveTo(-312,before)
      c.bezierCurveTo(20,before,-20,after,312,after)
      c.lineTo(312,after+newSize-space)
      c.bezierCurveTo(-20,after+newSize-space,20,before+old-space,-312,before+old-space)
      c.fillStyle=gradient(-312,0,312,0,[inkAt(i),inkAt(i)+'65',inkAt(i)])
      c.fill()
      if(old>23)type(format(100*ref(i)/sumRef)+'%',-358,before+old*.5,16,white,77)
      if(newSize>23)type(format(100*ratio(i))+'%',358,after+newSize*.5,16,white,77)
      before+=old;after+=newSize
    })
    reading=format(100*ref(pick)/sumRef)+'% → '+format(100*ratio(pick))+'%'
    break
  }
  case 15:{
    for(let j=0;j<=6;j++)line(-230+617*j/6,-140,-230+617*j/6,150)
    series.forEach((value,i)=>{
      const start=-230+617*ref(i)/common,end=-230+617*value/common
      aligned(label(i),-398,row(i),18,muted,142)
      const height=10+min(20,138/length)*f
      box(min(start,end),row(i)-height/2,abs(end-start),height,6,inkAt(i))
      disc(start,row(i),4,white);disc(end,row(i),4,white)
    })
    reading=suffix+' '+format(ref(pick))+' – '+format(amount)
    break
  }
  case 16:{
    const radii=series.map(value=>sqrt(value/peak))
    const gap=6+f*17
    const scale=min(118,(808-gap*(length-1))/max(.01,2*radii.reduce((a,b)=>a+b,0)))
    const used=radii.reduce((sum,r)=>sum+2*r*scale,0)+gap*(length-1)
    let cursor=-used/2
    line(-405,126,405,126)
    radii.forEach((r,i)=>{
      const size=r*scale
      disc(cursor+size,126-size,size,barAt(i))
      if(size>21)type(format(series[i]),cursor+size,126-size,22,white,size*1.7)
      cursor+=2*size+gap
    })
    break
  }
  case 17:{
    rules()
    const points=series.map((value,i)=>[X(i),130-228*value/peak])
    path(points,gradient(-411,0,411,0,[k+'65',k]),3+f*7)
    points.forEach(([a,b],i)=>{
      line(a,b+9,a,145,grid,2)
      node(a,b,i,9)
      type(metric(series[i]),a,b-30,18,white,width-12)
    })
    break
  }
  case 18:{
    const size=min(78,width*.73)*(.5+.5*f)
    line(-406,7,406,7,muted)
    series.forEach((value,i)=>{
      const revenue=126*value/common,cost=126*ref(i)/common
      box(X(i)-size/2,4-revenue,size,revenue,[6,6,0,0],inkAt(i))
      box(X(i)-size/2,10,size,cost,[0,0,6,6],track,inkAt(i))
    })
    reading=(amount>ref(pick)?'+':'')+metric(amount-ref(pick))+' net'
    break
  }
  case 19:{
    rules()
    const upper=series.map((v,i)=>[X(i),135-251*max(v,ref(i))/common])
    const lower=series.map((v,i)=>[X(i),135-251*min(v,ref(i))/common])
    c.save();c.globalAlpha=.16+f*.6
    path([...upper,...lower.slice().reverse()],k,1,true)
    c.restore()
    path(upper,k,4);path(lower,white,3)
    line(X(pick),upper[pick][1],X(pick),lower[pick][1],white,2)
    node(...upper[pick],pick);node(...lower[pick],pick)
    reading=format(min(amount,ref(pick)))+' – '+metric(max(amount,ref(pick)))
    break
  }
}
aligned(label(pick)+'    '+reading,405,-216,23,white,335,'right')
for(let i=0;i<length;i++){
  const a=X(i)
  box(a-width*.5+4,176,width-8,65,12,pick===i?k+'1f':'#ffffff04',pick===i?mid:grid)
  type(label(i),a,197,16,muted,width-22,480)
  type(format(series[i]),a,222,19,white,width-18,650)
  hotspot(i,a,208,width-6,66)
}
const focal=X(pick)
box(focal-width*.31,239,width*.62,3.5,2,k)
disc(focal+width*.29*(wave*2-1),241,4,white)
