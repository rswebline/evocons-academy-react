// A4, standard PDF fonts with WinAnsi encoding. Hex strings keep byte offsets ASCII.
const navy = '.03 .11 .24'
const blue = '.14 .35 .96'
const format = n => n.toLocaleString('it-IT', { maximumFractionDigits: 2 })

function hex(value) {
  const special = { '’': 146, '‘': 145, '“': 147, '”': 148, '–': 150, '—': 151, '€': 128, '•': 149 }
  return Array.from(String(value), ch => {
    const code = special[ch] ?? ch.charCodeAt(0)
    return (code > 255 ? 63 : code).toString(16).padStart(2, '0')
  }).join('')
}

export function reportPdf(result) {
  let stream = ''
  const text = (x, y, value, size = 11, bold = false, color = navy) => {
    stream += `BT ${color} rg /${bold ? 'B' : 'R'} ${size} Tf ${x} ${842-y} Td <${hex(value)}> Tj ET\n`
  }
  const lines = (x,y,value,max) => {
    let line = ''
    for (const word of value.split(/\s+/)) {
      if (line.length + word.length > max) {
        text(x,y,line,10)
        y += 14
        line = ''
      }
      line += word + ' '
    }
    text(x,y,line,10)
    return y + 14
  }
  stream += '.93 .96 1 rg 0 700 595 142 re f\n'
  text(38,40,'EvoCons',17,true)
  text(116,40,'Academy',17,true,blue)
  text(380,39,'AI Literacy Assessment  v' + result.version,11,true)
  text(38,84,'Il tuo profilo AI Literacy',25,true)
  text(38,113,'Indice complessivo',12)
  text(158,114,format(result.index) + ' / 100     ' + result.level,16,true,blue)

  const point = (i, radius) => {
    const angle = i * Math.PI / 3
    return [135 + radius * Math.sin(angle), 581 + radius * Math.cos(angle)]
  }
  const polygon = radii => radii.map((r,i) => point(i,r).join(' ') + (i ? ' l' : ' m')).join(' ') + ' h '
  stream += '.71 .79 .91 RG .7 w\n'
  for (const r of [20,40,60,80]) stream += polygon(Array(6).fill(r)) + 'S\n'
  result.dimensions.forEach(({name,score,level},i) => {
    stream += '135 581 m ' + point(i,80).join(' ') + ' l S\n'
    const [x,y] = point(i,96)
    text(x-3,846-y,i+1,11,true,blue)
    const row = 188 + i*30
    text(255,row,i+1,11,true,blue)
    text(274,row,name)
    text(445,row,format(score),11,true)
    text(491,row,level,10)
  })
  stream += blue + ' RG 2 w 1 J 1 j ' + polygon(result.dimensions.map(d => d.score*.8)) + 'S\n'
  text(55,382,'Scala da 0 a 100, intervalli di 25',11)
  for (const [x,title,list] of [[38,'Punti di forza',result.strengths],[305,'Priorità di crescita',result.priorities]]) {
    text(x,416,title,15,true,blue)
    lines(x,437,list.join('  •  ') || 'Nessuna dimensione in questa fascia.',43)
  }
  text(38,500,'Percorsi formativi consigliati',16,true)
  let y = 522
  if (!result.courses.length) text(38,y,'Nessun percorso suggerito per questo profilo.')
  for (const course of result.courses) {
    text(38,y,course.title,12,true,blue)
    y = lines(38,y+15,course.reason,94) + 10
  }
  stream += navy + ' rg 0 0 595 139 re f\n'
  text(38,684,'Valutazione indicativa a fini formativi, senza valore certificativo né validazione psicometrica.',10)
  const white = '1 1 1'
  text(38,733,'Il tuo profilo è un punto di partenza.',17,true,white)
  text(38,757,'Comprendere le proprie competenze è il primo passo. Trasformarle in opportunità di crescita',11,false,white)
  text(38,772,'professionale è quello successivo.',11,false,white)
  text(38,795,'Richiedi una restituzione approfondita del tuo profilo AI Literacy con un consulente EvoCons.',11,false,white)
  text(38,817,'academy@evocons.it',12,true,white)

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /R 4 0 R /B 5 0 R >> >> /Contents 6 0 R >>',
    ...['Helvetica','Helvetica-Bold'].map(font => `<< /Type /Font /Subtype /Type1 /BaseFont /${font} /Encoding /WinAnsiEncoding >>`),
    `<< /Length ${stream.length} >>\nstream\n${stream}endstream`
  ]
  let pdf = '%PDF-1.4\n'
  const offsets = objects.map((obj,i) => {
    const offset = pdf.length
    pdf += `${i+1} 0 obj\n${obj}\nendobj\n`
    return String(offset).padStart(10,'0') + ' 00000 n \n'
  })
  const size = objects.length+1
  return pdf + `xref\n0 ${size}\n0000000000 65535 f \n${offsets.join('')}trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${pdf.length}\n%%EOF\n`
}

export function downloadReport(result) {
  const url = URL.createObjectURL(new Blob([reportPdf(result)], {type:'application/pdf'}))
  const link = document.createElement('a')
  link.href = url
  link.download = 'EvoCons-AI-Literacy.pdf'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
