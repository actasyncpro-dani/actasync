import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  Pause,
  Play,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Mail,
  Download,
  ShieldCheck,
  Edit3,
  Clock,
  ClipboardList,
  RefreshCw,
  X,
  Send,
  FileCheck2,
  Stethoscope,
  Briefcase,
  Layers
} from 'lucide-react';

// Definición de plantillas y sus campos obligatorios / etiquetas por reglas
const TEMPLATES = {
  clinico: {
    id: 'clinico',
    name: 'Informe Clínico / Operativo',
    icon: Stethoscope,
    docTitle: 'INFORME CLÍNICO / OPERATIVO',
    fields: [
      { key: 'motivo_consulta', label: 'Motivo de Consulta' },
      { key: 'examen_fisico', label: 'Examen Físico' },
      { key: 'diagnostico', label: 'Diagnóstico' },
      { key: 'plan_trabajo', label: 'Plan de Trabajo' }
    ],
    sampleText:
      'Paciente masculino de 45 años acude por dolor lumbar derecho de 3 días de evolución tras levantar peso en el trabajo. Refiere irradiación leve hacia glúteo. Al examen físico: consciente, orientado, dolor a la palpación en musculatura paravertebral L4-L5, signo de Lasègue negativo bilateral, fuerza muscular conservada 5/5. Diagnóstico: lumbalgia mecánica aguda sin compromiso radicular. Plan de trabajo: reposo relativo 48h, analgesia con ibuprofeno 400mg c/8h por 5 días con protector gástrico, calor local y reevaluación en una semana si persiste molestia.',
    sampleStructured: {
      motivo_consulta:
        'Paciente masculino de 45 años acude por dolor lumbar derecho de 3 días de evolución posterior a esfuerzo físico (levantamiento de peso), con irradiación leve hacia región glútea.',
      examen_fisico:
        'Consciente y orientado. Dolor a la palpación en musculatura paravertebral L4-L5 derecha. Signo de Lasègue negativo bilateral. Fuerza muscular conservada (5/5).',
      diagnostico:
        'Lumbalgia mecánica aguda sin signos de compromiso radicular.',
      plan_trabajo:
        'Reposo relativo por 48 horas. Ibuprofeno 400 mg cada 8 horas por 5 días + protector gástrico. Aplicación de calor local. Reevaluación clínica en 7 días según evolución.'
    }
  },
  reunion: {
    id: 'reunion',
    name: 'Acta Ejecutiva de Reunión',
    icon: Briefcase,
    docTitle: 'ACTA EJECUTIVA DE REUNIÓN',
    fields: [
      { key: 'objetivo', label: 'Objetivo Principal' },
      { key: 'asistentes', label: 'Asistentes Clave' },
      { key: 'acuerdos', label: 'Acuerdos Alcanzados' },
      { key: 'proximos_pasos', label: 'Próximos Pasos' }
    ],
    sampleText:
      'Reunión de cierre de trimestre con Carlos (Dirección), María (Operaciones) y Luis (Finanzas). Objetivo revisar retrasos en entregas de clientes externos y aprobar presupuesto Q1. Acuerdos: se estandariza la plantilla de reportes antes de enviar al cliente, se reduce el tiempo de revisión de 48h a 12h. Próximos pasos: María entrega el manual el viernes, Luis libera la partida de automatización el lunes y volvemos a revisar el día 15.',
    sampleStructured: {
      objetivo:
        'Revisar retrasos en entregas a clientes externos del último trimestre y aprobar el presupuesto operativo del Q1.',
      asistentes:
        'Carlos (Dirección), María (Operaciones) y Luis (Finanzas).',
      acuerdos:
        'Estandarización de la plantilla de reportes previa al envío al cliente. Reducción del tiempo máximo de revisión de 48 horas a 12 horas.',
      proximos_pasos:
        'María entregará el manual actualizado el viernes. Luis liberará la partida de automatización el lunes. Reunión de seguimiento programada para el día 15.'
    }
  },
  consultoria: {
    id: 'consultoria',
    name: 'Reporte Técnico de Consultoría',
    icon: Layers,
    docTitle: 'REPORTE TÉCNICO DE CONSULTORÍA',
    fields: [
      { key: 'alcance', label: 'Alcance / Contexto' },
      { key: 'hallazgos', label: 'Hallazgos Críticos' },
      { key: 'recomendaciones', label: 'Recomendaciones' },
      { key: 'cierre', label: 'Cierre y Vigencia' }
    ],
    sampleText:
      'Auditoría documental realizada al flujo de recepción de expedientes. Alcance: revisión de formularios digitales y archivo en nube. Hallazgos: 35% de los reportes llegaban sin fecha de emisión ni responsable, generando reprocesos manuales de 6 horas semanales. Recomendaciones: activar campos obligatorios en el formulario de entrada y centralizar nomenclatura automática. Cierre: implementación sugerida en 10 días hábiles bajo validación del área legal.',
    sampleStructured: {
      alcance:
        'Auditoría documental al flujo de recepción de expedientes, abarcando formularios digitales de entrada y repositorio de archivo en la nube.',
      hallazgos:
        'El 35% de los reportes recibidos carecía de fecha de emisión o firma de responsable, ocasionando aproximadamente 6 horas semanales en reprocesos manuales.',
      recomendaciones:
        'Configurar campos obligatorios en el formulario de entrada y estandarizar una nomenclatura automática para el almacenamiento.',
      cierre:
        'Implementación sugerida en un plazo de 10 días hábiles, sujeta a validación previa del área legal.'
    }
  }
};

