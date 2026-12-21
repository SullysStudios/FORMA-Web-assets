// All masks cover the same registration frame, including when two photos are supplied.
const span=900,height=506
const travel=manual?flip:active?ease(clamp(.5+mx/834)):ease(clamp(.5+.59*S(t*1.19+.62)))
const hand=active?mx/500:S(t*.78)*.23
const touch=active?my/300:C(t*.63)*.18
const stageX=span/2,stageY=height/2
const mask=(paint)=>{
  c.save()
  c.clip()
  paint()
  c.restore()
}
function rectangle(left,top,width,depth){
  c.beginPath()
  c.rect(left,top,width,depth)
}
function polygon(points){
  c.beginPath()
  points.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b))
  c.closePath()
}
function frame(which){
  const hue=which?dark:k, inverse=which?k:dark
  const cx=(which?-1:1)*(210+hand*18),cy=touch*27
  const title=words[which]||words[0]||''
  if(photo(which,-stageX,-stageY,span,height))return
  const light=which?gradient(-350,-265,430,205,['#101018',k+'55','#211f35']):gradient(-460,-268,430,250,[pale,k,k,k])
  box(-stageX,-stageY,span,height,0,hue)
  box(-stageX,-stageY,span,height,0,light)
  c.save()
  c.translate(cx,cy)
  c.rotate(t*.055*(which?-1:1))
  switch(n%10){
    case 0:
      for(let i=0;i<11;i++){
        c.rotate(.29)
        path([[-80,-162],[80,-162],[80,162],[-80,162],[-80,-162]],inverse,5)
      }
      break
    case 1:
      disc(0,0,136,inverse)
      disc(-43,-23,119,hue)
      for(let i=0;i<4;i++){
        c.rotate(.17);c.beginPath();c.ellipse(0,0,202,56,0,0,T)
        c.lineWidth=1+i;c.strokeStyle=inverse;c.stroke()
      }
      break
    case 2:
      for(let i=0;i<10;i++){
        const r=179-17*i
        disc(.9*i*i,-3*i,r,i%2?hue:inverse)
      }
      break
    case 3:
      for(let i=0;i<8;i++){
        c.rotate(PI/4)
        box(-32,-180,64,167,32,inverse)
      }
      disc(0,0,51,hue)
      break
    case 4:
      for(let i=0;i<15;i++){
        const ridge=[]
        for(let j=-21;j<=21;j++)ridge.push([j*9,147+i*-14-105*exp(-((j-i*.8+6)**2)/70)+18*S(.32*j+i*.2)])
        path(ridge,inverse,5)
      }
      break
    case 5:
      for(let i=0;i<3;i++){
        c.rotate(T/3)
        path([[0,-188],[65,0],[-126,-40]],inverse,1,true)
      }
      break
    case 6:
      for(let i=0;i<64;i++){
        c.rotate(T/64)
        path([[0,-61],[20,-145-27*C(i*T/16)]],inverse,5)
      }
      break
    case 7:
      for(let i=-5;i<=5;i++){
        c.save();c.translate(i*29,17*S(i*.76));c.rotate(.3)
        box(-11,-138,23,276,8,inverse)
        c.restore()
      }
      break
    case 8:
      for(let i=0;i<9;i++){
        c.rotate(.17)
        const side=261-i*21
        box(-side/2,-side/2,side,side,4,i%2?hue:inverse)
      }
      break
    case 9:
      for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
        const r=hypot(a,b)
        if(r<=4.4)disc(a*37,b*37,10+7*S(r*1.3-t),inverse)
      }
      break
  }
  c.restore()
  type(title,-cx,0,98,which?pale:dark,365,760)
}
function drawChange(){
  const edge=-stageX+span*travel
  const rise=stageY-height*travel
  const curve=4*travel*(1-travel)
  const paint=()=>frame(1)
  frame(0)
  if(travel<.001)return
  if(travel>.999){paint();return}
  if(n===0){
    const teeth=[]
    const depth=8+28*f
    for(let i=-15;i<15;i++){
      const xCoord=edge+curve*(i%2?depth:-depth)
      teeth.push([xCoord,i*18],[xCoord,i*18+18])
    }
    polygon([[-510,-270],...teeth,[-510,270]])
    mask(paint)
    path(teeth,pale,4)
    const pull=touch*185
    box(edge-26,pull-38,52,76,18,k,pale)
    box(edge-9,pull-29,18,49,9,dark,pale)
  }else if(n===1){
    const radius=573*travel
    const cx=(330+hand*44)*(1-travel),cy=curve*f*145*(touch-.35)
    c.beginPath();c.arc(cx,cy,radius,0,T);mask(paint)
    for(let i=0;i<4;i++){
      c.beginPath();c.arc(cx,cy,radius+i*(4+f*6),0,T)
      c.lineWidth=i?1.5:4;c.strokeStyle=i?pale:k;c.stroke()
    }
  }else if(n===2){
    function islands(add){
      c.beginPath()
      for(let i=0;i<19;i++){
        const px=stageX*(rnd(i+17)*2-1)+hand*19,py=stageY*(rnd(i+54)*2-1)
        const r=add+travel*(.2+1.3*travel)*(.64+f*.45)*415*clamp(travel*3-rnd(i+16)*.4)
        c.moveTo(px+r,py);c.arc(px,py,r,0,T)
      }
    }
    islands(12*curve);c.fillStyle='#fff7e299';c.fill()
    islands(0);mask(paint)
  }else if(n===3){
    const gap=24+68*f
    const shift=travel*(height+gap)
    box(-stageX,-stageY,span,height,0,dark)
    for(let i=0;i<2;i++){
      c.save();c.translate(0,(height+gap)*i-shift)
      rectangle(-stageX,-stageY,span,height);mask(()=>frame(i))
      c.restore()
    }
    for(let j=-1;j<=1;j+=2){
      box(j*426-23,-stageY,46,height,0,dark)
      for(let i=-9;i<11;i++)box(j*426-9,33*i-shift%33,18,14,3,pale)
    }
  }else if(n===4){
    const ridge=[]
    for(let i=-270;i<=270;i+=5){
      const low=S(i*.013+hand*2+t*.4)+.38*C(i*.044)+.24*S(i*.091)
      ridge.push([edge+low*(19+f*88)*curve,i])
    }
    polygon([[-700,-270],...ridge,[-700,270]])
    mask(paint)
    for(let i=0;i<6;i++)path(ridge.map(([u,v])=>[u+curve*i*12,v]),i?mid:pale,i?2:4)
  }else if(n===5){
    const travelX=travel*stageX+curve*height*.19
    const lean=height*(.23+.57*f)*curve
    for(const side of [-1,1]){
      const cut=side*(stageX-travelX)
      polygon([[side*stageX,-stageY],[cut,-stageY],[cut+side*lean,stageY],[side*stageX,stageY]])
      mask(paint)
      path([[cut,-stageY],[cut+side*lean,stageY]],pale,5)
    }
  }else if(n===6){
    const spiral=[]
    const turns=1.2+f*3.7
    const pitch=520/turns
    for(let i=0;i<=220;i++){
      const phase=i*T/220+hand
      const radius=travel*530+curve*pitch*(.5-i/220)
      spiral.push([radius*C(phase),radius*S(phase)])
    }
    polygon(spiral);mask(paint);path(spiral,pale,2)
    for(let i=1;i<4;i++)path(spiral.map(([x1,y1])=>[x1*(1+i*.032),y1*(1+i*.032)]),mid,1.2)
  }else if(n===7){
    const size=23+f*94
    const pos=edge+size*curve*.22
    c.beginPath()
    for(let j=-65;j<=65;j++){
      const end=pos-size*rnd(j+127)*curve
      c.rect(-stageX,j*4,end+stageX,4.15)
    }
    mask(paint)
    box(pos-14,-stageY,28,height,6,gradient(pos-14,0,pos+14,0,[dark,k,pale,k,dark]))
    for(let i=0;i<38;i++)box(pos+15+rnd(i)*16,i*14-253,4+rnd(i+29)*16,2,1,mid)
  }else if(n===8){
    const rays=[]
    const phase=t*.15+hand*.19
    for(let j=0;j<32;j++){
      const radius=542*travel+(j%2?1:-1)*(23+f*105)*curve
      rays.push([radius*C(j*T/32+phase)+hand*100*curve,radius*S(j*T/32+phase)+touch*62*curve])
    }
    polygon(rays);mask(paint)
    path([...rays,rays[0]],pale,3)
  }else if(n===9){
    const slope=95+f*142
    const peak=hand*203
    const pile=[]
    for(let i=-460;i<=460;i+=4){
      const yEdge=rise+curve*(abs(i-peak)*slope/425-slope*.4+6*S(i*.08))
      pile.push([i,yEdge])
    }
    polygon([[-460,264],...pile,[460,264]])
    mask(paint)
    path(pile,pale,2)
    for(let i=0;i<210;i++){
      const [sx,sy]=pile[floor(rnd(i+54)*pile.length)]
      disc(sx,sy-curve*(3+74*fract(i*.764-t*.74)**3),1+2*rnd(317+i),i%2?pale:mid)
    }
  }else if(n===10){
    const width=27+35*f
    c.beginPath()
    for(let i=-20;i<=20;i++){
      c.rect(i*width,-stageY,width*travel+.35,height)
      c.rect(-stageX,i*width,span,width*travel+.35)
    }
    mask(paint)
    for(let i=-18;i<=18;i++)box(i*width+width*travel,-stageY,1.8,height,0,'#ffffff55')
  }else if(n===11){
    const wave=[]
    for(let j=-470;j<=470;j+=4){
      const phase=j*.011+t*1.5+hand
      wave.push([j,rise+curve*(14+f*81)*(S(phase)+.32*C(2*phase))])
    }
    polygon([[-470,260],...wave,[470,260]])
    mask(paint)
    path(wave,dark+'45',21);path(wave,pale,6)
    for(let j=0;j<wave.length;j+=3){
      const [sx,sy]=wave[j]
      disc(sx,sy-curve*rnd(j)*19,2.5*rnd(j+84)+1,pale)
    }
  }else if(n===12){
    const width=150
    for(let i=0;i<6;i++){
      const left=i*width-stageX
      const q=ease(clamp(travel*2.5-i*.30))
      if(!q)continue
      c.save();c.translate(left,0);c.scale(q,1);c.translate(-left,0)
      rectangle(left,-stageY,width+.3,height);mask(paint)
      c.globalAlpha*=((i%2?.18:.09)+.55*(1-q))*f*curve
      box(left,-stageY,width,height,0,gradient(left,0,left+width,0,[dark,'#ffffff00',dark]))
      c.restore()
    }
  }else if(n===13){
    const opening=travel*span
    const gap=(16+52*f)*curve
    c.beginPath()
    for(let i=0;i<5;i++){
      const right=opening-300*i-stageX
      const width=300-gap
      c.roundRect(right-width,-stageY-15*(1-curve),width+1,height+30*(1-curve),31*curve)
    }
    mask(paint)
    for(let i=0;i<3;i++)box(opening-300*i-stageX,-stageY,gap,height,0,mid)
  }else if(n===14){
    const pitch=22+22*f
    c.beginPath()
    for(let i=-23;i<=23;i++)for(let j=-13;j<=13;j++){
      const sx=i*pitch,sy=j*pitch
      const r=pitch*.74*clamp(2*travel-(sx+sy+760)/1520)
      c.moveTo(sx+r,sy);c.arc(sx,sy,r,0,T)
    }
    mask(paint)
  }else if(n===15){
    const thickness=49+47*f
    for(let i=0;i<Math.ceil(519/thickness);i++){
      const s=i%2?1:-1
      const from=s*hand*.42+i*.42
      const turn=T*travel
      c.beginPath();c.arc(0,0,(i+1)*thickness+.6,from,from+turn*s,s<0)
      c.arc(0,0,i*thickness,from+turn*s,from,s>0)
      c.closePath();mask(paint)
      const a=from+turn*s
      path([[i*thickness*C(a),i*thickness*S(a)],[(i+1)*thickness*C(a),(i+1)*thickness*S(a)]],k,4)
    }
  }else if(n===16){
    const r=11+19*f
    c.beginPath()
    for(let i=0;i<5;i++){
      const top=-stageY+i*height/5
      const q=ease(clamp(travel*1.6-i*.15))
      const left=i%2?stageX-q*span:-stageX
      c.rect(left,top,q*span,height/5+.2)
      for(let j=0;j<4;j++){
        const px=left+100+j*210
        if(px+r>left+q*span)break
        c.moveTo(px+r,top);c.arc(px,top,r,0,T)
      }
    }
    mask(paint)
  }else if(n===17){
    const pitch=57+67*f
    c.beginPath()
    for(let i=-10;i<=10;i++)for(let j=-11;j<=11;j++){
      const sx=i*pitch+(j%2)*pitch/2,sy=j*pitch*.5
      const r=(pitch/2+1)*clamp(1.75*travel-clamp((sx+532)/1064)*.75)
      c.moveTo(sx,sy-r);c.lineTo(sx+r,sy)
      c.lineTo(sx,sy+r);c.lineTo(sx-r,sy);c.closePath()
    }
    mask(paint)
  }else if(n===18){
    const curl=(52+f*123)*curve
    c.save();c.rotate(-.44)
    const shift=1060*travel-530
    rectangle(-580,-550,580+shift,1100)
    c.clip()
    c.rotate(.44);paint();c.restore()
    c.save();c.rotate(-.44)
    box(shift-curl,-550,curl,1100,0,gradient(shift-curl,0,shift,0,[dark+'75',pale,k,'#281b26']))
    c.restore()
  }else{
    paint()
    for(const side of [-1,1]){
      const width=(1-travel)*stageX
      const xMin=side<0?-stageX:stageX-width
      c.save()
      c.translate(side*stageX,0)
      c.scale(1-travel,1)
      c.translate(-side*stageX,0)
      rectangle(side<0?-stageX:0,-stageY,stageX+.3,height)
      mask(()=>frame(0));c.restore()
      c.globalAlpha=curve*(.39+.55*f)
      box(xMin,-stageY,width,height,0,gradient(xMin,0,xMin+width,0,side<0?[dark,'#0000',pale]:[pale,'#0000',dark]))
      c.globalAlpha=1
    }
  }
}
c.save()
box(-stageX,-stageY,span,height,22)
c.clip()
drawChange()
c.restore()
hotspot(0,0,0,span,height)
