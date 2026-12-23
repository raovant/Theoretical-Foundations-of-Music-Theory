'use strict';

const fs = require('fs');
const path = require('path');

const PPQ = 480;
const BAR = PPQ * 4;
const pitchClasses = {C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const intervals = {
  '': [0,4,7], m: [0,3,7], dim: [0,3,6], aug: [0,4,8],
  maj7: [0,4,7,11], '7': [0,4,7,10], m7: [0,3,7,10],
  m7b5: [0,3,6,10], dim7: [0,3,6,9], mM7: [0,3,7,11]
};

const pieces = [
  {
    file:'01-first-light.mid', title:'First Light', tempo:76, style:'lyrical',
    programs:[48,0,42,73],
    bars:[
      ['C'],['G/B'],['Am'],['F'],
      ['C/E'],['F','G'],['Am','G/B'],['C'],
      ['Cmaj7'],['Em7','Am7'],['Dm7'],['G7'],
      ['Cmaj7','E7'],['Am7','Dm7'],['G7'],['Cmaj7']
    ]
  },
  {
    file:'02-midnight-rain.mid', title:'Midnight Rain', tempo:84, style:'noir',
    programs:[89,2,43,68],
    bars:[
      ['Dm'],['Dm/A'],['Bb'],['A'],
      ['Dm/F'],['Gm','A'],['Dm','A/C#'],['Dm'],
      ['DmM7'],['Dm7','Gm7'],['Em7b5'],['A7'],
      ['Dm7','Gm7'],['Em7b5','A7'],['C#dim7','A7'],['DmM7']
    ]
  },
  {
    file:'03-iron-horizon.mid', title:'Iron Horizon', tempo:112, style:'pulse',
    programs:[48,46,42,60],
    bars:[
      ['Am'],['F'],['C'],['G'],
      ['Am/C'],['F','G'],['Am','E/G#'],['Am'],
      ['Am7'],['Fmaj7','G'],['C/E','G7'],['Am7'],
      ['Bm7b5','E7'],['Am7','Fmaj7'],['Dm7','E7'],['Am']
    ]
  },
  {
    file:'04-distant-tide.mid', title:'Distant Tide', tempo:66, style:'ambient',
    programs:[88,11,43,73],
    bars:[
      ['F'],['C/E'],['Dm'],['Bb'],
      ['F/A'],['Bb','C'],['Dm','C/E'],['F'],
      ['Fmaj7'],['Am7','Dm7'],['Gm7'],['C7'],
      ['Fmaj7','A7'],['Dm7','Gm7'],['C7'],['Fmaj7']
    ]
  }
];

function parseChord(symbol) {
  const match = /^([A-G][#b]?)(mM7|m7b5|dim7|maj7|m7|dim|aug|m|7)?(?:\/([A-G][#b]?))?$/.exec(symbol);
  if (!match) throw new Error('Unknown chord: ' + symbol);
  const toPitch = note => (pitchClasses[note[0]] + (note[1] === '#' ? 1 : note[1] === 'b' ? -1 : 0) + 12) % 12;
  const root = toPitch(match[1]);
  const notes = intervals[match[2] || ''].map(interval => (root + interval) % 12);
  const bass = match[3] ? toPitch(match[3]) : root;
  if (!notes.includes(bass)) throw new Error('Bass is not a chord tone: ' + symbol);
  return {symbol,root,bass,notes};
}

function voiceChord(chord, previous) {
  const candidates = [];
  for (let inversion = 0; inversion < chord.notes.length; inversion++) {
    const order = chord.notes.slice(inversion).concat(chord.notes.slice(0,inversion));
    for (let octave = 48; octave <= 60; octave += 12) {
      const notes = [];
      for (const pitch of order) {
        let value = octave + pitch;
        while (notes.length && value <= notes[notes.length-1]) value += 12;
        notes.push(value);
      }
      if (notes[0] < 48 || notes[notes.length-1] > 76) continue;
      const center = notes.reduce((sum,note) => sum + note,0) / notes.length;
      let score = Math.abs(center-60) * 0.5;
      if (previous) {
        for (const note of notes) score += Math.min(...previous.map(old => Math.abs(old-note)));
        score += Math.abs(notes[0]-previous[0]);
      } else score += inversion * 2;
      candidates.push({notes,score});
    }
  }
  candidates.sort((left,right) => left.score-right.score);
  if (!candidates.length) throw new Error('No voicing: ' + chord.symbol);
  return candidates[0].notes;
}

function variable(value) {
  if (!Number.isInteger(value) || value < 0) throw new Error('Invalid MIDI delta');
  const result = [value & 127];
  while ((value = Math.floor(value / 128))) result.unshift((value & 127) | 128);
  return result;
}

function chunk(name, data) {
  const header = Buffer.alloc(8);
  header.write(name,0,4,'ascii');
  header.writeUInt32BE(data.length,4);
  return Buffer.concat([header,data]);
}

function meta(type, value) {
  const data = Buffer.from(value,'utf8');
  return [255,type,...variable(data.length),...data];
}

function makeTrack(name, channel, program) {
  const events = [{tick:0,order:0,bytes:meta(3,name)}];
  if (channel !== null) events.push({tick:0,order:1,bytes:[0xC0|channel,program]});
  return events;
}

function note(events, channel, pitch, start, duration, velocity) {
  const tick = Math.round(start * PPQ), end = Math.round((start+duration)*PPQ);
  if (pitch < 0 || pitch > 127 || velocity < 1 || velocity > 127 || end > 16*BAR || end <= tick) throw new Error('Invalid note event');
  events.push({tick,order:3,bytes:[0x90|channel,pitch,velocity]});
  events.push({tick:end,order:2,bytes:[0x80|channel,pitch,0]});
}

function renderTrack(events) {
  events.push({tick:16*BAR,order:4,bytes:[255,47,0]});
  events.sort((left,right) => left.tick-right.tick || left.order-right.order);
  let last = 0;
  const bytes = [];
  for (const event of events) {
    bytes.push(...variable(event.tick-last),...event.bytes);
    last = event.tick;
  }
  return chunk('MTrk',Buffer.from(bytes));
}

function melodyPitch(chord, index, minimum) {
  let pitch = minimum + ((chord.notes[index % chord.notes.length] - minimum % 12 + 12) % 12);
  if (pitch > 88) pitch -= 12;
  return pitch;
}

function renderPiece(piece) {
  if (piece.bars.length !== 16) throw new Error('Expected sixteen bars: ' + piece.title);
  const conductor = makeTrack(piece.title,null,0);
  const tempo = Math.round(60000000/piece.tempo);
  conductor.push({tick:0,order:1,bytes:[255,81,3,(tempo>>16)&255,(tempo>>8)&255,tempo&255]});
  conductor.push({tick:0,order:1,bytes:[255,88,4,4,2,24,8]});
  const pad = makeTrack('01 Harmony',0,piece.programs[0]);
  const keys = makeTrack('02 Motion',1,piece.programs[1]);
  const bass = makeTrack('03 Bass',2,piece.programs[2]);
  const lead = makeTrack('04 Melody',3,piece.programs[3]);
  let previous = null;
  piece.bars.forEach((bar,barIndex) => {
    if (bar.length < 1 || bar.length > 2) throw new Error('Invalid harmonic rhythm');
    conductor.push({tick:barIndex*BAR,order:1,bytes:meta(6,`${barIndex+1}: ${bar.join(' - ')}`)});
    const segmentLength = 4/bar.length;
    bar.forEach((symbol,segmentIndex) => {
      const chord = parseChord(symbol), start = barIndex*4 + segmentIndex*segmentLength;
      const voicing = voiceChord(chord,previous);
      previous = voicing;
      const intensity = barIndex < 4 ? 0 : barIndex < 8 ? 5 : barIndex < 12 ? 10 : 14;
      for (const pitch of voicing) note(pad,0,pitch,start,segmentLength-0.08,45+intensity);
      const bassPitch = 36+chord.bass;
      note(bass,2,bassPitch,start,segmentLength-0.10,64+intensity);
      if (piece.style === 'pulse') {
        for (let beat=0;beat<segmentLength;beat+=0.5) note(keys,1,voicing[(beat*2+barIndex)%voicing.length]+12,start+beat,0.35,55+intensity+(beat%1===0?7:0));
      } else if (piece.style === 'noir') {
        [0,0.75,1.5].filter(offset=>offset<segmentLength).forEach((offset,index)=>note(keys,1,voicing[(index+barIndex)%voicing.length]+12,start+offset,0.55,52+intensity));
      } else if (piece.style === 'ambient') {
        [0,1.5,3].filter(offset=>offset<segmentLength).forEach((offset,index)=>note(keys,1,voicing[(index+1)%voicing.length]+12,start+offset,Math.min(1.2,segmentLength-offset-0.05),45+intensity));
      } else {
        [0,1,2,3].filter(offset=>offset<segmentLength).forEach((offset,index)=>note(keys,1,voicing[index%voicing.length]+12,start+offset,0.8,48+intensity));
      }
      if (barIndex === 15) {
        if (segmentIndex === 0) note(lead,3,melodyPitch(chord,0,72),start,3.7,62);
      } else if (piece.style === 'ambient') {
        note(lead,3,melodyPitch(chord,(barIndex+1)%chord.notes.length,72),start+0.5,Math.min(1.5,segmentLength-0.6),58+intensity);
      } else if (piece.style === 'lyrical') {
        [0,1.5,3].filter(offset=>offset<segmentLength).forEach((offset,index)=>note(lead,3,melodyPitch(chord,[2,1,0][(index+barIndex)%3],72),start+offset,Math.min(0.9,segmentLength-offset-0.05),65+intensity));
      } else if (piece.style === 'noir') {
        [0.5,1.25,2.5].filter(offset=>offset<segmentLength).forEach((offset,index)=>note(lead,3,melodyPitch(chord,[2,0,1][(barIndex+index)%3],70),start+offset,Math.min(0.55,segmentLength-offset-0.05),60+intensity));
      } else {
        [0,0.75,1.5,2.5,3.25].filter(offset=>offset<segmentLength).forEach((offset,index)=>note(lead,3,melodyPitch(chord,[0,2,1,2,0][(barIndex+index)%5],74),start+offset,Math.min(0.45,segmentLength-offset-0.05),68+intensity));
      }
    });
  });
  const header = Buffer.from([77,84,104,100,0,0,0,6,0,1,0,5,PPQ>>8,PPQ&255]);
  fs.writeFileSync(path.join(__dirname,piece.file),Buffer.concat([header,...[conductor,pad,keys,bass,lead].map(renderTrack)]));
}

for (const piece of pieces) renderPiece(piece);
console.log('Created ' + pieces.length + ' MIDI files in ' + __dirname);