export default function App() {
  const [templateKey, setTemplateKey] = useState('clinico');
  const [rawNotes, setRawNotes] = useState(TEMPLATES.clinico.sampleText);
  const [status, setStatus] = useState('completed'); // 'idle' | 'processing' | 'completed' | 'error'
  const [isApproved, setIsApproved] = useState(false);
  const [structuredData, setStructuredData] = useState(TEMPLATES.clinico.sampleStructured);
  const [editingField, setEditingField] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Estado para el grabador de voz simulado
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(102); // 01:42 por defecto como referencia visual
  const timerRef = useRef(null);

  // Estado para el modal de envío por correo
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailSentToast, setEmailSentToast] = useState(false);

  const activeTemplate = TEMPLATES[templateKey];

  // Temporizador de grabación simulada
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordSeconds((prev) => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Cambiar de plantilla
  const handleTemplateChange = (newKey) => {
    setTemplateKey(newKey);
    setIsApproved(false);
    setEditingField(null);
    const tpl = TEMPLATES[newKey];
    setStructuredData(
      tpl.fields.reduce((acc, f) => {
        acc[f.key] = '';
        return acc;
      }, {})
    );
    setStatus('idle');
    setErrorMessage('');
  };

  // Cargar texto de ejemplo
  const loadExample = (key) => {
    setTemplateKey(key);
    setRawNotes(TEMPLATES[key].sampleText);
    setStructuredData(TEMPLATES[key].sampleStructured);
    setStatus('completed');
    setIsApproved(false);
    setEditingField(null);
    setErrorMessage('');
  };

  // Llamada real a la API de Gemini con reintentos exponenciales
  const processWithGemini = async () => {
    if (!rawNotes.trim()) {
      setErrorMessage('Por favor ingresa o dicta notas antes de procesar.');
      return;
    }

    setStatus('processing');
    setIsApproved(false);
    setErrorMessage('');
    setEditingField(null);

    const apiKey = ''; // El entorno provee la clave automáticamente en runtime
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

    const properties = {};
    const propertyOrdering = [];
    activeTemplate.fields.forEach((f) => {
      properties[f.key] = {
        type: 'STRING',
        description: `Contenido estructurado y profesional para la sección "${f.label}". Si no existe información en las notas, devolver cadena vacía "".`
      };
      propertyOrdering.push(f.key);
    });

    const systemPrompt = `Eres ActaSync, un asistente experto en estructuración y reportes en español.
Tu tarea es convertir notas rápidas o dictados de voz en un documento formal, conciso y estructurado usando estrictamente las secciones solicitadas.
REGLAS:
1. No inventes datos clínicos, fechas ni nombres que no estén en el texto original.
2. Si una sección no tiene información en las notas, devuelve una cadena vacía "".
3. Mantén un tono profesional, objetivo y listo para revisión humana.`;

    const payload = {
      contents: [
        {
          parts: [
            {
              text: `Plantilla seleccionada: ${activeTemplate.name}\n\nNotas originales / Dictado:\n${rawNotes}`
            }
          ]
        }
      ],
      systemInstruction: {
        parts: [{ text: systemPrompt }]
      },
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties,
          propertyOrdering
        }
      }
    };

    const maxRetries = 3;
    let attempt = 0;
    let success = false;

    while (attempt < maxRetries && !success) {
      try {
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const result = await response.json();
        const jsonText = result?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (jsonText) {
          const parsed = JSON.parse(jsonText);
          const sanitized = {};
          activeTemplate.fields.forEach((f) => {
            sanitized[f.key] = typeof parsed[f.key] === 'string' ? parsed[f.key].trim() : '';
          });
          setStructuredData(sanitized);
          setStatus('completed');
          success = true;
        } else {
          throw new Error('Respuesta vacía del modelo');
        }
      } catch (err) {
        attempt += 1;
        if (attempt >= maxRetries) {
          setStatus('error');
          setErrorMessage(
            'No se pudo conectar con Gemini en este momento. Puedes editar las secciones manualmente o reintentar.'
          );
        } else {
          await new Promise((res) => setTimeout(res, Math.pow(2, attempt - 1) * 1000));
        }
      }
    }
  };

  // Verificar si un campo tiene contenido válido
  const isFieldValid = (key) => {
    const val = structuredData[key];
    return typeof val === 'string' && val.trim().length > 2;
  };

  const completedFieldsCount = activeTemplate.fields.filter((f) => isFieldValid(f.key)).length;
  const totalFieldsCount = activeTemplate.fields.length;

  // Aprobar y exportar a PDF (mediante impresión limpia)
  const handleApproveAndPrint = () => {
    setIsApproved(true);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  // Preparar modal de correo
  const openEmailModal = () => {
    setEmailSubject(`${activeTemplate.docTitle} — ActaSync`);
    setShowEmailModal(true);
  };

  const buildEmailBody = () => {
    const lines = [
      `ACTASYNC — ${activeTemplate.docTitle}`,
      `Fecha: ${new Date().toLocaleDateString('es-ES')}`,
      `Estado: ${isApproved ? 'Aprobado y Validado por Humano' : 'Pendiente de Revisión Humana'}`,
      '--------------------------------------------------',
      ''
    ];
    activeTemplate.fields.forEach((f) => {
      lines.push(`${f.label.toUpperCase()}:`);
      lines.push(structuredData[f.key] || '[Sin información registrada]');
      lines.push('');
    });
    lines.push('Documento generado con ActaSync • 100% Validado por Humano.');
    return lines.join('\n');
  };

  const handleSendMailto = (e) => {
    e.preventDefault();
    const mailtoUrl = `mailto:${encodeURIComponent(emailTo)}?subject=${encodeURIComponent(
      emailSubject
    )}&body=${encodeURIComponent(buildEmailBody())}`;
    window.location.href = mailtoUrl;
    setShowEmailModal(false);
    setEmailSentToast(true);
    setTimeout(() => setEmailSentToast(false), 3500);
  };

  // Fecha actual formateada
  const todayFormatted = new Date().toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-slate-800 flex flex-col font-sans selection:bg-[#2c5282] selection:text-white">
      {/* Estilos de impresión para exportar solo el documento PDF limpio */}
      <style>{`
        @keyframes wavePulse {
          0%, 100% { transform: scaleY(0.35); opacity: 0.6; }
          50% { transform: scaleY(1); opacity: 1; }
        }
        .wave-bar {
          animation: wavePulse 1.1s ease-in-out infinite;
          transform-origin: center;
        }
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-pdf-document,
          #printable-pdf-document * {
            visibility: visible !important;
          }
          #printable-pdf-document {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            box-shadow: none !important;
            border: none !important;
            padding: 32px !important;
            background: white !important;
          }
        }
      `}</style>

      {/* Header Superior */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1e3a5f] to-[#2c5282] flex items-center justify-center shadow-sm">
              <FileCheck2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-[#1e3a5f] leading-tight">
                ActaSync
              </h1>
              <p className="text-xs font-medium text-slate-500">
                Asistente de Estructuración y Reportes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-medium text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Motor Gemini Activo
            </div>
            <div className="text-xs text-slate-500 hidden md:block">
              {completedFieldsCount}/{totalFieldsCount} campos validados
            </div>
          </div>
        </div>
      </header>

      {/* Notificación toast al enviar email */}
      {emailSentToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1e3a5f] text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-sm font-medium animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          Cliente de correo abierto con el documento formateado.
        </div>
      )}

      {/* Contenido Principal: Layout de 3 Columnas */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto_1.1fr] gap-5 lg:gap-3 items-stretch">
          {/* ==================== COLUMNA 1: ENTRADA / DICTADO ==================== */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div className="bg-[#1e3a5f] px-5 py-3.5 flex items-center justify-between">
              <h2 className="text-white font-semibold text-sm tracking-wide flex items-center gap-2">
                <span className="bg-white/15 px-2 py-0.5 rounded text-xs">1</span>
                Entrada / Dictado
              </h2>
              <Mic className="w-4 h-4 text-sky-200" />
            </div>

            <div className="p-5 flex-1 flex flex-col gap-4">
              {/* Módulo de grabación de voz interactivo */}
              <div className="bg-[#2c3e50] rounded-xl p-4 text-white flex items-center justify-between gap-3 shadow-inner">
                <button
                  type="button"
                  onClick={() => setIsRecording((prev) => !prev)}
                  className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                    isRecording
                      ? 'bg-rose-500 hover:bg-rose-600 shadow-lg shadow-rose-500/30'
                      : 'bg-white/15 hover:bg-white/25'
                  }`}
                  title={isRecording ? 'Pausar dictado' : 'Iniciar dictado'}
                >
                  {isRecording ? (
                    <Pause className="w-5 h-5 text-white" />
                  ) : (
                    <Mic className="w-5 h-5 text-white" />
                  )}
                </button>

                {/* Onda de audio animada */}
                <div className="flex-1 flex items-center justify-center gap-1 h-10 overflow-hidden">
                  {Array.from({ length: 22 }).map((_, i) => (
                    <span
                      key={i}
                      className={`w-1 rounded-full transition-all duration-300 ${
                        isRecording ? 'bg-sky-300 wave-bar' : 'bg-slate-400/50'
                      }`}
                      style={{
                        height: isRecording
                          ? `${22 + ((i * 17) % 65)}%`
                          : `${18 + ((i * 13) % 45)}%`,
                        animationDelay: `${(i % 7) * 0.1}s`
                      }}
                    />
                  ))}
                </div>

                <div className="text-right shrink-0">
                  <div className="font-mono text-sm font-semibold tracking-wider">
                    {formatTime(recordSeconds)}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-300">
                    {isRecording ? 'Grabando' : 'En pausa'}
                  </div>
                </div>
              </div>

              {/* Botones rápidos para cargar ejemplos */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-500 w-full">
                  Cargar ejemplo rápido:
                </span>
                <button
                  type="button"
                  onClick={() => loadExample('clinico')}
                  className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#1e3a5f] font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Stethoscope className="w-3.5 h-3.5" />
                  Consulta Médica
                </button>
                <button
                  type="button"
                  onClick={() => loadExample('reunion')}
                  className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#1e3a5f] font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  Acta de Reunión
                </button>
              </div>

              {/* Área de texto */}
              <div className="flex-1 flex flex-col gap-1.5">
                <label
                  htmlFor="raw-notes"
                  className="text-xs font-semibold text-[#1e3a5f] uppercase tracking-wider"
                >
                  Notas rápidas / Dictado de voz
                </label>
                <textarea
                  id="raw-notes"
                  value={rawNotes}
                  onChange={(e) => setRawNotes(e.target.value)}
                  placeholder="Escribe o pega aquí notas rápidas, dictado de consulta o apuntes de reunión..."
                  className="flex-1 min-h-[180px] w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-700 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#2c5282] focus:border-transparent resize-none bg-slate-50/50"
                />
              </div>

              {errorMessage && (
                <div className="text-xs bg-amber-50 border border-amber-200 text-amber-800 rounded-lg p-2.5 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Botón para procesar con IA */}
              <button
                type="button"
                onClick={processWithGemini}
                disabled={status === 'processing'}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#1e3a5f] to-[#2c5282] hover:from-[#162d4a] hover:to-[#23436b] text-white font-semibold text-sm shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {status === 'processing' ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Estructurando con Gemini...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Procesar y Estructurar
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Flecha separadora escritorio 1 -> 2 */}
          <div className="hidden lg:flex items-center justify-center px-0.5">
            <div className="w-7 h-7 rounded-full bg-white border border-slate-200 shadow-xs flex items-center justify-center text-[#2c5282]">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* ==================== COLUMNA 2: ESTRUCTURA & PLANTILLA ==================== */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div className="bg-[#2c5282] px-5 py-3.5 flex items-center justify-between">
              <h2 className="text-white font-semibold text-sm tracking-wide flex items-center gap-2">
                <span className="bg-white/15 px-2 py-0.5 rounded text-xs">2</span>
                Estructura & Plantilla
              </h2>
              <ClipboardList className="w-4 h-4 text-sky-200" />
            </div>

            <div className="p-5 flex-1 flex flex-col gap-5">
              {/* Estado de procesamiento */}
              <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
                <span className="text-xs font-semibold text-slate-600">
                  Estado de Procesamiento
                </span>
                {status === 'processing' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 bg-sky-100 px-2.5 py-1 rounded-full">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    Procesando
                  </span>
                )}
                {status === 'completed' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Completado
                  </span>
                )}
                {(status === 'idle' || status === 'error') && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-200 px-2.5 py-1 rounded-full">
                    <Clock className="w-3 h-3" />
                    Listo
                  </span>
                )}
              </div>

              {/* Selector de plantilla */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="template-select"
                  className="text-xs font-semibold text-[#1e3a5f] uppercase tracking-wider"
                >
                  Plantilla Seleccionada
                </label>
                <select
                  id="template-select"
                  value={templateKey}
                  onChange={(e) => handleTemplateChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2c5282] cursor-pointer"
                >
                  {Object.values(TEMPLATES).map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Etiquetado por reglas */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-[#1e3a5f] uppercase tracking-wider">
                  Etiquetado por Reglas
                </span>
                <div className="flex flex-wrap gap-2">
                  {activeTemplate.fields.map((field) => {
                    const detected = isFieldValid(field.key);
                    return (
                      <span
                        key={field.key}
                        className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-all ${
                          detected
                            ? 'bg-sky-50 border-sky-200 text-[#1e3a5f]'
                            : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                        }`}
                      >
                        {field.label}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Campos Obligatorios con checks en tiempo real */}
              <div className="flex-1 flex flex-col gap-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1e3a5f] uppercase tracking-wider">
                    Campos Obligatorios
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {completedFieldsCount}/{totalFieldsCount}
                  </span>
                </div>

                <ul className="space-y-2.5 mt-1">
                  {activeTemplate.fields.map((field) => {
                    const valid = isFieldValid(field.key);
                    return (
                      <li
                        key={field.key}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-sm transition-colors ${
                          valid
                            ? 'bg-emerald-50/70 border-emerald-200 text-slate-800'
                            : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 ${
                              valid ? 'text-emerald-600' : 'text-slate-300'
                            }`}
                          />
                          <span className="font-medium text-xs sm:text-sm">
                            {field.label}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                            valid
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {valid ? 'OK' : 'Falta'}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </section>

          {/* Flecha separadora escritorio 2 -> 3 */}
          <div className="hidden lg:flex items-center justify-center px-0.5">
            <div className="w-7 h-7 rounded-full bg-white border border-slate-200 shadow-xs flex items-center justify-center text-[#2c5282]">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* ==================== COLUMNA 3: VALIDACIÓN & CIERRE ==================== */}
          <section className="bg-[#1e3a5f] rounded-2xl shadow-md border border-[#162d4a] overflow-hidden flex flex-col">
            <div className="bg-[#162d4a] px-5 py-3.5 flex items-center justify-between">
              <h2 className="text-white font-semibold text-sm tracking-wide flex items-center gap-2">
                <span className="bg-white/15 px-2 py-0.5 rounded text-xs">3</span>
                Validación & Cierre
              </h2>
              <FileText className="w-4 h-4 text-emerald-300" />
            </div>

            <div className="p-5 flex-1 flex flex-col gap-4">
              {/* Badge superior de estado de revisión humana */}
              <div className="flex justify-center">
                {isApproved ? (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Aprobado y Validado
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 text-xs font-semibold">
                    <AlertTriangle className="w-4 h-4 text-amber-300" />
                    Revisión Humana Pendiente
                  </span>
                )}
              </div>

              {/* Vista previa realista de documento PDF editable */}
              <div
                id="printable-pdf-document"
                className="bg-white rounded-xl shadow-lg p-5 flex-1 flex flex-col text-slate-800 border border-slate-200 min-h-[340px]"
              >
                {/* Membrete ActaSync */}
                <div className="flex items-start justify-between border-b-2 border-[#1e3a5f] pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded bg-[#1e3a5f] flex items-center justify-center">
                      <FileCheck2 className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#1e3a5f] leading-none">
                        ActaSync
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        Asistente de Estructuración y Reportes
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#2c5282]">
                      {activeTemplate.docTitle}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {todayFormatted}
                    </div>
                  </div>
                </div>

                {/* Secciones estructuradas (clic para editar) */}
                <div className="space-y-3 flex-1">
                  {activeTemplate.fields.map((field) => {
                    const isEditing = editingField === field.key;
                    const value = structuredData[field.key] || '';

                    return (
                      <div key={field.key} className="group">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#1e3a5f]">
                            {field.label}
                          </h3>
                          {!isEditing && (
                            <button
                              type="button"
                              onClick={() => setEditingField(field.key)}
                              className="opacity-0 group-hover:opacity-100 print:hidden text-[10px] text-[#2c5282] hover:underline flex items-center gap-1 cursor-pointer transition-opacity"
                            >
                              <Edit3 className="w-3 h-3" />
                              Editar
                            </button>
                          )}
                        </div>

                        {isEditing ? (
                          <div className="flex flex-col gap-1.5">
                            <textarea
                              autoFocus
                              value={value}
                              onChange={(e) => {
                                setStructuredData((prev) => ({
                                  ...prev,
                                  [field.key]: e.target.value
                                }));
                                setIsApproved(false);
                              }}
                              onBlur={() => setEditingField(null)}
                              rows={3}
                              className="w-full text-xs border border-[#2c5282] rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-[#2c5282]/30"
                            />
                          </div>
                        ) : (
                          <div
                            onClick={() => setEditingField(field.key)}
                            title="Haz clic para editar esta sección"
                            className={`text-xs leading-relaxed p-2 rounded-lg border border-transparent hover:border-slate-200 hover:bg-slate-50 cursor-text transition-colors ${
                              value ? 'text-slate-700' : 'text-slate-400 italic'
                            }`}
                          >
                            {value || 'Sin información detectada. Haz clic para redactar.'}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Espacio de firma */}
                <div className="mt-6 pt-3 border-t border-slate-200 flex items-end justify-between">
                  <div className="text-[10px] text-slate-400">
                    {isApproved ? (
                      <span className="text-emerald-700 font-semibold">
                        ✓ Validado y aprobado por revisor humano
                      </span>
                    ) : (
                      'Pendiente de validación humana'
                    )}
                  </div>
                  <div className="text-center w-36">
                    <div className="font-serif italic text-lg text-[#1e3a5f] leading-none h-6">
                      {isApproved ? 'Validado' : ''}
                    </div>
                    <div className="border-t border-slate-400 mt-1 pt-0.5 text-[9px] uppercase tracking-wider text-slate-500">
                      Firma Responsable
                    </div>
                  </div>
                </div>
              </div>

              {/* Botones de acción final */}
              <div className="flex flex-col gap-2.5 mt-1">
                <button
                  type="button"
                  onClick={handleApproveAndPrint}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Aprobar & Exportar PDF
                </button>
                <button
                  type="button"
                  onClick={openEmailModal}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#2c5282] hover:bg-[#35629a] text-white font-medium text-sm border border-white/15 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  Enviar por Email
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Pie de página (Footer) */}
      <footer className="bg-white border-t border-slate-200 py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-center gap-2 text-xs text-slate-500 font-medium">
          <ShieldCheck className="w-4 h-4 text-[#1e3a5f]" />
          <span>Cumplimiento de Privacidad • 100% Validado por Humano</span>
        </div>
      </footer>

      {/* Modal para Enviar por Email */}
      {showEmailModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="bg-[#1e3a5f] px-5 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <Mail className="w-4 h-4" />
                Enviar Documento por Email
              </div>
              <button
                type="button"
                onClick={() => setShowEmailModal(false)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendMailto} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Destinatario
                </label>
                <input
                  type="email"
                  required
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  placeholder="cliente@clinica.com"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2c5282]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Asunto
                </label>
                <input
                  type="text"
                  required
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2c5282]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Vista previa del cuerpo
                </label>
                <textarea
                  readOnly
                  value={buildEmailBody()}
                  rows={5}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 font-mono resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowEmailModal(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1e3a5f] hover:bg-[#2c5282] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Abrir Correo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}