// La pupille, les fibres et le reflet restent ceux de l’illustration d’origine.
(()=>{
  const eye=document.querySelector('.iris')
  const image=eye.querySelector('img')
  const canvas=eye.querySelector('canvas')
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  // Limites dans le repère du dessin. Les paupières restent hors du masque.
  const width=1536, height=1024, radiusX=128, radiusY=78
  const cx=768,cy=494,left=240,top=300
  const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
  const opening=new Path2D('M 243 563 C 418 483 568 345 758 343 C 949 339 1100 472 1263 540 C 1082 550 975 681 764 681 C 556 681 460 531 248 592 Z')
  // Le bord du masque reprend les courbes des deux paupières.
  function aperture(w,h,originX,originY,softness){
    const mask=surface(w,h)
    const m=mask.getContext('2d')
    m.translate(-originX,-originY)
    m.filter='blur('+softness+'px)'
    m.fill(opening)
    return mask
  }
  let globe,windowMask,glint
  const lightX=808,lightY=459,pad=20
  // Séparer le reflet cornéen de la texture de l'iris une seule fois.
  // L'autre bord de la pupille donne la luminosité de fond sous le reflet.
  function isolateGlint(g,ox,oy){
    const size=2*pad+1,x=lightX-ox-pad,y=lightY-oy-pad
    glint=surface(size,size)
    const l=glint.getContext('2d')
    const face=g.getImageData(x,y,size,size)
    const other=g.getImageData(2*cx-lightX-ox-pad,y,size,size)
    const shine=l.createImageData(size,size)
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const a=4*(j*size+i),b=4*(j*size+size-1-i)
      const weight=Math.min(1,Math.max(0,(pad-Math.hypot(i-pad,j-pad))/10))
      for(let k=0;k<3;k++){
        const value=Math.round(weight*Math.max(0,face.data[a+k]-other.data[b+k]))
        face.data[a+k]-=value
        shine.data[a+k]=value
      }
      shine.data[a+3]=255
    }
    g.putImageData(face,x,y)
    l.putImageData(shine,0,0)
  }
  function fadeEdge(context,w,h,x,y,inner,outer){
    const fade=context.createRadialGradient(x,y,inner,x,y,outer)
    fade.addColorStop(0,'black')
    fade.addColorStop(1,'transparent')
    context.globalCompositeOperation='destination-in'
    context.fillStyle=fade
    context.fillRect(0,0,w,h)
    context.globalCompositeOperation='source-over'
  }
  // Réserve de texture au-delà des paupières pour les regards extrêmes.
  const halfW=720,halfH=340
  // Prolonger la maille à sa taille d'origine dans les zones cachées au repos.
  // Les petites variations sont déterministes pour éviter tout scintillement.
  function extendFibres(body){
    body.fillStyle='#160f20'
    body.fillRect(0,0,globe.width,globe.height)
    const patches=[414,1017].map(x=>{
      const patch=surface(104,132),p=patch.getContext('2d')
      p.drawImage(image,x,445,104,132,0,0,104,132)
      fadeEdge(p,104,132,52,66,23,52)
      return patch
    })
    body.save()
    body.globalAlpha=.83
    for(let i=-12;i<=12;i++)for(let j=-5;j<=5;j++){
      const phase=i*37+j*17
      const x=halfW+i*59+10*Math.sin(phase)
      const y=halfH+j*59+11*Math.cos(phase)
      body.setTransform(1,0,0,1,x,y)
      body.rotate(.52*Math.sin(i+3*j))
      body.scale(1.43,1.43)
      body.drawImage(patches[i<0?0:1],-52,-66)
    }
    body.restore()
  }
  function prepare(){
    // Assembler le globe entier une seule fois dans le repère du dessin.
    // Les bandes latérales prolongent la trame derrière les paupières.
    globe=surface(2*halfW,2*halfH)
    const body=globe.getContext('2d')
    extendFibres(body)
    // Restaurer les fibres fines des côtés, en excluant les cils du dessin.
    const sides=surface(globe.width,globe.height),s=sides.getContext('2d')
    s.drawImage(image,halfW-cx,halfH-cy)
    s.globalCompositeOperation='destination-in'
    const inside=surface(globe.width,globe.height),a=inside.getContext('2d')
    a.translate(halfW,halfH+13)
    a.scale(.90,.66)
    a.translate(-cx,-cy)
    a.filter='blur(15px)'
    a.fill(opening)
    s.drawImage(inside,0,0)
    body.drawImage(sides,0,0)
    const radius=277
    const w=2*radius,h=w,ox=cx-radius,oy=cy-radius
    const disk=surface(w,h),g=disk.getContext('2d')
    // Compléter le haut et le bas du disque avec ses propres fibres latérales.
    g.save()
    g.translate(radius,radius)
    g.rotate(Math.PI/2)
    g.drawImage(image,-cx,-cy)
    g.restore()
    // Le fondu se fait à l'intérieur des paupières pour laisser leur ombre fixe.
    const face=surface(w,h),f=face.getContext('2d')
    f.drawImage(image,-ox,-oy)
    f.globalCompositeOperation='destination-in'
    const blend=surface(w,h),b=blend.getContext('2d')
    b.translate(radius,radius)
    b.scale(1,.76)
    b.translate(-cx,-cy)
    b.filter='blur(19px)'
    b.fill(opening)
    f.drawImage(blend,0,0)
    g.drawImage(face,0,0)
    fadeEdge(g,w,h,radius,radius,230,radius)
    body.drawImage(disk,halfW-radius,halfH-radius)
    isolateGlint(body,cx-halfW,cy-halfH)
    windowMask=aperture(canvas.width,canvas.height,left,top,3)
    const m=windowMask.getContext('2d')
    const corners=m.createLinearGradient(0,0,canvas.width,0)
    for(const [p,a] of [[0,0],[.105,1],[.87,1],[.97,0]])corners.addColorStop(p,'rgba(0,0,0,'+a+')')
    m.globalCompositeOperation='destination-in'
    m.resetTransform()
    m.filter='none'
    m.fillStyle=corners
    m.fillRect(0,0,canvas.width,canvas.height)
  }
  function render(x,y){
    if(!image.complete||!image.naturalWidth)return
    ctx.clearRect(0,0,canvas.width,canvas.height)
    if(!x&&!y)return
    if(!globe)prepare()
    // Une transformation commune à toutes les fibres, à l'iris et à la pupille.
    const angle=Math.atan2(y,x)
    const cosTilt=Math.sqrt(1-(x*x+y*y)/(380*380))
    ctx.save()
    ctx.translate(cx-left+x,cy-top+y)
    ctx.rotate(angle)
    ctx.scale(cosTilt,1)
    ctx.rotate(-angle)
    ctx.drawImage(globe,-halfW,-halfH)
    ctx.restore()
    // La lumière se reflète à la surface de la cornée, devant l'iris.
    ctx.globalCompositeOperation='lighter'
    ctx.drawImage(glint,lightX-left-pad+x*.81,lightY-top-pad+y*.81)
    // Transition continue vers l'illustration intacte quand le regard se recentre.
    ctx.globalAlpha=Math.min(1,Math.hypot(x,y)/6)
    ctx.globalCompositeOperation='destination-in'
    ctx.drawImage(windowMask,0,0)
    ctx.globalAlpha=1
    ctx.globalCompositeOperation='source-over'
  }
  let mouse=null,x=0,y=0,last=0,frame=0
  function move(now){
    frame=0
    let tx=0,ty=0
    if(mouse&&!reduce.matches){
      const box=image.getBoundingClientRect()
      if(box.width>0&&box.height>0&&box.bottom>0&&box.top<innerHeight){
        const dx=(mouse.x-box.left)*width/box.width-cx
        const dy=(mouse.y-box.top)*height/box.height-cy
        // Une seule distance sur la droite centre-curseur. L'ellipse limite
        // la course sous les paupières sans modifier l'angle, même en diagonale.
        const d=Math.hypot(dx/radiusX,dy/radiusY)
        const reach=d ? Math.tanh(d)/d : 1
        tx=dx*reach
        ty=dy*reach
      }
    }
    const dt=last?Math.min(now-last,45):16
    last=now
    // Fixation rapide sur une nouvelle cible, puis suivi doux et précis.
    const distance=Math.hypot(tx-x,ty-y)
    const tau=mouse ? 38+23*Math.exp(-distance/24) : 125
    const ease=reduce.matches?1:1-Math.exp(-dt/tau)
    x+=(tx-x)*ease
    y+=(ty-y)*ease
    if(Math.hypot(tx-x,ty-y)>.14)frame=requestAnimationFrame(move)
    else{x=tx;y=ty;last=0}
    render(x,y)
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(move)}
  function reset(){mouse=null;schedule()}
  image.addEventListener('load',schedule)
  window.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||reduce.matches)return reset()
    mouse={x:e.clientX,y:e.clientY}
    schedule()
  },{passive:true})
  document.documentElement.addEventListener('pointerleave',reset)
  window.addEventListener('pointercancel',reset)
  window.addEventListener('blur',reset)
  document.addEventListener('visibilitychange',reset)
  reduce.addEventListener('change',reset)
  window.addEventListener('resize',schedule)
  window.addEventListener('scroll',schedule,{passive:true})
  new ResizeObserver(schedule).observe(eye)
})()
