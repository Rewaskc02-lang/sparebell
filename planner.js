function parseSheet(classText, teacherText) {
  function rows(text, fields, label) {
    const lines = text.trim().split(/\r?\n/).filter(line => line.trim())
    if (!lines.length || lines.length > 60) throw Error('Enter 1–60 rows for '+label+'.')
    return lines.map((line,index) => {
      const values = line.split(',').map(value => value.trim())
      if (values.length !== fields || values.some(v => !/^[\p{L}\d][\p{L}\p{M}\d .'-]{0,95}$/u.test(v)))
        throw Error('Check '+label+' row '+(index+1)+'. Use '+fields+' comma-separated fields.')
      return values
    })
  }
  const number = value => {
    if (!/^[1-9]\d?$/.test(value)) throw Error('Periods and limits must be whole numbers from 1 to 99.')
    return Number(value)
  }
  const lessons = rows(classText,3,'lessons').map(([period,group,subject]) => {
    if (/\s/.test(subject)) throw Error('Use one word per subject.')
    return {period:number(period),group,subject}
  }).sort((a,b)=>a.period-b.period)
  const teachers = rows(teacherText,4,'teachers').map(([name,subjects,free,limit]) => ({
    name, subjects:subjects.toLowerCase().split(/ +/), free:free.split(/ +/).map(number), limit:number(limit)
  }))
  const duplicate = keys => new Set(keys).size !== keys.length
  if (duplicate(teachers.map(t=>t.name.toLowerCase()))) throw Error('Give each teacher a unique name.')
  if (duplicate(lessons.map(l=>l.period+' '+l.group.toLowerCase()))) throw Error('A class appears twice in one period.')
  return {lessons,teachers}
}

// Goal-based agent. Each branch reserves a teacher's time and consumes one unit of capacity.
function solve(lessons,teachers,away,continuity,budget=120000) {
  const options = lessons.map(l=>teachers.filter(t=>!away.has(t.name) &&
    t.subjects.includes(l.subject.toLowerCase()) && t.free.includes(l.period)))
  const order = lessons.map((_,i)=>i).sort((a,b)=>options[a].length-options[b].length)
  const bookings = new Map(teachers.map(t=>[t,new Set()]))
  const names = lessons.map(()=>null)
  let best = {covered:-1}, visits=0
  function search(depth,covered,load,switches) {
    if (visits>=budget) return
    visits++
    const possible = covered+lessons.length-depth
    const primary = continuity ? switches : load
    const secondary = continuity ? load : switches
    if (possible<best.covered || (possible===best.covered &&
      (primary>best.primary || (primary===best.primary && secondary>=best.secondary)))) return
    if (depth===order.length) {
      best={names:names.slice(),covered,primary,secondary}
      return
    }
    const i=order[depth]
    const lesson=lessons[i]
    const available=options[i].filter(t=>bookings.get(t).size<t.limit && !bookings.get(t).has(lesson.period))
    available.sort((a,b)=>bookings.get(a).size-bookings.get(b).size)
    for (const t of available) {
      if (visits>=budget) break
      const booked=bookings.get(t)
      const different=names.filter((name,j)=>name && name!==t.name &&
        lessons[j].group.toLowerCase()===lesson.group.toLowerCase() &&
        lessons[j].subject.toLowerCase()===lesson.subject.toLowerCase()).length
      booked.add(lesson.period)
      names[i]=t.name
      search(depth+1,covered+1,load+2*booked.size-1,switches+different)
      names[i]=null
      booked.delete(lesson.period)
    }
    search(depth+1,covered,load,switches)
  }
  search(0,0,0,0)
  for (const t of teachers) {
    const assigned=lessons.filter((_,i)=>best.names[i]===t.name)
    if (assigned.length>t.limit || new Set(assigned.map(l=>l.period)).size!==assigned.length ||
        best.names.some((name,i)=>name===t.name && !options[i].includes(t))) throw Error('Roster validation failed.')
  }
  return {...best,options,visits,capped:visits>=budget}
}
