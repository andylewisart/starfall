// Only things that can be seen, heard or changed while playing.
(function(root){
  'use strict';
  const script={
    mill:['Pip','quiet','That wheel should be turning.'],
    top:['Lorelei','look','Look at the riverbed. It’s dry.'],
    flake:['Pip','joy','Another snowflake! Frost’s up there.'],
    loft:['Lorelei','laugh','I can see the whole river from here!'],
    start:['Lorelei','wonder','There’s still water in the pipes.'],
    link:['Pip','joy','Hey! That one moved its neighbors, too.'],
    wheel:['Pip','joy','There it goes!'],
    skip:['Lorelei','laugh','Race you to the next bridge!'],
    echo:['Lorelei','look','Pip?'],
    joke:['Pip','joy','Pip! Pip! Pip!'],
    endjoke:['Lorelei','laugh','I know an echo when I hear one.'],
    home:['Pip','quiet','Those rabbits live right below the dam.'],
    pipe:['Lorelei','look','One pipe goes to their house. Where’s the other one go?'],
    path:['Pip','joy','Out to the lake!'],
    ice:['Lorelei','wonder','Frost! I’ll get you out!'],
    no:['Frost','quiet','Wait! Leave the ice.'],
    crack:['Pip','quiet','He’s holding back the whole river.'],
    promise:['Frost','quiet','If I let go, it’ll take the house.'],
    route:['Lorelei','resolve','Then we’ll give the river somewhere else to go.'],
    clear:['Pip','joy','The water’s going around the house!'],
    letgo:['Lorelei','resolve','You can let go now, Frost.'],
    free:['Frost','joy','Oh, I can feel my toes!'],
    fun:['Pip','joy','How many?'],
    toes:['Frost','joy','Hang on. Still counting.'],
    climb:['Frost','joy','Watch the waterfall. I can make us a staircase.'],
    first:['Lorelei','laugh','My boots have skates!'],
    plume:['Pip','joy','A Thunderplume! Here we go!'],
    boat:['Lorelei','look','A red sail. All the way up here?'],
    wave:['Frost','joy','That’s Splash’s boat. He never goes anywhere without it.'],
    next:['Pip','quiet','Then where’s Splash?'],
    back:['Pip','joy','Bet you missed a spot. I did!'],
    sky:['Lucky','joy','Hear that? Those little bells play in the wind.'],
    lake:['Splash','joy','Anybody up for a swim?'],
    bough:['Pip','joy','There’s a whole trail up there!']
  };
  const lines=Object.fromEntries(Object.entries(script).map(([k,[speaker,face,text]])=>[k,{speaker,face,text}]));
  root.GardenLines=lines;
  if(typeof module==='object'&&module.exports)module.exports=lines;
})(globalThis);