import * as T from 'three'

// Every finish is baked once, on first use. Only the colour plate is sRGB.
// Normal and packed G=roughness, B=metalness are linear glTF data.
const library = new Map()
const byte = n => Math.max(0, Math.min(255, Math.round(n)))
function plate(bytes, w, h, name, repeatY, colour = false) {
  const map = new T.DataTexture(bytes, w, h, T.RGBAFormat)
  map.name = name
  if (colour) map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(1, repeatY)
  map.generateMipmaps = true
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}

function surface(kind) {
  if (library.has(kind)) return library.get(kind)
  const metal = kind === 'brushed', shell = kind === 'cladding', cast = kind === 'cast'
  const w = metal || shell ? 512 : 256, h = shell ? 256 : w
  const rgb = new Uint8Array(w*h*4), packed = new Uint8Array(w*h*4), normal = new Uint8Array(w*h*4)
  const relief = new Float32Array(w*h)
  let seed = 35091
  const noise = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296 - .5)
  // Low frequency vertical run-off on the coated steel courses.
  const streak = new Float32Array(w)
  let tail = 0
  for (let x=0;x<w;x++) streak[x] = tail = tail*.88 + noise()
  for (let y=0;y<h;y++) {
    const brush = noise(), course = Math.floor(y/32)
    const joint = Math.min(y%32,32-y%32)
    let trail = 0
    for (let x=0;x<w;x++) {
      const i = y*w+x, k = i*4, grain = noise()
      let tone, roughness, depth
      if (metal) {
        // Rows follow the local machining direction. Long grooves catch light,
        // while neighbouring bands differ more in roughness than in colour.
        trail = .965*trail + grain
        tone = 240 + 8*brush + 2*trail + 4*grain
        roughness = 204 + 58*brush + 13*trail + 22*noise()
        depth = .18*trail + .48*brush + .1*noise()
      } else if (shell) {
        const edge = (x+(course%2)*64)%128
        const weld = edge===0 || joint===0
        const base = Math.max(0,1-8*y/h)
        const rim = Math.max(0,1-16*(1-y/h))
        const stain = Math.max(0,streak[x])*(1+(32-y%32)/32)
        tone = 239 + 5*grain - (weld?18:0) - 49*base - 39*rim - stain*7 - (joint<3?6:0)
          + 3*Math.cos(course*2.07+Math.floor((x+(course%2)*64)/128)*1.8)
        roughness = 186 + 25*noise() + 15*stain + (weld?44:0)
        depth = grain*.11 + (weld?.54:0) + .11*Math.sin(x*.098+course)
      } else {
        const pit = cast && noise()>.467
        tone = 243+grain*(cast?17:7)-(pit?31:0)
        roughness = 209+noise()*(cast?67:40)+(pit?28:0)
        depth = grain*(cast?.75:.37)-(pit?.8:0)
      }
      rgb[k]=rgb[k+1]=rgb[k+2]=byte(tone)
      packed[k]=packed[k+2]=rgb[k+3]=packed[k+3]=255
      packed[k+1]=byte(roughness)
      relief[i]=depth
    }
  }
  for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
    const k=(y*w+x)*4
    const u=relief[y*w+(x+w-1)%w]-relief[y*w+(x+1)%w]
    const v=relief[((y+h-1)%h)*w+x]-relief[((y+1)%h)*w+x]
    const scale=127/Math.sqrt(1+u*u+v*v)
    normal[k]=byte(128+u*scale)
    normal[k+1]=byte(128+v*scale)
    normal[k+2]=byte(128+scale)
    normal[k+3]=255
  }
  // The tank shell's lathed profile uses its first of four UV spans for the outer wall.
  const repeat=shell?4:metal?2:1
  const mr=plate(packed,w,h,kind+'-mr',repeat)
  const maps={
    map:plate(rgb,w,h,kind+'-base',repeat,true),
    normalMap:plate(normal,w,h,kind+'-normal',repeat),
    metalnessMap:mr,roughnessMap:mr
  }
  library.set(kind,maps)
  return maps
}

export function industrial(color, kind, metalness, roughness, relief, side=T.FrontSide) {
  const material=new T.MeshStandardMaterial({
    color,metalness,roughness,side,...surface(kind),
    normalScale:new T.Vector2(relief,relief)
  })
  material.name=kind
  return material
}

