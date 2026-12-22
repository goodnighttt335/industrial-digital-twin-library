// From Goodnight Twin harbor.ts, MIT. Restore procedural river shading omitted by GLB.
export function riverSurface(river){
 if(!river)return
  let phase = { value: 0 },
    night = { value: 0 };
  river.material.onBeforeCompile = (s) => {
    s.uniforms.phase = phase;
    s.uniforms.night = night;
    s.fragmentShader =
      "uniform float phase,night;float hashWave(vec2 v){vec3 q=fract(vec3(v.xyx)*.1031);q+=dot(q,q.zxy+33.33);return fract((q.x+q.y)*q.z);}float swell(vec2 v){vec2 a=floor(v),b=smoothstep(vec2(0.),vec2(1.),fract(v));return mix(mix(hashWave(a),hashWave(a+vec2(1.,0.)),b.x),mix(hashWave(a+vec2(0.,1.)),hashWave(a+1.),b.x),b.y);}\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
 #include <color_fragment>
 vec2 w=vMapUv;float a=phase*.75;
 vec2 wp=w*vec2(3150.,221.);
 float wave=swell(wp*vec2(.45,2.1)+vec2(.4*a,a))+swell(wp*vec2(1.1,5.)-vec2(a,a))*.5+swell(wp*vec2(.15,.34)-vec2(.23*a,0.))*.55;
 float p=(wave-1.)*2.2;
 diffuseColor.rgb*=.86+.23*p+.08*cos(w.y*203.+sin(w.x*285.));
 float u=w.x*3150.-1575.+p*1.87;
 float n=fract(sin(dot(floor(w*vec2(1800.,550.)),vec2(34.,107.)))*1468.237);
 float m=pow(.5+.5*cos(.39*u+sin(.073*u)*6.+3.1*p),3.)*n;
 m*=.48+.37*sin(u*.138)+.15*sin(.76*u);
 float ripple=p;
 float inland=pow(w.y,5.);
 float shine=pow(max(0.,1.-abs(w.x-.45)*8.),6.)*pow(max(.01,abs(p)*.49),4.);
 diffuseColor.rgb*=.84+.29*ripple;
 totalEmissiveRadiance+=vec3(.94,.73,.44)*night*m*inland*.56+vec3(.34,.56,.68)*night*inland*(.047+.012*ripple)+vec3(1.,.89,.68)*shine*(1.-night)*.34;
 
 `.replace("vMapUv", "vUv"),
      );
  };
  river.material.onBeforeCompile=((prior)=>function(shader,renderer){
    prior.call(this,shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace("#include <tonemapping_fragment>",`

    if(cameraPosition.y>120.){gl_FragColor.rgb*=vec3(.78,.85,.91);}
    #include <tonemapping_fragment>`)
  })(river.material.onBeforeCompile)
  river.material.defines = { USE_UV: "" };
 return t=>{phase.value=t}
}