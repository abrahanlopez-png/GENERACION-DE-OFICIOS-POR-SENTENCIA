import { ExtractedSentenceData, TabId } from "./types";

export const defaultSentenceExample: ExtractedSentenceData = {
  numeroJuicio: "09281-2024-01824",
  sentenciados: [
    { nombre: "JUAN CARLOS PÉREZ MORA", cedula: "0928374651" },
    { nombre: "MARÍA ESTHER DELGADO SILVA", cedula: "0917263548" }
  ],
  delito: "PECULADO (Art. 278 del Código Orgánico Integral Penal)",
  seccionResolutiva: "Declarar la culpabilidad de los procesados JUAN CARLOS PÉREZ MORA y MARÍA ESTHER DELGADO SILVA, imponiéndoles la pena privativa de libertad de ocho años de reclusión menor ordinaria. De conformidad con lo establecido en el Art. 56 del Código Orgánico Integral Penal (COIP), se declara su interdicción civil, ordenando de inmediato la prohibición general de enajenar todos sus bienes muebles e inmuebles, así como la retención de todos los fondos y depósitos que mantengan en las diferentes entidades bancarias y del sistema financiero nacional, para lo cual se oficiará a la Superintendencia de Bancos y a la DINARP. Consecuentemente, de acuerdo a la pérdida de derechos establecida constitucionalmente, se ordena la suspensión de sus derechos políticos y de participación ciudadana por el lapso que dure la condena penal, oficiando al Consejo Nacional Electoral. Finalmente, se les impone una multa pecuniaria de cincuenta salarios básicos unificados del trabajador en general, valores que deberán ingresar a las cuentas del Consejo de la Judicatura para los fines legales de ley."
};

export function getFormattedDate(): string {
  const date = new Date();
  const months = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
  ];
  return `Guayaquil, ${date.getDate()} de ${months[date.getMonth()]} de ${date.getFullYear()}`;
}

