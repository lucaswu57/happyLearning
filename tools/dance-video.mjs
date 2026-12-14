import {Resvg} from '@resvg/resvg-js';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {danceArt,timeline} from '../src/dance-art.js';
const songs=JSON.parse(readFileSync('src/songbook.json'));mkdirSync('public/music',{recursive:true});
for(const s of songs.filter(s=>!process.argv[2]||s.id===process.argv[2])){
  const prefix='public/music/'+s.id,fps=24,seconds=(timeline(s).at(-1).end+1)*60/s.bpm;
  const frame=t=>new Resvg(danceArt(s,t),{font:{loadSystemFonts:false},fitTo:{mode:'width',value:1040}}).render();
  writeFileSync(prefix+'.png',frame(3.5*60/s.bpm).asPng());
  const pipe=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-f','rawvideo','-pixel_format','rgba','-video_size','1040x560','-i','pipe:0','-i',prefix+'.mp3','-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-movflags','+faststart',prefix+'.mp4'],{stdio:['pipe','ignore','inherit']});
  const exited=once(pipe,'close');for(let i=0;i<Math.ceil(seconds*fps);i++){if(!pipe.stdin.write(frame(i/fps).pixels))await once(pipe.stdin,'drain');}pipe.stdin.end();
  if((await exited)[0]!==0)throw Error('Video render failed '+s.id);console.log('Rendered',s.id);
}
