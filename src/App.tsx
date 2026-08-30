import React, { useState, useRef } from "react";
import { 
  Upload, 
  FileText, 
  User, 
  Plus, 
  Trash2, 
  Copy, 
  Check, 
  FileCode, 
  RefreshCw, 
  Edit3, 
  AlertCircle, 
  Download, 
  Scale, 
  Gavel, 
  Building2, 
  UserX, 
  DollarSign, 
  FileSignature, 
  Maximize2,
  Minimize2
} from "lucide-react";
import { ExtractedSentenceData, TabId, Sentenciado } from "./types";
import { defaultSentenceExample, generateOficioText, getFormattedDate } from "./templates";

export default function App() {
  // State for extracted or currently edited sentence data
  const [data, setData] = useState<ExtractedSentenceData>(defaultSentenceExample);
  
  // Custom Oficio number state
  const currentYear = new Date().getFullYear();
  const [customOfNo, setCustomOfNo] = useState<string>(`Oficio Nro. 09281-2024-01824-TGP-EXEC-${currentYear}`);

  // UI state
  const [activeTab, setActiveTab] = useState<TabId>("sbancos");
  const [copied, setCopied] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // File upload state
  const [isDragActive, setIsDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Text pasting state for alternate quick processing
  const [pastedText, setPastedText] = useState<string>("");
  const [showPasteArea, setShowPasteArea] = useState<boolean>(false);

  // Print / Fullscreen preview mode
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Handle Drag events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  // Process dropped/selected PDF or Text file
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    setErrorMessage(null);
    setSuccessMessage(null);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  // Convert file to base64 and send to server API
  const processFile = async (file: File) => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      
      if (isPdf) {
        // Read file as Base64 for the PDF Gemini backend integration
        const reader = new FileReader();
        reader.onload = async () => {
          const base64String = (reader.result as string).split(",")[1];
          try {
            await sendToProcessApi({ pdfBase64: base64String });
          } catch (err: any) {
            setErrorMessage(`Error de procesamiento: ${err.message || "No se pudo extraer la información del PDF."}`);
            setLoading(false);
          }
        };
        reader.onerror = () => {
          setErrorMessage("Error al leer el archivo PDF localmente.");
          setLoading(false);
        };
        reader.readAsDataURL(file);
      } else {
        // Fallback for text files or Word files if read as text
        const reader = new FileReader();
        reader.onload = async () => {
          const textContent = reader.result as string;
          try {
            await sendToProcessApi({ textContent });
          } catch (err: any) {
            setErrorMessage(`Error de procesamiento: ${err.message || "No se pudo extraer la información del archivo de texto."}`);
            setLoading(false);
          }
        };
        reader.onerror = () => {
          setErrorMessage("Error al leer el archivo de texto.");
          setLoading(false);
        };
        reader.readAsText(file);
      }
    } catch (error: any) {
      console.error(error);
      setErrorMessage(`Ocurrió un error inesperado al cargar el archivo: ${error.message}`);
      setLoading(false);
    }
  };

  // API Call to Express backend with Gemini API
  const sendToProcessApi = async (payload: { pdfBase64?: string; textContent?: string }) => {
    try {
      const response = await fetch("/api/process-sentence", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Fallo en la comunicación con el servidor.");
      }

      const extractedData: ExtractedSentenceData = await response.json();
      
      if (!extractedData.numeroJuicio && !extractedData.seccionResolutiva) {
        throw new Error("El modelo de IA no pudo encontrar datos de sentencia válidos en el documento.");
      }

      // Update states with newly extracted data
      setData(extractedData);
      
      // Update custom oficio number prefix
      const judicialNo = extractedData.numeroJuicio || "09281-XXXX-XXXXX";
      setCustomOfNo(`Oficio Nro. ${judicialNo}-TGP-EXEC-${currentYear}`);
      setSuccessMessage("La sentencia ha sido procesada con éxito mediante Inteligencia Artificial.");
    } catch (error: any) {
      console.error("API error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Handle manually parsing raw text pasted by user
  const handleProcessPastedText = async () => {
    if (!pastedText.trim()) {
      setErrorMessage("Por favor, ingrese o pegue algún texto de la sentencia condenatoria.");
      return;
    }
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await sendToProcessApi({ textContent: pastedText });
      setShowPasteArea(false);
    } catch (err: any) {
      setErrorMessage(err.message || "No se pudo procesar el texto ingresado.");
    } finally {
      setLoading(false);
    }
  };

  // Form field editors
  const handleJuicioChange = (val: string) => {
    setData(prev => {
      const next = { ...prev, numeroJuicio: val };
      setCustomOfNo(`Oficio Nro. ${val}-TGP-EXEC-${currentYear}`);
      return next;
    });
  };

  const handleDelitoChange = (val: string) => {
    setData(prev => ({ ...prev, delito: val }));
  };

  const handleResolutivaChange = (val: string) => {
    setData(prev => ({ ...prev, seccionResolutiva: val }));
  };

  // Sentenciados list actions
  const handleSentenciadoChange = (index: number, field: keyof Sentenciado, value: string) => {
    const updated = [...data.sentenciados];
    updated[index] = { ...updated[index], [field]: value };
    setData(prev => ({ ...prev, sentenciados: updated }));
  };

  const addSentenciado = () => {
    setData(prev => ({
      ...prev,
      sentenciados: [...prev.sentenciados, { nombre: "", cedula: "" }]
    }));
  };

  const removeSentenciado = (index: number) => {
    const updated = data.sentenciados.filter((_, i) => i !== index);
    setData(prev => ({ ...prev, sentenciados: updated }));
  };

  // Pre-load demo examples for fast demonstration
  const loadDemo = (type: "robo" | "cohecho" | "transito") => {
    setErrorMessage(null);
    setSuccessMessage(null);
    let demoData: ExtractedSentenceData;

    if (type === "robo") {
      demoData = {
        numeroJuicio: "09281-2023-08544",
        sentenciados: [
          { nombre: "JOSÉ LUIS MORÁN ESPINOZA", cedula: "0955214782" }
        ],
        delito: "ROBO CON VIOLENCIA (Art. 189 Código Orgánico Integral Penal)",
        seccionResolutiva: "Administrando Justicia en Nombre del Pueblo Soberano del Ecuador y por Autoridad de la Constitución, se condena al ciudadano JOSÉ LUIS MORÁN ESPINOZA a la pena privativa de libertad de cinco años de prisión ordinaria. Atendiendo al Art. 56 del COIP, se dispone ordenar la prohibición de enajenar de todos sus bienes inmuebles y cuentas bancarias, procediendo al comiso y retención judicial de fondos bajo supervisión de la Superintendencia de Bancos y la DINARP. Adicionalmente, se suspenden de pleno derecho sus derechos políticos y constitucionales de sufragio conforme lo dispone el CNE por el tiempo de la condena, y se le impone la multa de cuatro salarios básicos unificados del trabajador, que deberá cancelar ante el Consejo de la Judicatura del Guayas."
      };
    } else if (type === "cohecho") {
      demoData = {
        numeroJuicio: "09285-2022-00124",
        sentenciados: [
          { nombre: "RICARDO ANTONIO VERA MOREIRA", cedula: "0912458362" },
          { nombre: "GLORIA ESPERANZA BRIONES LARA", cedula: "0924718596" }
        ],
        delito: "COHECHO AGRAVADO (Art. 280 Código Orgánico Integral Penal)",
        seccionResolutiva: "Por las consideraciones expuestas, se declara a RICARDO ANTONIO VERA MOREIRA y GLORIA ESPERANZA BRIONES LARA culpables en calidad de autores directos del delito de Cohecho. Se les impone la pena privativa de libertad de seis años. Se ordena la interdicción penal civil y la prohibición absoluta de enajenar todos sus bienes registrados en la DINARP. Asimismo, se dispone la inmediata retención de cuentas de ahorro y corrientes en el sistema financiero nacional a través de la Superintendencia de Bancos para asegurar la reparación integral. Se declara la pérdida de sus derechos de participación ciudadana y de elegir y ser elegidos ante el Consejo Nacional Electoral (CNE), y se dispone el cobro de la multa judicial por un valor correspondiente a veinte salarios básicos para cada sentenciado, pagaderos a la cuenta institucional del Consejo de la Judicatura."
      };
    } else {
      demoData = {
        numeroJuicio: "09281-2024-00215",
        sentenciados: [
          { nombre: "EDWIN GEOVANNY SOLÍS PLAZA", cedula: "1205634125" }
        ],
        delito: "TRÁFICO ILÍCITO DE SUSTANCIAS A GRAN ESCALA (Art. 220.1.d COIP)",
        seccionResolutiva: "Declarar la culpabilidad del procesado EDWIN GEOVANNY SOLÍS PLAZA, imponiéndole la pena privativa de libertad de diez años. Como medidas de carácter pecuniario y real, de conformidad con lo establecido en el Art. 56 del COIP, se dispone la retención y congelamiento de todas las cuentas y fondos monetarios del sentenciado por intermedio de la Superintendencia de Bancos. Se decreta la prohibición de enajenar bienes y vehículos, oficiando a la DINARP. En cumplimiento de las garantías políticas constitucionales, se decreta la inhabilitación absoluta de derechos políticos notificando al Consejo Nacional Electoral. Se le impone la multa de cuarenta salarios básicos unificados a favor del Consejo de la Judicatura."
      };
    }

    setData(demoData);
    setCustomOfNo(`Oficio Nro. ${demoData.numeroJuicio}-TGP-EXEC-${currentYear}`);
    setSuccessMessage(`Se ha cargado con éxito el caso de simulación por ${type.toUpperCase()}.`);
  };

  // Get active raw text content
  const activeOficioText = generateOficioText(activeTab, data, customOfNo);

  // Copy to Clipboard handler
  const copyToClipboard = () => {
    navigator.clipboard.writeText(activeOficioText);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  // Download Oficio as txt
  const downloadAsTxt = () => {
    const blob = new Blob([activeOficioText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${customOfNo.replace(/\//g, "-")}_${activeTab.toUpperCase()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div id="app-root" className="flex flex-col h-screen w-full bg-[#f1f5f9] text-slate-800 font-sans overflow-hidden">
      
      {/* 1. INSTITUTIONAL HEADER */}
      <header id="header-inst" className="bg-[#0f172a] text-white px-6 py-4 flex items-center justify-between border-b-4 border-[#1e293b] shadow-md shrink-0">
        <div className="flex items-center space-x-4">
          <div className="bg-[#1e293b] p-2 rounded-lg border border-slate-700 shadow-inner flex items-center justify-center">
            <Scale className="w-8 h-8 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold tracking-widest uppercase bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                ECUADOR
              </span>
              <h1 className="text-xs font-bold tracking-widest uppercase text-slate-300">
                FUNCIÓN JUDICIAL
              </h1>
            </div>
            <h2 className="text-base md:text-lg font-extrabold text-white tracking-tight">
              TRIBUNAL DE GARANTÍAS PENALES DEL CANTÓN GUAYAQUIL
            </h2>
          </div>
        </div>
        <div className="text-right hidden sm:block">
          <span className="text-xs bg-amber-500 hover:bg-amber-600 text-slate-950 px-2.5 py-1 rounded font-bold transition-colors">
            FASE DE EJECUCIÓN
          </span>
          <p className="text-[10px] mt-1 text-slate-400 font-mono">
            Guayaquil - Corte Provincial del Guayas
          </p>
        </div>
      </header>

      {/* ERROR & SUCCESS BANNER */}
      {errorMessage && (
        <div className="bg-red-50 border-y border-red-200 text-red-800 px-4 py-2.5 flex items-center justify-between shrink-0 text-xs">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span><strong>Atención:</strong> {errorMessage}</span>
          </div>
          <button 
            onClick={() => setErrorMessage(null)} 
            className="text-red-800 hover:text-red-950 font-bold px-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {successMessage && (
        <div className="bg-emerald-50 border-y border-emerald-200 text-emerald-800 px-4 py-2.5 flex items-center justify-between shrink-0 text-xs">
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span><strong>Éxito:</strong> {successMessage}</span>
          </div>
          <button 
            onClick={() => setSuccessMessage(null)} 
            className="text-emerald-800 hover:text-emerald-950 font-bold px-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <div className="flex flex-1 overflow-hidden p-4 gap-4 flex-col lg:flex-row">
        
        {/* LEFT COLUMN: Input, Upload & Data Extract */}
        <div id="left-sidebar" className={`w-full lg:w-[38%] flex flex-col gap-3 overflow-y-auto pr-1 ${isFullscreen ? 'hidden lg:hidden' : ''}`}>
          
          {/* DRAG & DROP PDF UPLOAD AREA */}
          <div 
            id="drag-drop-area"
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-5 flex flex-col items-center justify-center text-center transition-all ${
              isDragActive 
                ? "border-amber-500 bg-amber-50/40" 
                : "border-slate-300 bg-white hover:border-blue-500 hover:bg-slate-50/50"
            }`}
          >
            <Upload className={`w-10 h-10 mb-2 ${isDragActive ? "text-amber-500 animate-bounce" : "text-slate-400"}`} />
            
            <p className="text-sm font-semibold text-slate-700">
              Subir Sentencia Condenatoria en PDF
            </p>
            <p className="text-[11px] text-slate-500 mt-1 max-w-xs">
              Arrastre el archivo original del proceso judicial o haga clic aquí para examinar archivos.
            </p>

            <div className="mt-3 flex items-center space-x-2">
              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-semibold py-1.5 px-3 rounded-lg cursor-pointer transition-colors"
              >
                Buscar Archivo
              </button>
              <button
                type="button"
                onClick={() => setShowPasteArea(!showPasteArea)}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold py-1.5 px-3 rounded-lg cursor-pointer transition-colors"
              >
                {showPasteArea ? "Ocultar Entrada" : "Pegar Texto de Sentencia"}
              </button>
            </div>

            <input 
              ref={fileInputRef}
              type="file" 
              accept=".pdf,.txt" 
              className="hidden" 
              onChange={handleFileChange}
            />

            {loading && (
              <div className="mt-4 flex flex-col items-center">
                <RefreshCw className="w-6 h-6 text-blue-600 animate-spin" />
                <span className="text-[11px] font-semibold text-blue-700 mt-2">
                  Procesando con IA de Gemini...
                </span>
                <span className="text-[9px] text-slate-400 mt-0.5">
                  Extrayendo cédulas, juicio, delito y parte resolutiva literal
                </span>
              </div>
            )}
          </div>

          {/* PASTE TEXT AREA (IF EXPANDED) */}
          {showPasteArea && (
            <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <h3 className="text-xs font-bold text-slate-700 uppercase mb-2">Ingresar Texto Manual para Análisis de IA</h3>
              <textarea
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Copie y pegue aquí el contenido textual de la Sentencia del Tribunal de Garantías Penales, especialmente el encabezado y la sección resolutiva..."
                className="w-full h-32 p-2 border border-slate-300 rounded text-xs font-sans focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
              <div className="mt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowPasteArea(false)}
                  className="px-3 py-1 text-xs text-slate-500 hover:bg-slate-100 rounded"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleProcessPastedText}
                  disabled={loading}
                  className="px-3 py-1 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold disabled:bg-slate-400"
                >
                  {loading ? "Analizando..." : "Analizar con Gemini"}
                </button>
              </div>
            </div>
          )}

          {/* SIMULATION CASES (QUICK TESTING) */}
          <div className="bg-[#f8fafc] border border-slate-200 rounded-xl p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Casos de Simulación Rápida
              </span>
              <span className="text-[9px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-mono font-semibold">
                Guayaquil Penales
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => loadDemo("robo")}
                className="bg-white border border-slate-300 hover:border-blue-500 hover:bg-blue-50 text-slate-700 text-[10px] font-medium py-1 px-2 rounded text-center truncate cursor-pointer transition-colors"
              >
                Caso 1: Robo Violento
              </button>
              <button
                type="button"
                onClick={() => loadDemo("cohecho")}
                className="bg-white border border-slate-300 hover:border-blue-500 hover:bg-blue-50 text-slate-700 text-[10px] font-medium py-1 px-2 rounded text-center truncate cursor-pointer transition-colors"
              >
                Caso 2: Cohecho Estatal
              </button>
              <button
                type="button"
                onClick={() => loadDemo("transito")}
                className="bg-white border border-slate-300 hover:border-blue-500 hover:bg-blue-50 text-slate-700 text-[10px] font-medium py-1 px-2 rounded text-center truncate cursor-pointer transition-colors"
              >
                Caso 3: Tráfico Drogas
              </button>
            </div>
          </div>

          {/* EDITABLE/EXTRACTED FIELDS EDITOR PANEL */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex-1 flex flex-col min-h-[420px]">
            <div className="flex items-center justify-between border-b pb-2 mb-3">
              <div className="flex items-center space-x-1.5">
                <FileCode className="w-4 h-4 text-slate-500" />
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Editor de Datos de Ejecución
                </h3>
              </div>
              <span className="text-[9px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                Editable para Oficios
              </span>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto pr-1">
              
              {/* JUICIO */}
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Número de Juicio (17 dígitos)
                </label>
                <input
                  type="text"
                  value={data.numeroJuicio}
                  onChange={(e) => handleJuicioChange(e.target.value)}
                  placeholder="09281-2024-01824"
                  className="w-full p-2 border border-slate-300 rounded font-mono text-xs text-blue-950 font-bold focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* DELITO */}
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Delito Imputado / Tipo Penal
                </label>
                <input
                  type="text"
                  value={data.delito}
                  onChange={(e) => handleDelitoChange(e.target.value)}
                  placeholder="Ej: ROBO CON VIOLENCIA"
                  className="w-full p-2 border border-slate-300 rounded text-xs font-semibold focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* SENTENCIADOS DYNAMIC GRID */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Sujetos Sentenciados (Nombres y Cédulas)
                  </label>
                  <button
                    type="button"
                    onClick={addSentenciado}
                    className="flex items-center space-x-1 text-[10px] text-blue-600 hover:text-blue-800 font-bold"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Añadir Sentenciado</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto border border-slate-100 p-2 rounded bg-slate-50">
                  {data.sentenciados.length === 0 ? (
                    <p className="text-[11px] text-slate-500 italic text-center py-2">
                      No hay sentenciados registrados. Haga clic en "Añadir" para registrar uno.
                    </p>
                  ) : (
                    data.sentenciados.map((sentenciado, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-white p-2 rounded shadow-xs border border-slate-200">
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center space-x-1">
                            <span className="text-[9px] font-mono text-slate-400">#{idx + 1}</span>
                            <input
                              type="text"
                              value={sentenciado.nombre}
                              onChange={(e) => handleSentenciadoChange(idx, "nombre", e.target.value)}
                              placeholder="NOMBRES COMPLETOS"
                              className="w-full p-1 text-[11px] font-bold text-slate-800 border-b border-slate-200 focus:border-blue-500 focus:outline-none uppercase"
                            />
                          </div>
                          <input
                            type="text"
                            value={sentenciado.cedula}
                            onChange={(e) => handleSentenciadoChange(idx, "cedula", e.target.value)}
                            placeholder="Cédula de Identidad (10 dígitos)"
                            className="w-full p-1 text-[10px] font-mono text-slate-600 border-b border-slate-100 focus:border-blue-500 focus:outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSentenciado(idx)}
                          className="p-1 hover:bg-red-50 rounded text-red-500 hover:text-red-700"
                          title="Eliminar sentenciado"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* SECCIÓN RESOLUTIVA */}
              <div className="flex-1 flex flex-col">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Sección Resolutiva Textual (Fallo Judicial Transcripto)
                </label>
                <textarea
                  value={data.seccionResolutiva}
                  onChange={(e) => handleResolutivaChange(e.target.value)}
                  placeholder="Inserte la transcripción de la resolución de la sentencia para la citación del oficio..."
                  className="w-full flex-1 p-2 border border-slate-300 rounded text-[11px] font-sans leading-relaxed text-slate-700 italic focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:outline-none bg-slate-50/50 min-h-[140px]"
                />
              </div>

            </div>

            {/* QUICK ACTIONS FOR EDITOR */}
            <div className="mt-3 pt-2 border-t flex justify-between items-center bg-slate-50 -mx-4 -mb-4 p-3 rounded-b-xl">
              <span className="text-[10px] text-slate-500 italic">
                Cualquier cambio se refleja al instante en el documento de la derecha.
              </span>
              <button
                type="button"
                onClick={() => {
                  setData(defaultSentenceExample);
                  setCustomOfNo(`Oficio Nro. ${defaultSentenceExample.numeroJuicio}-TGP-EXEC-${currentYear}`);
                  setSuccessMessage("Se han restablecido los valores iniciales de prueba.");
                }}
                className="text-[10px] text-slate-600 hover:text-blue-700 hover:underline flex items-center space-x-1"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Restablecer</span>
              </button>
            </div>

          </div>

        </div>

        {/* RIGHT COLUMN: Tabbed Oficio Preview & Generation */}
        <div id="right-workspace" className={`flex flex-col bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden ${isFullscreen ? 'w-full' : 'w-full lg:w-[62%]'}`}>
          
          {/* OFICIO NO. BAR */}
          <div className="bg-[#1e293b] text-slate-200 px-4 py-3 flex flex-wrap items-center justify-between border-b border-slate-700 shrink-0 gap-2">
            <div className="flex items-center space-x-2">
              <Edit3 className="w-4 h-4 text-amber-400" />
              <label className="text-xs font-bold uppercase text-slate-300">
                Código de Oficio:
              </label>
              <input
                type="text"
                value={customOfNo}
                onChange={(e) => setCustomOfNo(e.target.value)}
                className="bg-slate-800 text-amber-300 px-2 py-1 rounded text-xs font-mono font-bold w-64 md:w-80 focus:ring-1 focus:ring-amber-500 focus:outline-none border border-slate-700"
                placeholder="Oficio Nro. XXXXX-TGP-EXEC-2024"
              />
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-1 hover:bg-slate-800 rounded text-slate-300 hover:text-white transition-colors"
                title={isFullscreen ? "Vista normal" : "Maximizar área de documento"}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded font-bold uppercase animate-pulse">
                Generador Activo
              </span>
            </div>
          </div>

          {/* TAB BUTTONS (4 INTERACTIVE INDEPENDENT TABS) */}
          <div className="flex bg-slate-100 p-1 border-b border-slate-200 gap-1 overflow-x-auto shrink-0 select-none">
            
            <button
              id="tab-sbancos"
              onClick={() => { setActiveTab("sbancos"); setCopied(false); }}
              className={`flex-1 min-w-[130px] py-2 px-3 text-[10px] font-bold rounded uppercase transition-all ${
                activeTab === "sbancos"
                  ? "bg-[#0f172a] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-200"
              }`}
            >
              1. Super. Bancos
            </button>

            <button
              id="tab-dinarp"
              onClick={() => { setActiveTab("dinarp"); setCopied(false); }}
              className={`flex-1 min-w-[130px] py-2 px-3 text-[10px] font-bold rounded uppercase transition-all ${
                activeTab === "dinarp"
                  ? "bg-[#0f172a] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-200"
              }`}
            >
              2. DINARP (Art. 56)
            </button>

            <button
              id="tab-cne"
              onClick={() => { setActiveTab("cne"); setCopied(false); }}
              className={`flex-1 min-w-[130px] py-2 px-3 text-[10px] font-bold rounded uppercase transition-all ${
                activeTab === "cne"
                  ? "bg-[#0f172a] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-200"
              }`}
            >
              3. C.N.E. (D. Políticos)
            </button>

            <button
              id="tab-judicatura"
              onClick={() => { setActiveTab("judicatura"); setCopied(false); }}
              className={`flex-1 min-w-[130px] py-2 px-3 text-[10px] font-bold rounded uppercase transition-all ${
                activeTab === "judicatura"
                  ? "bg-[#0f172a] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-200"
              }`}
            >
              4. C. Judicatura (Multa)
            </button>

          </div>

          {/* TAB DETAILED CARD WITH OFICIO PREVIEW */}
          <div className="flex-1 bg-white p-6 md:p-8 overflow-y-auto flex flex-col justify-between shadow-inner select-text">
            
            {/* OFICIO DOCUMENT WRAPPER */}
            <div id="judicial-document" className="max-w-2xl mx-auto w-full bg-white border border-slate-100 p-6 md:p-8 rounded-lg shadow-xs flex-1 flex flex-col justify-between">
              
              <div className="space-y-6">
                
                {/* LETTERHEAD */}
                <div className="flex justify-between items-start border-b pb-4 border-slate-100">
                  <div className="flex items-center space-x-2.5">
                    {/* Simplified Escudo Nacional outline / emblem */}
                    <div className="w-14 h-14 border border-slate-300 bg-slate-50 flex flex-col items-center justify-center p-1 rounded select-none">
                      <div className="w-8 h-6 bg-yellow-400 rounded-t-xs"></div>
                      <div className="w-8 h-4 bg-blue-500"></div>
                      <div className="w-8 h-4 bg-red-500 rounded-b-xs"></div>
                      <span className="text-[7px] font-mono font-extrabold text-slate-500 mt-1 uppercase scale-95">
                        ESCUDO EC
                      </span>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold font-mono text-slate-400 tracking-wider uppercase">
                        Sede Cantón Guayaquil
                      </p>
                      <p className="text-xs font-serif font-bold text-slate-800 leading-tight">
                        Tribunal de Garantías Penales
                      </p>
                      <p className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">
                        Guayas - Ecuador
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right text-[11px] leading-tight font-serif italic text-slate-600">
                    <p className="font-bold text-slate-800 not-italic font-sans text-[10px] tracking-wide mb-1 select-none">
                      DOCUMENTO OFICIAL DEFINITIVO
                    </p>
                    <p>{getFormattedDate()}</p>
                    <p className="font-mono text-[10px] mt-1 font-bold text-blue-900">{customOfNo}</p>
                  </div>
                </div>

                {/* OFICIO CONTENT (SERIF FONTS TO IMITATE ACTUAL Ecuadorian OFICIO) */}
                <div className="font-serif text-[13px] md:text-sm space-y-4 text-justify leading-relaxed text-slate-900">
                  
                  {/* Destinatario */}
                  {activeTab === "sbancos" && (
                    <div id="destinatario-sbancos">
                      <p className="font-bold uppercase">Señor</p>
                      <p className="font-bold uppercase text-blue-900">SUPERINTENDENTE DE BANCOS DEL ECUADOR</p>
                      <p className="font-bold text-slate-700">Superintendencia de Bancos</p>
                      <p className="italic text-slate-500">Ciudad de Guayaquil / Quito.-</p>
                    </div>
                  )}

                  {activeTab === "dinarp" && (
                    <div id="destinatario-dinarp">
                      <p className="font-bold uppercase">Señor</p>
                      <p className="font-bold uppercase text-blue-900">DIRECTOR NACIONAL DE REGISTROS PÚBLICOS</p>
                      <p className="font-bold text-slate-700">Dirección Nacional de Registros Públicos (DINARP)</p>
                      <p className="italic text-slate-500">Quito.-</p>
                    </div>
                  )}

                  {activeTab === "cne" && (
                    <div id="destinatario-cne">
                      <p className="font-bold uppercase">Señor Presidente / Directora Provincial</p>
                      <p className="font-bold uppercase text-blue-900">CONSEJO NACIONAL ELECTORAL DEL ECUADOR (CNE)</p>
                      <p className="font-bold text-slate-700">Delegación Electoral del Guayas / Matriz Quito</p>
                      <p className="italic text-slate-500">Ciudad.-</p>
                    </div>
                  )}

                  {activeTab === "judicatura" && (
                    <div id="destinatario-judicatura">
                      <p className="font-bold uppercase">Señor Director Provincial</p>
                      <p className="font-bold uppercase text-blue-900">CONSEJO DE LA JUDICATURA DEL GUAYAS</p>
                      <p className="font-bold text-slate-700">Edificio Corte Provincial de Justicia de Guayaquil</p>
                      <p className="italic text-slate-500">Guayaquil.-</p>
                    </div>
                  )}

                  {/* Asunto */}
                  <div className="bg-slate-50 p-2.5 rounded border border-slate-100 text-xs font-sans">
                    <p className="font-bold text-slate-700 block uppercase tracking-wide text-[10px]">
                      Asunto de Notificación Procesal:
                    </p>
                    <p className="text-slate-800 font-semibold">
                      {activeTab === "sbancos" && `Orden judicial de retención de fondos y comiso penal de cuentas - Juicio Nro. ${data.numeroJuicio}`}
                      {activeTab === "dinarp" && `Inscripción de interdicción penal y prohibición general de enajenar bienes - Art. 56 COIP - Juicio Nro. ${data.numeroJuicio}`}
                      {activeTab === "cne" && `Suspensión de derechos políticos por sentencia ejecutoriada penal - Juicio Nro. ${data.numeroJuicio}`}
                      {activeTab === "judicatura" && `Remisión de sentencia penal para recaudación y ejecución coactiva de multa - Juicio Nro. ${data.numeroJuicio}`}
                    </p>
                  </div>

                  {/* Body Pre-Quotes */}
                  <div>
                    <p>De mi consideración:</p>
                    <br />
                    
                    {activeTab === "sbancos" && (
                      <p>
                        Por medio del presente, y en cumplimiento de lo expresamente ordenado dentro de la Fase de Ejecución de la Causa Penal signada con el número <strong>{data.numeroJuicio || "09281-XXXX-XXXXX"}</strong>, sustanciada en este Tribunal por el delito de <strong>{(data.delito || "DELITO").toUpperCase()}</strong>, notifico a usted que mediante auto en firme se ha dispuesto oficiar a su representada para que ordene a todas las entidades bancarias y del sistema cooperativo nacional la inmediata **RETENCIÓN Y COMISO** de cuentas bancarias de los ciudadanos sentenciados:
                      </p>
                    )}

                    {activeTab === "dinarp" && (
                      <p>
                        Para los fines previstos en la Ley, me dirijo a usted con el objeto de notificarle que dentro del proceso de ejecución de la condena penal Nro. <strong>{data.numeroJuicio || "09281-XXXX-XXXXX"}</strong>, correspondiente al delito de <strong>{(data.delito || "DELITO").toUpperCase()}</strong>, este Tribunal de Garantías Penales de Guayaquil ha ordenado el registro nacional de la **INTERDICCIÓN PENAL** civil y la consecuente **PROHIBICIÓN GENERAL DE ENAJENAR** todos los bienes pertenecientes a los sentenciados que a continuación se detallan:
                      </p>
                    )}

                    {activeTab === "cne" && (
                      <p>
                        Cúmpleme comunicar a usted que dentro de la fase de ejecución de la sentencia penal Nro. <strong>{data.numeroJuicio || "09281-XXXX-XXXXX"}</strong>, que se sigue por el delito de <strong>{(data.delito || "DELITO").toUpperCase()}</strong>, este Tribunal de Garantías Penales del Cantón Guayaquil ha ordenado la de ley **SUSPENSIÓN DE DERECHOS POLÍTICOS Y DE PARTICIPACIÓN CIUDADANA** de los siguientes procesados declarados culpables:
                      </p>
                    )}

                    {activeTab === "judicatura" && (
                      <p>
                        En cumplimiento de lo resuelto dentro de la causa de ejecución de sentencia penal Nro. <strong>{data.numeroJuicio || "09281-XXXX-XXXXX"}</strong>, seguida por el delito penal de <strong>{(data.delito || "DELITO").toUpperCase()}</strong>, remito a su despacho los datos de identificación de los sentenciados a efectos de que proceda a iniciar el proceso legal correspondiente para el cobro coercitivo y recaudación de la **MULTA PECUNIARIA** dictada contra los deudores:
                      </p>
                    )}
                  </div>

                  {/* Sentenciados List Block */}
                  <div className="bg-slate-50/50 p-2.5 rounded border border-slate-150 font-sans text-xs">
                    <p className="font-bold text-slate-600 uppercase text-[9px] tracking-wide mb-1">
                      Sujetos Procesales Objeto del Oficio:
                    </p>
                    <ul className="space-y-1">
                      {data.sentenciados.length > 0 ? (
                        data.sentenciados.map((s, index) => (
                          <li key={index} className="flex items-center space-x-1 font-semibold text-slate-800">
                            <span className="text-slate-400 font-mono">▸</span>
                            <span>{s.nombre || "[SIN NOMBRE]"}</span>
                            <span className="text-slate-500 font-normal">
                              - Cédula / Pasaporte: 
                            </span>
                            <span className="font-mono text-slate-900 bg-white px-1 py-0.5 rounded border border-slate-200">
                              {s.cedula || "No registrada"}
                            </span>
                          </li>
                        ))
                      ) : (
                        <li className="text-red-500 italic">No se han registrado sentenciados para este oficio.</li>
                      )}
                    </ul>
                  </div>

                  {/* Body Mid Context */}
                  <p>
                    La presente orden de ejecución judicial se fundamenta estrictamente en el fallo dictado por los Jueces de este Tribunal Penal, cuya sección resolutiva e imperativa pertinente se transcribe a continuación de manera fiel y literal:
                  </p>

                  {/* TRANSCRIPCIÓN EXACTA ENTRE COMILLAS */}
                  <div className="my-4 px-6 py-2.5 border-l-4 border-slate-800 bg-slate-50 rounded-r text-justify">
                    <p className="italic font-medium text-slate-800 leading-relaxed">
                      "{data.seccionResolutiva || "[Sección resolutiva no registrada o vacía. Por favor ingrese el fallo judicial literal]"}"
                    </p>
                  </div>

                  {/* Body Post-Quotes */}
                  <div>
                    {activeTab === "sbancos" && (
                      <p>
                        Agradeceré a su autoridad se digne expedir las circulares pertinentes del caso con carácter de urgente a todas las instituciones de la banca privada y pública, reportando a esta judicatura los números de cuentas bancarias retenidas y los saldos respectivos.
                      </p>
                    )}

                    {activeTab === "dinarp" && (
                      <p>
                        Consecuentemente, se servirá coordinar de forma perentoria con los Registradores de la Propiedad y Registradores Mercantiles para que realicen las respectivas anotaciones al margen de las escrituras e inscripciones vehiculares correspondientes, limitando la transferencia de dominio.
                      </p>
                    )}

                    {activeTab === "cne" && (
                      <p>
                        De la misma forma, solicito a usted ordenar el registro e inhabilitación inmediata de los sentenciados en el padrón electoral nacional a fin de dar pleno cumplimiento a los efectos civiles y constitucionales del fallo judicial penal ejecutoriado.
                      </p>
                    )}

                    {activeTab === "judicatura" && (
                      <p>
                        El pago correspondiente deberá ser depositado de forma íntegra a las cuentas destinadas para multas de la Función Judicial del Guayas, debiendo certificar a esta autoridad procesal tan pronto como se haya cumplido con el depósito para la extinción respectiva.
                      </p>
                    )}
                  </div>

                  <p className="mt-4">
                    Particular que comunico para los fines de ley correspondientes y su inmediato acatamiento.
                  </p>

                  <p className="text-xs pt-2">
                    Con sentimientos de distinguida consideración.
                  </p>

                </div>

                {/* SIGNATURE BLOCK */}
                <div className="mt-8 pt-6 border-t border-slate-100 font-serif">
                  <p className="text-xs italic text-slate-500 mb-10 select-none">Atentamente,</p>
                  
                  <div className="inline-block text-left">
                    <div className="h-0.5 w-52 bg-slate-400 mb-1"></div>
                    <p className="text-xs font-bold uppercase text-slate-800 tracking-wide">
                      Abg. Abrahan López Altamirano
                    </p>
                    <p className="text-[10px] text-slate-600 font-mono font-bold tracking-wider">
                      SECRETARIO (E)
                    </p>
                    <p className="text-[9px] text-slate-500 uppercase font-sans">
                      TRIBUNAL DE GARANTÍAS PENALES DEL CANTÓN GUAYAQUIL
                    </p>
                  </div>
                </div>

              </div>

            </div>

            {/* ACTION FOOTER BAR */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-[#f8fafc] -mx-6 md:-mx-8 -mb-6 md:-mb-8 p-4 rounded-b-xl border-t">
              
              <div className="flex items-center space-x-1.5 text-slate-500 text-xs">
                <FileSignature className="w-4 h-4 text-[#0f172a]" />
                <span>Oficio Oficial Listo para Firmar y Despachar</span>
              </div>

              <div className="flex items-center space-x-2">
                
                {/* Download Text Button */}
                <button
                  type="button"
                  onClick={downloadAsTxt}
                  className="flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer border border-slate-200"
                  title="Descargar oficio en archivo de texto plano (.txt)"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar TXT</span>
                </button>

                {/* COPY TO CLIPBOARD BUTTON */}
                <button
                  id="btn-copy-oficio"
                  type="button"
                  onClick={copyToClipboard}
                  className={`flex items-center space-x-1.5 text-white px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer ${
                    copied 
                      ? "bg-emerald-600 hover:bg-emerald-700" 
                      : "bg-[#0f172a] hover:bg-slate-800"
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-100" />
                      <span>¡TEXTO COPIADO!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-slate-300" />
                      <span>COPIAR TEXTO AL PORTAPAPELES</span>
                    </>
                  )}
                </button>

              </div>

            </div>

          </div>

        </div>

      </div>

      {/* 6. SYSTEM FOOTER */}
      <footer id="system-footer" className="bg-slate-100 border-t border-slate-200 px-6 py-2.5 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-500 gap-2 shrink-0">
        <div className="flex items-center space-x-1.5">
          <Gavel className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-mono tracking-wide">SISTEMA DE APOYO PROCESAL PENAL - FASE DE EJECUCIÓN v2.5</span>
        </div>
        <div className="flex items-center space-x-3 italic font-medium">
          <span className="text-slate-600">Abg. Abrahan López Altamirano (SESIÓN SECRETARÍA)</span>
          <span className="text-slate-300">●</span>
          <span className="bg-slate-200 px-1.5 py-0.5 rounded not-italic font-sans text-slate-600 text-[9px]">Guayaquil, Ecuador</span>
        </div>
      </footer>

    </div>
  );
}