export function generateOficioText(tabId: TabId, data: ExtractedSentenceData, customOficioNum?: string): string {
  const dateStr = getFormattedDate();
  const numJuicio = data.numeroJuicio || "09281-XXXX-XXXXX";
  const ofNum = customOficioNum || `Oficio Nro. ${numJuicio}-TGP-EXEC-${new Date().getFullYear()}`;
  const delitoUpper = (data.delito || "DELITO DETERMINADO").toUpperCase();
  const resolutivaText = data.seccionResolutiva || "SECCIÓN RESOLUTIVA POR AGREGAR";
  
  const listSentenciados = data.sentenciados.length > 0 
    ? data.sentenciados.map(s => `   - ${s.nombre} (C.C. No. ${s.cedula || "No registrada"})`).join("\n")
    : "   - [Ningún sentenciado registrado]";

  switch (tabId) {
    case "sbancos":
      return `${ofNum}
${dateStr}

Señor
SUPERINTENDENTE DE BANCOS DEL ECUADOR
Superintendencia de Bancos
Quito / Guayaquil.-

Asunto: Orden judicial de retención de fondos y comiso penal - Juicio Nro. ${numJuicio}

De mi consideración:

Tengo a bien dirigir el presente a su autoridad con el propósito de comunicarle que, dentro de la Fase de Ejecución de la Causa Penal Nro. ${numJuicio}, seguida por el delito de ${delitoUpper}, este Tribunal de Garantías Penales del Cantón Guayaquil ha dispuesto oficiar a su representada para que proceda a disponer de forma urgente e inmediata a todas las entidades del sistema financiero nacional bajo su control, la **RETENCIÓN DE FONDOS y comiso de las cuentas de ahorro, corriente, pólizas de acumulación o cualquier otro instrumento de inversión** que mantengan los ciudadanos sentenciados que se detallan a continuación:

${listSentenciados}

Esta disposición legal se sustenta estrictamente en la sentencia ejecutoriada correspondiente a la presente causa, cuya sección resolutiva pertinente se transcribe de manera fiel a continuación:

"${resolutivaText}"

Por lo expuesto, solicito que se sirva ordenar de inmediato el acatamiento de esta medida cautelar/ejecutiva y remitir a esta judicatura los reportes de retenciones efectuadas con indicación de saldos en las cuentas intervenidas para la continuidad del trámite de ley.

Con sentimientos de distinguida consideración.

Atentamente,


Abg. Abrahan López Altamirano
SECRETARIO (E)
TRIBUNAL DE GARANTÍAS PENALES DEL CANTÓN GUAYAQUIL`;

    case "dinarp":
      return `${ofNum}
${dateStr}

Señor
DIRECTOR NACIONAL DE REGISTROS PÚBLICOS
Dirección Nacional de Registros Públicos (DINARP)
Quito.-

Asunto: Registro de interdicción penal y prohibición general de enajenar bienes (Art. 56 COIP) - Juicio Nro. ${numJuicio}

De mi consideración:

Por medio del presente, me dirijo a su autoridad para comunicarle que dentro de la Fase de Ejecución del Juicio Penal Nro. ${numJuicio}, seguido por el delito de ${delitoUpper}, este Tribunal de Garantías Penales del Cantón Guayaquil ha ordenado el registro e inscripción de la **INTERDICCIÓN PENAL** y la **PROHIBICIÓN GENERAL DE ENAJENAR bienes muebles, inmuebles y vehículos** que pertenezcan a los ciudadanos que constan como sentenciados:

${listSentenciados}

Dicha medida restrictiva de carácter civil y patrimonial se halla debidamente sustentada en la normativa del Artículo 56 del Código Orgánico Integral Penal (COIP) y la sentencia condenatoria en firme, cuya parte resolutiva se inserta de forma íntegra e idéntica a continuación:

"${resolutivaText}"

En tal virtud, agradeceré se sirva emitir la correspondiente directriz a los Registradores de la Propiedad, Registradores Mercantiles y demás oficinas registrales a nivel nacional a fin de que procedan a sentar la razón y registro de esta prohibición judicial, reportando a este Tribunal el cumplimiento de la misma en el término legal.

Con sentimientos de consideración.

Atentamente,


Abg. Abrahan López Altamirano
SECRETARIO (E)
TRIBUNAL DE GARANTÍAS PENALES DEL CANTÓN GUAYAQUIL`;

    case "cne":
      return `${ofNum}
${dateStr}

Señora Presidenta
CONSEJO NACIONAL ELECTORAL DEL ECUADOR (CNE)
Sede Nacional del CNE
Quito.-

Asunto: Suspensión de derechos políticos y de participación ciudadana por sentencia condenatoria penal - Juicio Nro. ${numJuicio}

De mi consideración:

Para los fines constitucionales y legales consiguientes, tengo a bien poner en conocimiento de su autoridad que dentro de la fase de ejecución de la causa de sustanciación penal Nro. ${numJuicio}, iniciada por el delito de ${delitoUpper}, este Tribunal de Garantías Penales del Cantón Guayaquil ha ordenado la **SUSPENSIÓN DE LOS DERECHOS POLÍTICOS Y DE PARTICIPACIÓN** de los ciudadanos declarados culpables y sentenciados que se especifican:

${listSentenciados}

La referida suspensión se aplicará de conformidad con lo previsto en la Constitución de la República del Ecuador y el Código de la Democracia, durante el lapso de vigencia de la condena de privación de libertad. A efectos de registrar la inhabilitación política, transcribo literalmente la sección resolutiva emitida por este Tribunal:

"${resolutivaText}"

Agradeceré se sirva instruir a los departamentos técnicos de su digna institución para que procedan a la inmediata suspensión en el registro y padrón electoral de los sentenciados indicados, remitiendo la debida certificación a esta judicatura para constancia procesal.

Particular que comunico para los fines pertinentes de ley.

Atentamente,


Abg. Abrahan López Altamirano
SECRETARIO (E)
TRIBUNAL DE GARANTÍAS PENALES DEL CANTÓN GUAYAQUIL`;

    case "judicatura":
      return `${ofNum}
${dateStr}

Señor Director Provincial
CONSEJO DE LA JUDICATURA DEL GUAYAS
Edificio Corte Provincial de Justicia de Guayaquil
Guayaquil.-

Asunto: Remisión de sentencia para recaudación, cobro y ejecución coactiva de multa impuesta - Juicio Nro. ${numJuicio}

De mi consideración:

Por medio de la presente, me dirijo a usted con el objeto de remitir para su conocimiento, registro y fines consiguientes de cobro administrativo la sentencia dictada dentro de la causa penal Nro. ${numJuicio}, sustanciada por el delito de ${delitoUpper}, en la cual este Tribunal de Garantías Penales del Cantón Guayaquil ha impuesto una **MULTA PECUNIARIA** a favor del Estado que debe ser recaudada e ingresada a las cuentas habilitadas de esta institución.

Los ciudadanos obligados al pago de dicha multa judicial son:

${listSentenciados}

A fin de que el departamento de cobranzas o coactivas proceda a emitir los títulos de crédito pertinentes y habilitar las formas de pago de acuerdo al marco legal respectivo, transcribo de manera textual la sección resolutiva de la sentencia condenatoria:

"${resolutivaText}"

Agradezco se digne disponer a quien corresponda se brinde la prioridad a este cobro estatal y se certifique el estado de pago o depósito a este Tribunal para la declaratoria de extinción oportuna de la pena pecuniaria.

Atentamente,


Abg. Abrahan López Altamirano
SECRETARIO (E)
TRIBUNAL DE GARANTÍAS PENALES DEL CANTÓN GUAYAQUIL`;

    default:
      return "";
  }
}
