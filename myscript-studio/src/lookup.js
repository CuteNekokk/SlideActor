/* 浏览器和 Node 均可直接使用。词典在加载时建立索引，查询不修改原始词条。 */
function createPhraseLookup(data) {
  const clean = value => String(value ?? "").normalize("NFKC").toLowerCase()
    .replace(/['’‘\s，,。.?!！？…、-]/gu, "");
  const keys = list => [...new Set(list.map(clean).filter(Boolean))];
  const indexed = [];
  for (const group of data.groups) {
    const aliases = keys(group.keywords);
    for (const entry of group.entries) {
      const item = { ...entry, kind: "phrase", groupId: group.id, groupZh: group.zh };
      indexed.push({ item, label: clean(group.zh), aliases, tags: keys(entry.keywords),
        english: clean(entry.en), meaning: clean(entry.zh) });
    }
  }
  const commands = data.commands.map(item => ({item, english:clean(item.en), meaning:clean(item.zh),
    tags:keys(item.keywords), label:"", aliases:[]}));
  const leads = indexed.map(r => r.item).filter(e => e.pair && ["first","second"].includes(e.groupId));
  function priorPair(context, group) {
    if (!context || !["second","last"].includes(group)) return "";
    const line = context.slice(-320).split(/【Slide [0-9]+】/i).pop().replace(/【[^】]{1,50}】/gu," ")
      .trim().replace(/[.!?。！？]+$/u,"").split(/[.!?。！？]/u).pop().trim()
      .toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g," ");
    const lead = leads.find(e => (group === "last" || e.groupId === "first") &&
      line.startsWith(e.en.toLowerCase()) && !/[a-z]/i.test(line.charAt(e.en.length)));
    return lead?.pair || "";
  }
  function search(input = "", { before = "", limit = Infinity, groupId = "" } = {}) {
    const text = String(input).normalize("NFKC").trim();
    const action = text.startsWith("//");
    if (text.startsWith("///") || text.includes("://")) return [];
    const q = clean(text.slice(action ? 2 : text.startsWith("/") ? 1 : 0));
    if (q.includes("/")) return [];
    const rows = action ? commands : indexed;
    const group = !action && q && data.groups.find(g => clean(g.zh) === q || g.keywords.some(k=>clean(k)===q));
    const preferred = group ? priorPair(before,group.id) : "";
    const scores = [];
    for (const row of rows) {
      const { item, label, english, meaning, tags, aliases } = row;
      if (!action && groupId && item.groupId !== groupId) continue;
      let rank = 0;
      if (!q) rank = 1;
      else if (english === q) rank = 120;
      else if (label === q) rank = 110;
      else if (tags.includes(q)) rank = 100;
      else if (aliases.includes(q)) rank = 90;
      else if (meaning === q) rank = 85;
      else if (label.startsWith(q) || english.startsWith(q)) rank = 70;
      else if (tags.some(k=>k.startsWith(q)) || aliases.some(k=>k.startsWith(q))) rank = 60;
      else if (english.includes(q) || meaning.includes(q)) rank = 40;
      else if (tags.some(k=>k.includes(q)) || aliases.some(k=>k.includes(q))) rank = 30;
      if (!rank) continue;
      const paired = !!preferred && item.groupId === group.id && item.pair === preferred;
      scores.push({item, paired, rank: rank + (paired ? 30 : 0)});
    }
    // 有明确意图时不掺入只含相似字的结果，例如「交接」与「接话」。
    const cutoff = scores.some(s=>s.rank>=85) ? 85 : 1;
    return scores.filter(s=>s.rank>=cutoff).sort((a,b)=>b.rank-a.rank)
      .slice(0,limit).map(({item,paired})=>({...item,paired}));
  }
  function insertion(entry) {
    if (entry.kind === "slide") return {type:"nextSlide"};
    if (entry.kind === "ending") return {type:"ending",text:entry.en};
    if (entry.kind === "cue") return {type:"cue",text:"【"+entry.en+"】"};
    return {type:"text",text:entry.en};
  }
  return {search,insertion};
}
export default createPhraseLookup;

