// ── SEED DATA (sincronizado con manga_data.json) ──────────────────
const SEED = [
  {titulo:"Akame ga kill",autor:"Takahiro / Tetsuya Tashiro",editorial:"Norma Editorial",estadoManga:"FINALIZADO",estadoCol:"COMPLETO",totalVols:15,volStates:{1:1,2:1,3:1,4:1,5:4,6:1,7:4,8:1,9:1,10:1,11:1,12:1,13:4,14:4,15:1},nota:"COMPRADO"},
  {titulo:"Akira",autor:"Katsuhiro Otomo",editorial:"Norma Editorial",estadoManga:"FINALIZADO",estadoCol:"INCOMPLETO",totalVols:6,volStates:{1:1,2:1,3:1,4:3,5:3,6:3},nota:"PEDIDO"},
  {titulo:"Antengai",autor:"Tsubonari",editorial:"Kibook Ediciones",estadoManga:"FINALIZADO",estadoCol:"COMPLETO",totalVols:3,volStates:{1:1,2:1,3:1},nota:"DISPONIBLES PARA COMPRAR"},
  {titulo:"Aquella vez que me convertí en SLIME",autor:"Taiki Kawakami / Fuse",editorial:"Norma Editorial",estadoManga:"EN EMISION",estadoCol:"COMPLETO",totalVols:24,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:1,12:1,13:1,14:1,15:1,16:1,17:1,18:1,19:1,20:1,21:1,22:1,23:1,24:1},nota:""},
  {titulo:"Atelier of Witch Hat",autor:"KAMOME SHIRAHAMA",editorial:"Milky Way Ediciones",estadoManga:"EN EMISION",estadoCol:"COMPLETO",totalVols:3,volStates:{1:1,2:1,3:2},nota:""},
  {titulo:"Berserk Maximum",autor:"Kentaro Miura",editorial:"Panini Manga",estadoManga:"FINALIZADO",estadoCol:"COMPLETO",totalVols:20,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:1,12:1,13:1,14:1,15:1,16:1,17:1,18:1,19:1,20:1},nota:"COMPLETO"},
  {titulo:"Blue Lock",autor:"Yusuke Nomura / Muneyuki Kaneshiro",editorial:"Planeta Comics",estadoManga:"EN EMISION",estadoCol:"COMPLETO",totalVols:30,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:1,12:1,13:1,14:1,15:1,16:1,17:1,18:1,19:1,20:1,21:1,22:1,23:1,24:1,25:1,26:1,27:1,28:1,29:1,30:1},nota:""},
  {titulo:"Chainsaw Man",autor:"Tatsuki Fujimoto",editorial:"Norma Editorial",estadoManga:"EN EMISION",estadoCol:"COMPLETO",totalVols:22,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:1,12:1,13:1,14:1,15:1,16:1,17:1,18:1,19:1,20:1,21:1,22:2},nota:""},
  {titulo:"Dan da dan",autor:"Yukinobu Tatsu",editorial:"Norma Editorial",estadoManga:"EN EMISION",estadoCol:"INCOMPLETO",totalVols:20,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:1,12:1,13:1,14:1,15:1,16:1,17:2,18:3,19:3,20:3},nota:""},
  {titulo:"Death Note BLACK EDITION",autor:"Tsugumi Ohba / Takeshi Obata",editorial:"Norma Editorial",estadoManga:"FINALIZADO",estadoCol:"COMPLETO",totalVols:6,volStates:{1:1,2:1,3:1,4:1,5:1,6:1},nota:""},
  {titulo:"El pecado original de TAKOPI",autor:"Taizan 5",editorial:"Distrito Manga",estadoManga:"FINALIZADO",estadoCol:"COMPLETO",totalVols:2,volStates:{1:1,2:1},nota:""},
  {titulo:"El verano que Hikaru murió",autor:"Mokumokuren",editorial:"Milky Way Ediciones",estadoManga:"EN EMISION",estadoCol:"COMPLETO",totalVols:8,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1},nota:""},
  {titulo:"Espíritus del inframundo",autor:"HIROMU ARAKAWA",editorial:"Norma Editorial",estadoManga:"EN EMISION",estadoCol:"INCOMPLETO",totalVols:9,volStates:{1:1,2:1,3:2,4:2,5:3,6:3,7:3,8:3,9:3},nota:""},
  {titulo:"Frieren",autor:"Kanehito Yamada / Tsukasa Abe",editorial:"Norma Editorial",estadoManga:"EN EMISION",estadoCol:"COMPLETO",totalVols:14,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:1,12:1,13:1,14:1},nota:""},
  {titulo:"Full Metal Alchemist KANZENBAN",autor:"Hiromu Arakawa",editorial:"Norma Editorial",estadoManga:"FINALIZADO",estadoCol:"INCOMPLETO",totalVols:18,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:1,12:1,13:1,14:2,15:3,16:3,17:3,18:3},nota:""},
  {titulo:"Gachiakuta",autor:"Kei Urana",editorial:"Norma Editorial",estadoManga:"EN EMISION",estadoCol:"INCOMPLETO",totalVols:15,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:3,10:3,11:3,12:3,13:3,14:3},nota:""},
  {titulo:"Goblin Slayer",autor:"KUMO KAGYU / KOUSUKE KUROSE / NOBORU KANNATUKI",editorial:"Ivrea",estadoManga:"EN EMISION",estadoCol:"INCOMPLETO",totalVols:16,volStates:{1:1,2:1,3:3,4:3,5:3,6:3,7:3,8:3,9:3,10:3,11:3,12:3,13:3,14:3,15:3,16:3},nota:""},
  {titulo:"Jigokuraku",autor:"Yuji Kaku",editorial:"Norma Editorial",estadoManga:"FINALIZADO",estadoCol:"COMPLETO",totalVols:13,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:1,12:1,13:1},nota:""},
  {titulo:"Jujutsu Kaisen",autor:"Gege Akutami",editorial:"Norma Editorial",estadoManga:"FINALIZADO",estadoCol:"COMPLETO",totalVols:30,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:1,12:1,13:1,14:1,15:1,16:1,17:1,18:1,19:1,20:1,21:1,22:1,23:1,24:1,25:1,26:1,27:1,28:1,29:1,30:1},nota:""},
  {titulo:"Kagurabachi",autor:"Takeru Hokazono",editorial:"Planeta Comics",estadoManga:"EN EMISION",estadoCol:"COMPLETO",totalVols:4,volStates:{1:1,2:1,3:1,4:1},nota:""},
  {titulo:"Kaiju nº 8",autor:"Naoya Matsumoto",editorial:"Planeta Comics",estadoManga:"EN EMISION",estadoCol:"COMPLETO",totalVols:15,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:1,12:1,13:1,14:1,15:1},nota:""},
  {titulo:"Kimetsu no yaiba",autor:"Koyoharu Gotouge",editorial:"Norma Editorial",estadoManga:"FINALIZADO",estadoCol:"COMPLETO",totalVols:23,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:1,12:1,13:1,14:1,15:1,16:1,17:1,18:1,19:1,20:1,21:1,22:1,23:1},nota:""},
  {titulo:"Lector Omnisciente",autor:"Sleepy-CsingNsong",editorial:"Planeta Comics",estadoManga:"EN EMISION",estadoCol:"COMPLETO",totalVols:4,volStates:{1:1,2:1,3:1,4:1},nota:""},
  {titulo:"Neon Genesis Evangelion EDICIÓN COLECCIONISTA",autor:"Yoshiyuki Sadamoto / Khara",editorial:"Norma Editorial",estadoManga:"FINALIZADO",estadoCol:"COMPLETO",totalVols:7,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1},nota:""},
  {titulo:"One Piece (3 en 1)",autor:"Eiichiro Oda",editorial:"Planeta Comics",estadoManga:"EN EMISION",estadoCol:"COMPLETO",totalVols:14,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:1,12:1,13:1,14:2},nota:""},
  {titulo:"One Punch Man",autor:"Yusuke Murata",editorial:"Ivrea",estadoManga:"EN EMISION",estadoCol:"COMPLETO",totalVols:35,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:1,12:1,13:1,14:1,15:1,16:1,17:1,18:1,19:1,20:1,21:1,22:1,23:1,24:1,25:1,26:1,27:1,28:1,29:1,30:1,31:1,32:1,33:1,34:1,35:1},nota:""},
  {titulo:"Saint Seiya FINAL EDITION",autor:"Masami Kurumada",editorial:"Planeta Comics",estadoManga:"EN EMISION",estadoCol:"COMPLETO",totalVols:7,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1},nota:""},
  {titulo:"Solo leveling",autor:"Chugong / DUBU",editorial:"Norma Editorial",estadoManga:"EN EMISION",estadoCol:"COMPLETO",totalVols:14,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:1,12:1,13:1,14:1},nota:""},
  {titulo:"Soul Eater PERFECT EDITION",autor:"Atsushi Ohkubo",editorial:"Norma Editorial",estadoManga:"EN EMISION",estadoCol:"COMPLETO",totalVols:9,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:2},nota:""},
  {titulo:"Steins;Gate0",autor:"TAKA HIMENO / MAGES CHIYO ST. INC.",editorial:"Ivrea",estadoManga:"FINALIZADO",estadoCol:"COMPLETO",totalVols:6,volStates:{1:1,2:1,3:1,4:1,5:1,6:1},nota:""},
  {titulo:"The beginning after the end",autor:"TurtleMe / Fuyuki23",editorial:"Norma Editorial",estadoManga:"EN EMISION",estadoCol:"COMPLETO",totalVols:5,volStates:{1:1,2:1,3:1,4:1,5:1},nota:""},
  {titulo:"Tokyo Ghoul",autor:"Sui Ishida",editorial:"Norma Editorial",estadoManga:"FINALIZADO",estadoCol:"INCOMPLETO",totalVols:14,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:3,12:3,13:3},nota:""},
  {titulo:"Vagabond",autor:"Takehiko Inoue",editorial:"Ivrea",estadoManga:"EN EMISION",estadoCol:"INCOMPLETO",totalVols:37,volStates:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:3,9:3,10:3,11:3,12:3,13:3,14:3,15:3,16:3,17:3,18:3,19:3,20:3,21:3,22:3,23:3,24:3,25:3,26:3,27:3,28:3,29:3,30:3,31:3,32:3,33:3,34:3,35:3,36:3,37:3},nota:""}
];

