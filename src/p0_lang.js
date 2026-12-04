/* ---------- the language this app teaches: everything language-specific in the engine reads from here ---------- */
/* Note for anyone editing content: fields called "sv" anywhere in the data mean "the target language" (Spanish here).
   The engine was first written for Swedish and the field names were kept so the two apps share one engine. */
const LC={
  name:"Español", code:"es",
  voice:/^es/,                        /* which phone voice to fall back to if a recording is missing */
  storage:"es_state_",                /* where progress is saved on the phone */
  art:["el","la"],                    /* the two noun genders, as gender questions show them */
  keys:["á","é","í","ó","ú","ñ","ü","¿","¡"],   /* extra letter buttons when typing */
  letters:"a-záéíóúñü", wchars:"áéíóúñüÁÉÍÓÚÑÜ",
  fold:s=>s.replace(/á/g,"a").replace(/é/g,"e").replace(/í/g,"i").replace(/ó/g,"o").replace(/[úü]/g,"u").replace(/ñ/g,"n").replace(/[¿¡]/g,""),
  bare:/^(el|la|los|las|un|una|unos|unas)\s+/,
  hint:/\b(el|la|los|las|un|una|es|son|está|están|estoy|soy|eres|y|que|de|del|en|no|mi|mis|tu|su|me|te|se|por|para|con|hay|muy|pero|lo|al|tengo|tiene|vivo|vive|yo|ella|él|nosotros|esto|esta|este|hoy|también)\b|[áéíóúñ¿¡]/gi,
  filler:["el","la","un","una","de","en","y","que","no","es","muy","también"],
  yes:"Sí, ",
  alpha:"abcdefghijlmnopqrstuvyzñ",
  uiLang:false,                       /* interface stays in English (a Spanish interface could be added later) */
  str:{                               /* English interface text that differs from the Swedish app */
    c_sv:"Spanish", l_gender:"el or la", ph_sv:"type it in Spanish", t_novoice:"no Spanish voice on this device",
    s_norden:"España", r_note:"Read it in Spanish first. Only open the English if you’re properly stuck.",
    pic_where:"¿Dónde está", pic_yes:"¡Sí!", pic_from:b=>b,
    pic_no:x=>"That’s "+x+". Try again: ¿dónde está"
  }
};
const VIS={};
