import {cues} from './sound/cues.js?v=2.3.1'

// All effects are recordings. UI navigation and unsuccessful exploration are quiet.
export class Soundscape {
  constructor(){
    this.buffers=new Map()
    this.settings={}
    this.wanted=null
    this.loop=null
    this.active=new Map()
    this.serial=0
    document.addEventListener('visibilitychange',()=>{
      if(!this.ctx)return
      if(document.hidden)this.ctx.suspend().catch(()=>{})
      else this.init()
    })
    window.addEventListener('pagehide',()=>this.ctx?.suspend().catch(()=>{}))
    window.addEventListener('pageshow',()=>{if(this.ctx&&!document.hidden)this.init()})
  }

  init(){
    if(!this.ctx){
      const AudioAPI=window.AudioContext||window.webkitAudioContext
      if(!AudioAPI)return
      try { this.ctx=new AudioAPI() } catch { return }
      this.output=this.ctx.createGain()
      this.beds=this.ctx.createGain()
      this.effects=this.ctx.createGain()
      this.beds.connect(this.output)
      this.effects.connect(this.output)
      this.output.connect(this.ctx.destination)
      this.configure(this.settings,true)
      this.buffer('actions')
    }
    if(this.ctx.state!=='running'&&!document.hidden)this.ctx.resume().catch(()=>{})
  }

  configure({volume,ambience,foley},instant=false){
    this.settings={volume,ambience,foley}
    if(!this.ctx)return
    const now=this.ctx.currentTime
    for(const [node,value] of [[this.output,volume],[this.beds,ambience],[this.effects,foley]]){
      node.gain.cancelScheduledValues(now)
      if(instant)node.gain.value=value
      else node.gain.setTargetAtTime(value,now,.018)
    }
  }

  buffer(name){
    if(!this.buffers.has(name)){
      const url=new URL('./sound/'+name+'.mp3',import.meta.url)
      const loading=fetch(url).then(r=>{
        if(!r.ok)throw Error('Sound unavailable')
        return r.arrayBuffer()
      }).then(bytes=>this.ctx.decodeAudioData(bytes)).catch(()=>{
        this.buffers.delete(name)
        return null
      })
      this.buffers.set(name,loading)
    }
    return this.buffers.get(name)
  }

  // A late network response must never restart the previous room.
  async room(name){
    this.wanted=name
    if(!this.ctx||this.loop?.name===name)return
    const buffer=await this.buffer(name)
    if(this.wanted!==name||this.loop?.name===name)return
    this.fadeOut()
    if(!buffer)return
    const source=this.ctx.createBufferSource()
    const level=this.ctx.createGain()
    source.buffer=buffer
    source.loop=true
    const now=this.ctx.currentTime
    level.gain.value=0
    level.gain.setTargetAtTime(1,now,.4)
    source.connect(level).connect(this.beds)
    source.start(now)
    this.loop={name,source,level}
  }

  fadeOut(){
    if(!this.loop)return
    const {source,level}=this.loop,now=this.ctx.currentTime
    level.gain.setTargetAtTime(0,now,.21)
    source.stop(now+1.35)
    this.loop=null
  }

  stop(){
    this.wanted=null
    this.serial++
    this.fadeOut()
    if(!this.ctx)return
    for(const {level,source} of this.active.values()){
      const now=this.ctx.currentTime
      level.gain.cancelScheduledValues(now)
      level.gain.setTargetAtTime(0,now,.014)
      source.stop(now+.09)
    }
    this.active.clear()
  }

  async play(id,{gain=1,rate=1,delay=0,track=id}={}){
    if(!this.ctx||!this.settings.volume||!this.settings.foley||document.hidden)return
    const serial=this.serial,when=this.ctx.currentTime
    const buffer=await this.buffer('actions')
    if(!buffer||document.hidden||this.serial!==serial)return
    const now=this.ctx.currentTime
    if(now-when>.55)return
    const previous=this.active.get(track)
    if(previous){
      if(now-previous.when<.045)return
      previous.level.gain.setTargetAtTime(0,now,.012)
      previous.source.stop(now+.07)
    }
    const source=this.ctx.createBufferSource()
    const level=this.ctx.createGain()
    const [offset,duration]=cues[id]
    const start=now+delay
    source.buffer=buffer
    source.playbackRate.value=rate
    level.gain.value=gain
    source.connect(level).connect(this.effects)
    this.active.set(track,{source,level,when:now})
    source.onended=()=>{
      if(this.active.get(track)?.source===source)this.active.delete(track)
    }
    source.start(start,offset,duration)
  }

  reply(){
    for(const [i,id] of ['short','short','long'].entries()){
      this.play(id,{rate:i===2 ? .66 : .82,delay:.38+i*.45,gain:.68,track:'echo'+i})
    }
  }
}
