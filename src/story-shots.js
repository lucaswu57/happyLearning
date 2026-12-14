// Each page describes a small stage, not an interchangeable animation preset.
const a=(kind,x,y=337,size=1.75,pose='idle',to=x,flip=false)=>({kind,x,y,size,pose,to,flip});
const r=(...actors)=>actors;
export function shot(id,n){
  switch(id){
    case 'hare-tortoise':return r(a('rabbit',[345,500,480,260][n],318,1.85,['hop','sleep','sleep','hop'][n],[605,500,480,438][n]),a('tortoise',[130,135,185,584][n],358,1.54,'walk',[336,265,395,610][n]));
    case 'lion-mouse':return r(a('lion',362,337,2.24,n===0?'sleep':'idle'),a('mouse',[134,582,641,625][n],352,1.1,n===3?'nibble':'walk',[455,630,542,529][n],n>=2));
    case 'ant-grasshopper':return r(a('ant',n===0?168:267,338,1.95,n===0?'walk':'idle',n===0?336:267),a('cricket',548,348,1.92,n===0?'hop':'idle',548,true));
    case 'ugly-duckling':return r(a(n<2?'duck':'swan',n<2?295:375,n<2?337:312,n<2?2.2:2.05,n===1?'walk':'swim',n===1?442:410));
    case 'three-pigs':return r(a('pig',148,346,1.23,'walk',175),a('pig',344,320,1.38,'idle'),a('pig',502,366,1.48,'idle',502,true));
    case 'boy-wolf':return r(a('shepherd',265,342,2),a('sheep',536,355,1.82,'walk',515,true));
    case 'frog-prince':return r(a(n<2?'frog':'boy',270,352,1.85,n===0?'hop':'idle',n===0?367:270),a('princess',559,338,2));
    case 'puss-boots':return r(a('cat',255,347,2,n===1?'walk':'idle',n===1?360:255),a('gardener',561,333,1.96));
    case 'fox-grapes':return n<2?r(a('fox',310,345,2,n===1?'hop':'idle',380)):r(a('fox',305,342,1.95),a('rabbit',552,352,1.55,'idle',552,true));
    case 'town-country-mouse':return r(a('mouse',268,342,1.86,'walk',295),a('mouse',546,350,1.62,'idle',546,true));
    case 'goldilocks':return n===1?r(a('girl',398,352,1.97)):r(...(n>1?[a('girl',160,344,1.68)]:[]),a('bear',n?338:210,330,1.93),a('bear',n?496:432,357,1.48),a('bear',n?650:620,378,1.1));
    case 'thumbelina':return r(a('girl',296,341,1.58),a(n>=2?'ladybug':n===1?'butterfly':'flower',542,n===1?240:339,1.85,n===1?'fly':'idle',509));
    case 'north-wind-sun':return r(a('wind',177,172,1.36),a('sun',585,162,1.4),a('boy',400,343,1.85,'walk',443));
    case 'emperor-clothes':return r(a('king',277,344,2.03),a('boy',552,355,1.55));
    case 'jack-beanstalk':return r(a('boy',240,351,1.9),a('bean',496,340,n===0?1.65:2.65),...(n>=2?[a('gardener',639,258,1.25)]:[]));
    case 'windy-garden':return r(a('hood',268,349,1.99,'walk',310),a('rabbit',534,350,1.58,'idle',534,true));
    default:return [];
  }
}
