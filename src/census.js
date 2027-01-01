// Numbers 26, WEB family names. The third field preserves nested lines.
const register = [
 ['Reuben','5–7','Hanochites Palluites Hezronites Carmites'],
 ['Simeon','12–14','Nemuelites Jaminites Jachinites Zerahites Shaulites'],
 ['Gad','15–18','Zephonites Haggites Shunites Oznites Erites Arodites Arelites'],
 ['Judah','19–22','Shelanites Perezites Zerahites Perezites/Hezronites Perezites/Hamulites'],
 ['Issachar','23–25','Tolaites Punites Jashubites Shimronites'],
 ['Zebulun','26–27','Seredites Elonites Jahleelites'],
 ['Manasseh','28–34','Machirites Machirites/Gileadites Gileadites/Iezerites Gileadites/Helekites Gileadites/Asrielites Gileadites/Shechemites Gileadites/Shemidaites Gileadites/Hepherites'],
 ['Ephraim','35–37','Shuthelahites Becherites Tahanites Shuthelahites/Eranites'],
 ['Benjamin','38–41','Belaites Ashbelites Ahiramites Shuphamites Huphamites Belaites/Ardites Belaites/Naamites'],
 ['Dan','42–43','Shuhamites'],
 ['Asher','44–47','Imnites Ishvites Berites Berites/Heberites Berites/Malchielites'],
 ['Naphtali','48–50','Jahzeelites Gunites Jezerites Shillemites'],
 ['Levi','57–62','Gershonites Kohathites Merarites Libnites Hebronites Mahlites Mushites Korahites'],
 ['Joseph','28–37','']
];
export function addFamilies(groups,nodes){
  const common = {modern:'No modern territory assigned by the census',location:null,historySources:[],confidence:'Named in Scripture'};
  for(const [name,verses,families] of register){
    const ancestor=name.toLowerCase(), ref='Numbers 26:'+verses;
    const id=ancestor==='judah'?'judahites':'tribe-'+ancestor;
    const old=groups.find(p=>p.id===id);
    const note=name==='Levi'?'Levi is counted separately. Numbers 26:57–62 includes males from one month old.':
      name==='Joseph'?'Joseph’s sons Ephraim and Manasseh have separate census totals. Joseph is their umbrella lineage.':
      ['Ephraim','Manasseh'].includes(name)?'A branch of Joseph counted separately in the census.':
      'One of the twelve divisions counted in the second census on the plains of Moab.';
    const tribe={...common,id,name:'Tribe of '+name,category:'Tribe',ancestor,aliases:[name,...(name==='Judah'?['Judahites']:name==='Levi'?['Levites']:[({Reuben:'Reubenites',Simeon:'Simeonites',Gad:'Gadites',Issachar:'Issacharites',Zebulun:'Zebulunites',Manasseh:'Manassites',Ephraim:'Ephraimites',Benjamin:'Benjaminites',Dan:'Danites',Asher:'Asherites',Naphtali:'Naphtalites',Joseph:'Josephites'})[name]])],region:'Israel · '+name,context:note,refs:[ref,['Ephraim','Manasseh'].includes(name)?'Genesis 41:51–52':'Genesis 35:23–26'],clans:[]};
    if(old) Object.assign(old,tribe,{location:old.location,region:old.region,modern:old.modern,refs:[...new Set([...old.refs,ref])]});
    else groups.push(tribe);
    const key=n=>ancestor+'-'+n.toLowerCase();
    for(const item of families.split(' ').filter(Boolean)){
      const parts=item.split('/'),family=parts.at(-1),parent=parts.length===2?key(parts[0]):ancestor;
      const branch=key(family);
      nodes.push({id:branch,name:family,parent,kind:'clan',ref});
      tribe.clans.push(branch);
      groups.push({...common,id:branch,name:family,category:'Clan',ancestor:branch,tribe:id,aliases:[family+' of '+name],region:'Tribe of '+name,
        context:'Numbers 26 lists this family under '+name+(parts.length===2?' within the '+parts[0]+' branch':'')+'. The link shows census membership.',refs:[ref]});
    }
  }
}