// ── PERSISTENCE ──────────────────────────────────────────────────
const SK = 'mangas_feten_v3';

async function migrateInlineCovers(data) {
  for(const m of data) {
    if(m.cover) {
      await saveCover(m.titulo, m.cover);
      delete m.cover;
    }
  }
}

function load() {
  try {
    const s = localStorage.getItem(SK);
    if(s) {
      const data = JSON.parse(s);
      data.forEach(m => {
        m.volStates = _normaliseVS(m.volStates);
        if(Object.keys(m.volStates).length === 0 && m.owned && m.owned.length > 0)
          m.owned.forEach(v => { m.volStates[+v] = 1; });
        m.owned = Object.entries(m.volStates)
          .filter(([, v]) => v === 1).map(([k]) => +k).sort((a, b) => a - b);
      });
      migrateInlineCovers(data).then(() => {
        const clean = data.map(({ cover, ...rest }) => rest);
        try { localStorage.setItem(SK, JSON.stringify(clean)); } catch(e) {}
      });
      return data;
    }
  } catch(e) {}
  return SEED.map(m => {
    const vs = _normaliseVS(m.volStates);
    const owned = Object.entries(vs).filter(([, s]) => s === 1).map(([k]) => +k).sort((a, b) => a - b);
    return { ...m, owned, volStates: vs };
  });
}

function save() {
  const clean = DB.map(({ cover, ...rest }) => rest);
  try { localStorage.setItem(SK, JSON.stringify(clean)); }
  catch(e) { toast('Error al guardar datos', 'error'); }
}

let DB = load();
DB.sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
