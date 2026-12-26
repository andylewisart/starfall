// Subtitles are the finished performance. Every line answers something that is
// on the screen while it is spoken.
(function(root){
  'use strict';
  const script={
    hello:['Pip','bubble','Hello? Is anybody there?'],
    apart:['Pip','bubble','The gardens are coming apart!'],
    hear:['Lorelei','wonder','A voice in a bubble? Wait! I’m coming!'],
    twig:['Lorelei','wonder','Oh! The light ran right along the vine!'],
    small:['Lorelei','look','Those little wings sound awfully close.'],
    grab:['Lorelei','look','There’s nothing to grab!'],
    vow:['Lorelei','resolve','Then we’ll grow enough roots for the whole garden!'],
    toe:['Pebble','happy','Oh! That little root’s holding my toe.'],
    sky:['Pebble','happy','I can feel them pulling back!'],
    come:['Pebble','happy','Can I come? I’ve been standing still for days!'],
    sit:['Pebble','magic','I’ll sit. You go up!'],
    watch:['Lorelei','look','Is that the king?'],
    count:['Pebble','worried','He counts the islands every night. The number keeps getting smaller.'],
    proof:['Pebble','happy','Look at their roots. They’re holding on without me!'],
    dry:['Lorelei','look','It’s dry the whole way up.'],
    stair:['Lorelei','wonder','Can you pull those stones into a stair?'],
    float:['Pip','joy','I’ll hold the bubble. You pick where we land!'],
    plume:['Pip','joy','Thunderplume! Let’s race the wind!'],
    answer:['Lorelei','resolve','Hang on, Frost. We’re on our way.'],
    return:['Pebble','happy','You’re back! Guess who grew flowers?'],
    loft:['Lucky','joy','There they go! Follow those seeds up into the wind!'],
    dew:['Frost','joy','There’s a garden above the waterfall. Mind the last step.'],
    pond:['Splash','joy','One little wave, and the whole pond comes up to say hi.']
  };
  const lines=Object.fromEntries(Object.entries(script).map(([k,[speaker,face,text]])=>[k,{speaker,face,text}]));
  root.GardenLines=lines;
  if(typeof module==='object'&&module.exports)module.exports=lines;
})(globalThis);
