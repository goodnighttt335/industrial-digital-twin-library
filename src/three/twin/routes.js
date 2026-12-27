// Explicit operation and material casting for every catalogue node. No name-based guesswork.
const source=`
13a grain screen:grain mill:riceMix screen:brown mill:rice sorter:rice bag:sack
13b grain silo:grain mill:brown screen:powder mill:powder
14a milk tank:milk vat:curd cutter:curd press:cheese rack:cheese
14b powder vat:dough roller:biscuit oven:cookie pack:parcel
15a leaf table:leaf drum:leaf mill:tea dryer:tea screen:tea
15b water filter:water membrane:water fill:bottle pack:box
16a bale scale:bale table:leaves drum:leaves thresher:flake dryer:flake press:box scan:box
16b box cutter:flake drum:flake drum:flake bin:flake slicer:shred drum:shred drum:shred bin:shred
16c shred feed:shred rod:rod join:sticks scan:sticks pack:parcel pack:pack pack:box
16d yarn creel:tow draw:tow rod:rod slicer:sticks scan:sticks
16e flake screen:flake filter:fiber wire:wet coat:web dryer:board
17a cotton opener:fiber card:tow draw:tow spin:spool spin:spool wind:yarn
17b yarn creel:warp coat:warp loom:fabric wind:cloth
18a cloth inspect:fabric cut:patch sew:shirt iron:shirt pack:box
18b yarn knit:patch sew:shirt iron:shirt scan:shirt
19a hide cut:leather sew:upper last:upper press:shoe table:shoes
19b hide cut:leather slicer:leather sew:bag assemble:handbag
20a log lathe:plank dryer:plank coat:woodstack press:plank cut:plank
20b chips shred:chips drum:chips wire:woodstack press:chipboard
21a plank saw:panel edge:panel millhead:drill assemble:cabinet pack:flatpack
21b plank jig:frame cut:foam sew:cushion assemble:sofa
22b card feed:card print:printboard fold:folded strap:bundle
23a paper cut:paper print:colorpaper coat:colorpaper press:blank fold:folded
23b printboard fold:folded stack:bookblock bind:book cut:book
24a plank millhead:groove coat:woodstack millhead:pencils print:colored pack:parcel
24b cloth cut:patch sew:shell stuff:toy scan:toy
25a oil store:oil column:amber tower:oil column:amber farm:amber
25b coal silo:coal coke:hot cooler:coal screen:coal
26a powder scale:powder vat:paint mill:paint vat:paint fill:bucket
26b water vat:soap filter:soap tank:soap fill:detergent
27a pills scan:pills blister:blister press:blister pack:parcel pack:box
27b cloth cut:gauze fold:gauze count:gauze pack:parcel
28a yarn creel:tow draw:tow draw:tow wind:yarn scan:yarn
28b pellets silo:pellets spinner:tow draw:tow wind:yarn
29a rubber mixer:rubber roller:tread cut:tread builder:tire mold:tire
29b pellets vat:pellets extrude:pipe bath:pipe saw:pipe
29c pellets scale:pellets extrude:plastic mold:trays cut:trays
30a rock shred:rock mill:powder kiln:hot cooler:rock mill:powder bag:sack
30b sand furnace:lava bath:glass oven:glass cut:glass
31a rock blast:lava converter:lava ladle:lava cast:slab roller:strip wind:coil
31b scrap scale:scrap arc:lava ladle:lava cast:billet
32a rock shred:rock tower:powder electro:liquid ladle:liquid cast:billet
32b billet saw:billet ram:profile saw:profile oven:profile
33a wire draw:bar stamp:rivet roller:bolt rack:bolt sorter:bolts
33b plate press:sink stamp:sink polish:sink scan:sink
34a ring lathe:ring rack:ring polish:ring assemble:bearing probe:bearing
34b billet lathe:shaft jig:rotor assemble:pump test:pump
35a plate cut:plate weld:boom millhead:boom spray:yellowboom crane:digger
35b billet millhead:base jig:injection crane:injection test:injection
36a coil stamp:panelcar weld:whitecar spray:body rack:body lift:car probe:car
36b wire slicer:cable stamp:terminal jig:harness test:harness
37a plate spray:plate cut:steelpart weld:section crane:hull quay:ship dock:ship
37b pipe saw:tubes weld:bike jig:bike scan:bike
38a foil scan:foil stack:stack assemble:cell press:cell cycle:cell
38b wire wind:winding mold:winding jig:core crane:transformer
39a pcb stencil:pcb scan:pcb place:pcba oven:pcba scan:pcba
39b screen scan:screen press:display place:display test:on
40a meterKit scan:meterKit jig:meterCore assemble:watermeter test:watermeter pack:box
40b tubes ram:gauge jig:gauge place:gauge probe:gauge
41a handle scan:handle slicer:tufts tuft:brush cut:brush scan:brush
41b cloth cut:patch iron:canopy sew:umbrella probe:umbrella
42a bottles table:bottles drum:clear shred:flakes bath:flakes bag:sack
42b scrap scale:scrap magnet:scrap press:compressed scale:compressed
43a motor scan:motor bench:rotor jig:rotor assemble:motor test:motor
43b ship dock:ship weld:ship spray:ship dock:ship
`
// Codes are assigned once every route override has been applied.
/** @type {Record<string, Array<{machine:string, input:string, output:string, variant?:string, code?:string}>>} */
export const plan={}
for(const row of source.trim().split('\n')){
 const [id,feed,...stages]=row.split(' ')
 let input=feed
 plan[id]=stages.map(key=>{
  const [machine,output]=key.split(':'),s={machine,input,output}
  input=output;return s
 })
}
const paperGoods=['bale','rawPulp','cleanPulp','wetPaper','dryPaper','paperRoll']
plan['22a']=['pulper','pressure','former','pressDry','reeler'].map((machine,i)=>({machine,input:paperGoods[i],output:paperGoods[i+1]}))

plan['25a'][3].variant='finishing'
for(const [id,row] of Object.entries(plan))row.forEach((stage,i)=>stage.code=id+'-'+String(i+1).padStart(2,'0'))
