// Guidance describes the next physical action; it does not decide correctness.
export function nextAction(s) {
  const done='准备好了？点下方的勾。';
  switch(s.task.type){
    case 'match': return s.held!=null?'把它放到一个位置。':s.slots.every(n=>n!=null)?done:`还剩 ${s.slots.filter(n=>n==null).length} 件没放，先选一件。`;
    case 'find': return s.selection.length?done:'点一下你找到的形状。';
    case 'order': return s.selection.length===3?done:`点第 ${s.selection.length+1} 张图。`;
    case 'puzzle': return '选一块转一转，看看盘子还有没有缺口。';
    case 'pattern': return s.selection.length===2?done:`给第 ${s.selection.length+1} 个空位选一块。`;
    case 'chime': return !s.heard?'先听小铃响。':s.selection.length?done:'听到了几下？选一个数。';
    case 'bridge': return s.tree!=null&&s.bridge!=null?done:(s.tool||'bridge')==='bridge'?'选一格放小桥。':'选一格种小树。';
    case 'float': return !s.observed?s.prediction==null?'先猜一猜，这一步没有对错。':'点水盆，看看会发生什么。':s.selection.length?done:'选出停在水面的物件。';
    case 'theatre': return s.role==null?'选今天的主角。':s.selection.length===2?'把两幅图连起来，讲给身边的人听。':`选故事的第 ${s.selection.length+1} 个地点。`;
    case 'ai-pick': return s.selection.length?done:'点一下你选中的答案卡片。';
    case 'ai-order': return s.selection.length===3?done:`按顺序点第 ${s.selection.length+1} 步。`;
  }
}
export function incomplete(s){
  return (s.task.type==='match' && s.slots.includes(null)) || ((s.task.type==='order' || s.task.type==='ai-order') && s.selection.length<3) || ((s.task.type==='find' || s.task.type==='ai-pick') && !s.selection.length);
}

export function chooseAcrossUnits(tasks, units, count){
  const groups=units.map(id=>tasks.filter(t=>t.unit===id)), result=[];
  for(let i=0;result.length<count && groups.some(g=>g.length>i);i++)
    for(const group of groups) if(group[i] && result.length<count) result.push(group[i]);
  // Keep textbook order within the selected sample.
  return tasks.filter(t=>result.includes(t));
}
