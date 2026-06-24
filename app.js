// SafeSphere AI - Main Coordinator & App Logic
import { querySafetyAdvisor } from './chatbot.js';
import { initMap, drawRoute, findNearbyServices, invalidateMapSize } from './map.js';

// --- State Management ---
let appState = {
  language: 'en',
  currentTab: 'dashboard',
  sosActive: false,
  sosCountdownTimer: null,
  journeyTimer: null,
  journeyTimeRemaining: 0,
  sensorActive: false,
  speechRecognition: null,
  isListening: false,
  alarmAudioContext: null,
  alarmOscillators: []
};

// --- Language Translation Dictionary ---
const TRANSLATIONS = {
  en: {
    nav_dashboard: "Dashboard",
    nav_map: "Safe Routes",
    nav_voice: "Voice Assist",
    nav_advisor: "AI Advisor",
    nav_contacts: "Trusted Circle",
    sys_online: "System Secured",
    title_dashboard: "Dashboard Summary",
    subtitle_dashboard: "AI Safety monitoring is active.",
    title_map: "Safe Routes Planner",
    subtitle_map: "Search secure pathways and nearby support centers.",
    title_voice: "Voice Command Center",
    subtitle_voice: "Configure voice prompts and inspect audio decodes.",
    title_advisor: "AI Advisor Chat",
    subtitle_advisor: "Receive dynamic advice from our Safety Advisor Agent.",
    title_contacts: "Trusted Circle Management",
    subtitle_contacts: "Establish safety networks for automated transmissions.",
    card_sos_title: "Distress Beacon",
    card_sos_desc: "Tap the SOS button to alert contacts or trigger voice cues in emergencies.",
    status_secure: "Status: Secure",
    status_action_idle: "No alerts broadcast.",
    btn_sim_disaster: "Simulate Disaster Alert",
    coordinator_title: "Agent Coordinator Console",
    coordinator_desc: "Monitors routing paths between safety sub-agents in real-time.",
    tracker_title: "Journey Tracker & Check-in",
    tracker_desc: "Set up a countdown reminder. Failing to check-in triggers the SOS Agent.",
    tracker_label: "Target Duration (Minutes)",
    btn_start_journey: "Start Journey Tracker",
    btn_checkin: "Check In (I am Safe)",
    timer_helper: "Safe arrival expected. Check-in needed before countdown ends.",
    fake_call_title: "Fake Emergency Call",
    fake_call_desc: "Schedule a simulated incoming call to quickly exit awkward or dangerous situations.",
    fake_caller_label: "Caller Display Name",
    btn_now: "Instant",
    fall_title: "Fall & Accident Detection",
    fall_desc: "Triggers SOS if a sudden impact or fall is registered via your device's accelerometer.",
    sensor_inactive: "Sensor Inactive",
    btn_toggle_sensor: "Enable Device Sensors",
    btn_sim_fall: "Simulate Sudden Fall Impact",
    routing_title: "Safe Route Planner",
    routing_desc: "Compare paths scored by local infrastructure, illumination, and crime parameters.",
    route_from: "Start Point",
    route_to: "Destination",
    btn_shortest: "Shortest Route",
    btn_safest: "Safest Route",
    metrics_title: "Route Safety Metrics",
    metric_risk: "Risk Index:",
    metric_lighting: "Street Lighting:",
    metric_crowd: "Foot Traffic:",
    metric_crime: "Security Zones:",
    nearby_title: "Find Emergency Services Near Me",
    srv_police: "Police Stations",
    srv_hospital: "Hospitals",
    srv_pharmacy: "Pharmacies",
    srv_fire: "Fire Stations",
    srv_shelters: "Safe Shelters",
    map_calibrating: "Location Agent locating nearest cellular tower coordinates...",
    voice_title: "Voice-Activated Emergency Dispatch",
    voice_desc: "Activate safe phrase monitors. If you speak any of the distress phrases, the Coordinator Agent will immediately instruct the SOS Agent to trigger alerts.",
    voice_monitoring_disabled: "Voice monitoring is currently disabled",
    voice_phrases_title: "Configured SOS Trigger Phrases",
    voice_transcript_title: "Live Audio Transcript Stream",
    voice_transcript_desc: "Translates voice signals in real-time. Emits triggers if triggers match.",
    voice_placeholder: "Start voice monitoring and talk to see live text logs...",
    chat_title: "Safety Advisor Agent Chat",
    badge_advisor_active: "Advisor Agent Online",
    chat_welcome: "Hello! I am your SafeSphere Safety Advisor Agent. Ask me questions about crisis procedures, self-defense strategies, home intrusion protocols, fire alerts, or medical actions.",
    contacts_add_title: "Add New Contact",
    contacts_add_desc: "Register coordinates, cell numbers, and email lines for SOS transmissions.",
    lbl_contact_name: "Full Name",
    lbl_contact_relation: "Relationship",
    lbl_contact_phone: "Phone Number",
    lbl_contact_email: "Email Address",
    btn_save_contact: "Add to Trusted Circle",
    contacts_list_title: "Trusted Circle Members",
    contacts_list_desc: "These contacts are instantly notified upon distress triggers.",
    opt_family: "Family",
    opt_friend: "Friend",
    opt_guardian: "Guardian / Caregiver",
    opt_other: "Other",
    sos_active: "SOS ACTIVE",
    fake_call_helper_prompt: "Suggested conversational de-escalation scripts:",
    fake_call_s1: "\"Yes, I'm just about five minutes away from your location.\"",
    fake_call_s2: "\"Sure, let me share my screen. I see you standing near the market.\"",
    fake_call_s3: "\"No problem, I have the police contact right on my line, let me conference them.\""
  },
  hi: {
    nav_dashboard: "डैशबोर्ड",
    nav_map: "सुरक्षित मार्ग",
    nav_voice: "आवाज सहायक",
    nav_advisor: "एआई सलाहकार",
    nav_contacts: "विश्वस्त चक्र",
    sys_online: "प्रणाली सुरक्षित है",
    title_dashboard: "डैशबोर्ड सारांश",
    subtitle_dashboard: "एआई सुरक्षा निगरानी सक्रिय है।",
    title_map: "सुरक्षित मार्ग योजना",
    subtitle_map: "सुरक्षित मार्गों और नजदीकी सहायता केंद्रों की खोज करें।",
    title_voice: "आवाज कमान केंद्र",
    subtitle_voice: "आवाज संकेतों को कॉन्फ़िगर करें और ऑडियो डिकोड का निरीक्षण करें।",
    title_advisor: "एआई सलाहकार चैट",
    subtitle_advisor: "हमारे सुरक्षा सलाहकार एजेंट से तुरंत सलाह प्राप्त करें।",
    title_contacts: "विश्वस्त चक्र प्रबंधन",
    subtitle_contacts: "स्वचालित प्रसारण के लिए सुरक्षा नेटवर्क स्थापित करें।",
    card_sos_title: "आपातकालीन बीकन",
    card_sos_desc: "आपातकालीन स्थिति में संपर्कों को सचेत करने या आवाज संकेत देने के लिए एसओएस बटन दबाएं।",
    status_secure: "स्थिति: सुरक्षित",
    status_action_idle: "कोई अलर्ट प्रसारित नहीं हुआ।",
    btn_sim_disaster: "आपदा चेतावनी का अनुकरण करें",
    coordinator_title: "एजेंट समन्वयक कंसोल",
    coordinator_desc: "वास्तविक समय में सुरक्षा उप-एजेंटों के बीच मार्ग की निगरानी करता है।",
    tracker_title: "यात्रा ट्रैकर और चेक-इन",
    tracker_desc: "एक उलटी गिनती अनुस्मारक सेट करें। चेक-इन न करने पर एसओएस एजेंट सक्रिय हो जाता है।",
    tracker_label: "लक्षित अवधि (मिनट)",
    btn_start_journey: "यात्रा ट्रैकर शुरू करें",
    btn_checkin: "चेक इन करें (मैं सुरक्षित हूँ)",
    timer_helper: "सुरक्षित आगमन की उम्मीद है। उलटी गिनती समाप्त होने से पहले चेक-इन की आवश्यकता है।",
    fake_call_title: "फर्जी आपातकालीन कॉल",
    fake_call_desc: "असहज या खतरनाक स्थितियों से तुरंत बाहर निकलने के लिए एक नकली आने वाली कॉल का समय निर्धारित करें।",
    fake_caller_label: "कॉल करने वाले का नाम",
    btn_now: "तत्काल",
    fall_title: "गिरावट और दुर्घटना का पता लगाना",
    fall_desc: "यदि आपके डिवाइस के एक्सेलेरोमीटर के माध्यम से अचानक प्रभाव या गिरावट दर्ज की जाती है तो एसओएस सक्रिय हो जाता है।",
    sensor_inactive: "सेंसर निष्क्रिय",
    btn_toggle_sensor: "डिवाइस सेंसर सक्षम करें",
    btn_sim_fall: "अचानक गिरावट के प्रभाव का अनुकरण करें",
    routing_title: "सुरक्षित मार्ग योजनाकार",
    routing_desc: "स्थानीय बुनियादी ढांचे, रोशनी और अपराध मापदंडों द्वारा बनाए गए मार्गों की तुलना करें।",
    route_from: "प्रारंभिक बिंदु",
    route_to: "गंतव्य",
    btn_shortest: "सबसे छोटा रास्ता",
    btn_safest: "सबसे सुरक्षित रास्ता",
    metrics_title: "मार्ग सुरक्षा मेट्रिक्स",
    metric_risk: "जोखिम सूचकांक:",
    metric_lighting: "सड़क की रोशनी:",
    metric_crowd: "पैदल चलने वाले लोग:",
    metric_crime: "सुरक्षा क्षेत्र:",
    nearby_title: "मेरे पास आपातकालीन सेवाएं खोजें",
    srv_police: "पुलिस स्टेशन",
    srv_hospital: "अस्पताल",
    srv_pharmacy: "दवा की दुकानें",
    srv_fire: "दमकल केंद्र",
    srv_shelters: "सुरक्षित आश्रय स्थल",
    map_calibrating: "लोकेशन एजेंट निकटतम सेलुलर टावर निर्देशांक खोज रहा है...",
    voice_title: "आवाज-सक्रिय आपातकालीन प्रेषण",
    voice_desc: "सुरक्षित वाक्यांश मॉनिटर सक्रिय करें। यदि आप कोई भी संकट वाक्यांश बोलते हैं, तो समन्वयक एजेंट तुरंत एसओएस एजेंट को अलर्ट ट्रिगर करने का निर्देश देगा।",
    voice_monitoring_disabled: "आवाज निगरानी वर्तमान में अक्षम है",
    voice_phrases_title: "कॉन्फ़िगर किए गए SOS ट्रिगर वाक्यांश",
    voice_transcript_title: "लाइव ऑडियो ट्रांसक्रिप्ट स्ट्रीम",
    voice_transcript_desc: "वास्तविक समय में आवाज संकेतों का अनुवाद करता है। यदि संकेत मेल खाते हैं तो अलर्ट जारी करता है।",
    voice_placeholder: "लाइव टेक्स्ट लॉग देखने के लिए आवाज निगरानी शुरू करें और बात करें...",
    chat_title: "सुरक्षा सलाहकार एजेंट चैट",
    badge_advisor_active: "सलाहकार एजेंट ऑनलाइन",
    chat_welcome: "नमस्ते! मैं आपका सेफस्फीयर सुरक्षा सलाहकार एजेंट हूं। मुझसे संकट प्रक्रियाओं, आत्मरक्षा रणनीतियों, गृह घुसपैठ प्रोटोकॉल, आग की चेतावनी, या चिकित्सा कार्यों के बारे में प्रश्न पूछें।",
    contacts_add_title: "नया संपर्क जोड़ें",
    contacts_add_desc: "एसओएस प्रसारण के लिए निर्देशांक, सेल नंबर और ईमेल लाइनें पंजीकृत करें।",
    lbl_contact_name: "पूरा नाम",
    lbl_contact_relation: "संबंध",
    lbl_contact_phone: "फ़ोन नंबर",
    lbl_contact_email: "ईमेल पता",
    btn_save_contact: "विश्वस्त चक्र में जोड़ें",
    contacts_list_title: "विश्वस्त चक्र के सदस्य",
    contacts_list_desc: "संकट के समय इन संपर्कों को तुरंत सूचित किया जाता है।",
    opt_family: "परिवार",
    opt_friend: "दोस्त",
    opt_guardian: "अभिभावक / देखभालकर्ता",
    opt_other: "अन्य",
    sos_active: "एसओएस सक्रिय",
    fake_call_helper_prompt: "सुझाए गए वार्तालाप डी-एस्केलेशन स्क्रिप्ट:",
    fake_call_s1: "\"हाँ, मैं आपके स्थान से लगभग पाँच मिनट की दूरी पर हूँ।\"",
    fake_call_s2: "\"ज़रूर, मुझे अपनी स्क्रीन साझा करने दें। मैं आपको बाज़ार के पास खड़ा देख रहा हूँ।\"",
    fake_call_s3: "\"कोई बात नहीं, मेरे पास पुलिस का संपर्क है, मुझे उन्हें कॉन्फ्रेंस करने दें।\""
  },
  es: {
    nav_dashboard: "Panel",
    nav_map: "Rutas Seguras",
    nav_voice: "Asistente de Voz",
    nav_advisor: "Asesor IA",
    nav_contacts: "Círculo de Confianza",
    sys_online: "Sistema Protegido",
    title_dashboard: "Resumen de Panel",
    subtitle_dashboard: "El monitoreo de seguridad IA está activo.",
    title_map: "Planificador de Rutas",
    subtitle_map: "Busque caminos seguros y centros de soporte cercanos.",
    title_voice: "Centro de Comando de Voz",
    subtitle_voice: "Configure las frases y supervise la decodificación de audio.",
    title_advisor: "Chat de Asesor IA",
    subtitle_advisor: "Reciba consejos dinámicos de nuestro Agente Asesor.",
    title_contacts: "Gestión de Círculo de Confianza",
    subtitle_contacts: "Establezca redes de seguridad para transmisiones automáticas.",
    card_sos_title: "Faro de Emergencia",
    card_sos_desc: "Toque el botón SOS para alertar a sus contactos o activar señales de voz en caso de emergencia.",
    status_secure: "Estado: Seguro",
    status_action_idle: "No hay alertas emitidas.",
    btn_sim_disaster: "Simular Alerta de Desastre",
    coordinator_title: "Consola del Coordinador de Agentes",
    coordinator_desc: "Monitorea la comunicación entre los subagentes en tiempo real.",
    tracker_title: "Seguimiento de Viaje",
    tracker_desc: "Configure un recordatorio. Si no confirma su llegada, se activará el agente SOS.",
    tracker_label: "Duración de Viaje (Minutos)",
    btn_start_journey: "Comenzar Viaje",
    btn_checkin: "Confirmar Seguridad (Estoy Bien)",
    timer_helper: "Llegada segura estimada. Se requiere confirmación antes de que finalice el contador.",
    fake_call_title: "Llamada Simulada",
    fake_call_desc: "Programe una llamada falsa para salir rápidamente de situaciones incómodas o de riesgo.",
    fake_caller_label: "Nombre de Remitente",
    btn_now: "Instantánea",
    fall_title: "Detección de Caídas",
    fall_desc: "Activa el SOS si se registra un impacto o caída a través del acelerómetro del dispositivo.",
    sensor_inactive: "Sensor Inactivo",
    btn_toggle_sensor: "Activar Sensores del Dispositivo",
    btn_sim_fall: "Simular Impacto de Caída",
    routing_title: "Planificador de Caminos Seguros",
    routing_desc: "Compare caminos calificados por iluminación, flujo de personas y criminalidad.",
    route_from: "Punto de Origen",
    route_to: "Destino",
    btn_shortest: "Ruta Corta",
    btn_safest: "Ruta Segura",
    metrics_title: "Métricas de Seguridad",
    metric_risk: "Índice de Riesgo:",
    metric_lighting: "Iluminación de Calles:",
    metric_crowd: "Tráfico de Peatones:",
    metric_crime: "Zonas de Seguridad:",
    nearby_title: "Servicios de Emergencia Cercanos",
    srv_police: "Estaciones de Policía",
    srv_hospital: "Hospitales",
    srv_pharmacy: "Farmacias",
    srv_fire: "Estaciones de Bomberos",
    srv_shelters: "Refugios Seguros",
    map_calibrating: "El Agente de Ubicación está localizando coordenadas de red celular...",
    voice_title: "Despacho por Voz",
    voice_desc: "Active el monitoreo de voz. Si pronuncia alguna frase de auxilio, el Coordinador ordenará al SOS emitir las alarmas.",
    voice_monitoring_disabled: "El monitoreo de voz está inactivo",
    voice_phrases_title: "Frases de Activación de SOS",
    voice_transcript_title: "Flujo de Transcripción de Audio",
    voice_transcript_desc: "Traduce señales de voz en tiempo real e inicia el SOS en caso de coincidencia.",
    voice_placeholder: "Inicie el monitoreo de voz y hable para registrar registros...",
    chat_title: "Chat con el Asesor de Seguridad",
    badge_advisor_active: "Asesor en Línea",
    chat_welcome: "¡Hola! Soy su Asesor de Seguridad. Pregúnteme sobre procedimientos en crisis, defensa personal, intrusión de hogar, incendios o primeros auxilios.",
    contacts_add_title: "Agregar Nuevo Contacto",
    contacts_add_desc: "Registre coordenadas y números para transmisiones de SOS.",
    lbl_contact_name: "Nombre Completo",
    lbl_contact_relation: "Relación",
    lbl_contact_phone: "Número de Teléfono",
    lbl_contact_email: "Correo Electrónico",
    btn_save_contact: "Guardar Contacto",
    contacts_list_title: "Miembros del Círculo",
    contacts_list_desc: "Estos contactos serán notificados inmediatamente ante emergencias.",
    opt_family: "Familia",
    opt_friend: "Amigo",
    opt_guardian: "Tutor / Cuidador",
    opt_other: "Otro",
    sos_active: "SOS ACTIVO",
    fake_call_helper_prompt: "Guiones sugeridos de desescalada:",
    fake_call_s1: "\"Sí, estoy a unos cinco minutos de tu ubicación.\"",
    fake_call_s2: "\"Claro, déjame compartir mi pantalla. Te veo cerca del mercado.\"",
    fake_call_s3: "\"No hay problema, tengo el número de la policía, déjame llamarlos.\""
  },
  fr: {
    nav_dashboard: "Tableau de Bord",
    nav_map: "Itinéraires Sûrs",
    nav_voice: "Assistance Vocale",
    nav_advisor: "Conseiller IA",
    nav_contacts: "Cercle de Confiance",
    sys_online: "Système Sécurisé",
    title_dashboard: "Résumé",
    subtitle_dashboard: "La surveillance de sécurité IA est active.",
    title_map: "Planificateur de Trajets",
    subtitle_map: "Recherchez des voies sécurisées et des centres de secours proches.",
    title_voice: "Commandes Vocales",
    subtitle_voice: "Configurez les alertes et visualisez le décodage audio.",
    title_advisor: "Conseiller Sécurité",
    subtitle_advisor: "Recevez des conseils de crise de notre Agent Conseiller.",
    title_contacts: "Gestion du Cercle",
    subtitle_contacts: "Établissez des réseaux de contact pour transmissions automatiques.",
    card_sos_title: "Balise de Détresse",
    card_sos_desc: "Appuyez sur SOS pour alerter vos proches ou utilisez les commandes vocales.",
    status_secure: "Statut: Sécurisé",
    status_action_idle: "Aucune alerte émise.",
    btn_sim_disaster: "Simuler Alerte Catastrophe",
    coordinator_title: "Console du Coordinateur",
    coordinator_desc: "Supervise la communication entre les sous-agents en temps réel.",
    tracker_title: "Suivi de Trajet",
    tracker_desc: "Planifiez un rappel. Une absence de pointage déclenche la balise SOS.",
    tracker_label: "Durée estimée (Minutes)",
    btn_start_journey: "Démarrer le Trajet",
    btn_checkin: "Signaler Sécurité (Tout Va Bien)",
    timer_helper: "Arrivée attendue. Pointage requis avant la fin du décompte.",
    fake_call_title: "Faux Appel d'Urgence",
    fake_call_desc: "Planifiez un appel entrant pour vous extirper de situations inconfortables.",
    fake_caller_label: "Nom de l'Appelant",
    btn_now: "Immédiat",
    fall_title: "Détection de Chute",
    fall_desc: "Déclenche le SOS en cas de choc brutal mesuré par l'accéléromètre.",
    sensor_inactive: "Capteur Inactif",
    btn_toggle_sensor: "Activer les Capteurs",
    btn_sim_fall: "Simuler Choc de Chute",
    routing_title: "Recherche de Voies Sûres",
    routing_desc: "Comparez les parcours selon l'éclairage, l'affluence et la sécurité.",
    route_from: "Départ",
    route_to: "Arrivée",
    btn_shortest: "Itinéraire Court",
    btn_safest: "Itinéraire Sûr",
    metrics_title: "Indicateurs de Sécurité",
    metric_risk: "Indice de Risque:",
    metric_lighting: "Éclairage Public:",
    metric_crowd: "Affluence:",
    metric_crime: "Surveillance:",
    nearby_title: "Trouver les Secours Proches",
    srv_police: "Postes de Police",
    srv_hospital: "Hôpitaux",
    srv_pharmacy: "Pharmacies",
    srv_fire: "Casernes de Pompiers",
    srv_shelters: "Abris de Secours",
    map_calibrating: "L'Agent de Localisation recherche les signaux réseaux...",
    voice_title: "Assistance Vocale Active",
    voice_desc: "Activez l'écoute. En cas de détection d'une phrase d'alerte, le Coordinateur déclenche le SOS.",
    voice_monitoring_disabled: "Surveillance vocale désactivée",
    voice_phrases_title: "Phrases d'Urgence Configurer",
    voice_transcript_title: "Flux de Transcription Audio",
    voice_transcript_desc: "Traduit la voix en texte et déclenche le SOS si nécessaire.",
    voice_placeholder: "Activez l'écoute et parlez pour afficher la transcription...",
    chat_title: "Chat Conseiller Sécurité",
    badge_advisor_active: "Conseiller En Ligne",
    chat_welcome: "Bonjour! Je suis votre Conseiller Sécurité SafeSphere. Posez vos questions sur la self-défense, les premiers secours, ou les sinistres.",
    contacts_add_title: "Ajouter un Contact",
    contacts_add_desc: "Enregistrez les numéros et adresses email de détresse.",
    lbl_contact_name: "Nom Complet",
    lbl_contact_relation: "Relation",
    lbl_contact_phone: "Téléphone",
    lbl_contact_email: "Adresse Email",
    btn_save_contact: "Ajouter au Cercle",
    contacts_list_title: "Membres du Cercle",
    contacts_list_desc: "Ces personnes seront immédiatement averties en cas d'alerte.",
    opt_family: "Famille",
    opt_friend: "Ami(e)",
    opt_guardian: "Tuteur / Soignant",
    opt_other: "Autre",
    sos_active: "SOS ACTIVÉ",
    fake_call_helper_prompt: "Phrases de conversation suggérées :",
    fake_call_s1: "\"Oui, j'arrive dans environ cinq minutes à ton emplacement.\"",
    fake_call_s2: "\"Bien sûr, je te partage mon écran. Je te vois près du marché.\"",
    fake_call_s3: "\"Pas de souci, j'ai le numéro de la police sous la main, je les appelle.\""
  }
};

// --- Seed Default Contacts ---
const DEFAULT_CONTACTS = [
  { id: 1, name: "Sarah Miller (Guardian)", relation: "Guardian", phone: "+91 98765 11022", email: "sarah.safety@safesphere.org" },
  { id: 2, name: "Emergency Family Net", relation: "Family", phone: "+91 99887 22334", email: "family.alerts@safesphere.org" }
];

// --- Agent Coordinator Event Logger ---
function logAgentEvent(agent, message) {
  const consoleEl = document.getElementById("agent-console");
  if (!consoleEl) return;

  const now = new Date();
  const timeStr = now.toTimeString().split(' ')[0];
  
  const line = document.createElement("div");
  line.className = "console-line";
  
  const timeSpan = document.createElement("span");
  timeSpan.className = "console-time";
  timeSpan.textContent = `[${timeStr}]`;
  
  const agentSpan = document.createElement("span");
  agentSpan.className = `console-agent ${agent.toLowerCase()}`;
  agentSpan.textContent = `[${agent}] `;
  
  const textSpan = document.createElement("span");
  textSpan.className = "console-text";
  textSpan.innerHTML = message;
  
  line.appendChild(timeSpan);
  line.appendChild(agentSpan);
  line.appendChild(textSpan);
  
  consoleEl.appendChild(line);
  consoleEl.scrollTop = consoleEl.scrollHeight;
}

// --- Multi-lingual Translator System ---
function translateUI(lang) {
  appState.language = lang;
  document.documentElement.lang = lang;
  
  const dictionary = TRANSLATIONS[lang] || TRANSLATIONS.en;
  
  // Translate nodes with data-i18n
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (dictionary[key]) {
      el.innerHTML = dictionary[key];
    }
  });

  // Update headers according to active view
  updateHeaderTranslations();
}

function updateHeaderTranslations() {
  const dictionary = TRANSLATIONS[appState.language] || TRANSLATIONS.en;
  const titleEl = document.getElementById("page-title");
  const subtitleEl = document.getElementById("page-subtitle");

  if (!titleEl || !subtitleEl) return;

  titleEl.innerHTML = dictionary[`title_${appState.currentTab}`] || dictionary.title_dashboard;
  subtitleEl.innerHTML = dictionary[`subtitle_${appState.currentTab}`] || dictionary.subtitle_dashboard;
}

// --- SOS Alarm Siren Synthesizer (Web Audio API) ---
function startSOSAudio() {
  if (appState.alarmAudioContext) return;

  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    appState.alarmAudioContext = audioCtx;

    // Create 2 Oscillators for alternating dual-tone siren
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'sine';

    osc1.frequency.setValueAtTime(600, audioCtx.currentTime);
    osc2.frequency.setValueAtTime(650, audioCtx.currentTime);

    // LFO to modulate siren frequency (pulsating effect)
    const lfo = audioCtx.createOscillator();
    lfo.frequency.value = 2; // 2Hz frequency oscillation
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 150; // Pitch swing width

    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);
    lfoGain.connect(osc2.frequency);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);

    lfo.start();
    osc1.start();
    osc2.start();

    appState.alarmOscillators = [osc1, osc2, lfo];
  } catch (err) {
    console.error("Web Audio Siren failed to start:", err);
  }
}

function stopSOSAudio() {
  if (appState.alarmOscillators.length > 0) {
    appState.alarmOscillators.forEach(osc => {
      try { osc.stop(); } catch(e) {}
    });
    appState.alarmOscillators = [];
  }
  if (appState.alarmAudioContext) {
    try { appState.alarmAudioContext.close(); } catch(e) {}
    appState.alarmAudioContext = null;
  }
}

// --- Fake Call Ringtone Synthesizer (Web Audio API) ---
let fakeCallAudioContext = null;
let fakeCallRingtoneInterval = null;

function playFakeCallRingtone() {
  stopFakeCallRingtone();
  
  try {
    fakeCallAudioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    // Simulate standard US ringback tone: 440Hz + 480Hz modulated
    const ringSequence = () => {
      if (!fakeCallAudioContext || fakeCallAudioContext.state === 'closed') return;
      
      const time = fakeCallAudioContext.currentTime;
      const osc1 = fakeCallAudioContext.createOscillator();
      const osc2 = fakeCallAudioContext.createOscillator();
      const gainNode = fakeCallAudioContext.createGain();

      osc1.frequency.setValueAtTime(440, time);
      osc2.frequency.setValueAtTime(480, time);
      
      gainNode.gain.setValueAtTime(0.0, time);
      gainNode.gain.linearRampToValueAtTime(0.15, time + 0.1);
      gainNode.gain.setValueAtTime(0.15, time + 1.9);
      gainNode.gain.linearRampToValueAtTime(0.0, time + 2.0);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(fakeCallAudioContext.destination);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + 2.0);
      osc2.stop(time + 2.0);
    };

    ringSequence();
    fakeCallRingtoneInterval = setInterval(ringSequence, 4000);
  } catch (err) {
    console.error("Web Audio Ringtone failed:", err);
  }
}

function stopFakeCallRingtone() {
  if (fakeCallRingtoneInterval) {
    clearInterval(fakeCallRingtoneInterval);
    fakeCallRingtoneInterval = null;
  }
  if (fakeCallAudioContext) {
    try { fakeCallAudioContext.close(); } catch(e) {}
    fakeCallAudioContext = null;
  }
}

// --- SOS Beacon Logic ---
function triggerSOS() {
  if (appState.sosActive) return;
  
  appState.sosActive = true;
  document.getElementById("emergency-badge").classList.remove("hidden");
  
  // Custom styles for active distress state
  const sosBtn = document.getElementById("sos-trigger-btn");
  sosBtn.style.background = "linear-gradient(135deg, #10b981, #059669)";
  sosBtn.querySelector(".sos-text").innerHTML = "CANCEL";
  
  document.getElementById("sos-status-label").innerHTML = "STATUS: EMERGENCIES REPORTED";
  document.getElementById("sos-status-label").style.color = "var(--danger)";
  
  // Retrieve contacts
  const contacts = getContacts();
  const alertSummary = contacts.map(c => c.name).join(", ") || "Emergency Services";
  
  document.getElementById("sos-status-action").innerHTML = `Dispatched alerts containing GPS coordinates to: ${alertSummary}.`;
  document.getElementById("sos-status-action").style.color = "var(--text-main)";

  logAgentEvent("Coordinator", "CRITICAL SIGNAL DETECTED. Directing SOSAgent to notify trusted circle.");
  logAgentEvent("SOSAgent", `Establishing secure links...`);
  logAgentEvent("SOSAgent", `[DISPATCHED] Outbound SMS alert broadcast to: ${alertSummary}.`);
  logAgentEvent("SOSAgent", `[DISPATCHED] Direct Emergency coordinates sent to active responder arrays.`);
  
  // Start siren loop
  startSOSAudio();
  
  // Toast notifications for the user
  showToast("SOS Beacon Broadcasted successfully!", "danger");
}

function cancelSOS() {
  if (!appState.sosActive) return;
  
  appState.sosActive = false;
  document.getElementById("emergency-badge").classList.add("hidden");
  
  const sosBtn = document.getElementById("sos-trigger-btn");
  sosBtn.style.background = "";
  sosBtn.querySelector(".sos-text").innerHTML = "SOS";
  
  document.getElementById("sos-status-label").innerHTML = "Status: Secure";
  document.getElementById("sos-status-label").style.color = "";
  document.getElementById("sos-status-action").innerHTML = "No alerts broadcast.";
  document.getElementById("sos-status-action").style.color = "";

  logAgentEvent("Coordinator", "User revoked emergency state. Reverting systems to passive observation.");
  logAgentEvent("SOSAgent", "SOS canceled. Standby alert lines terminated.");
  
  // Stop siren
  stopSOSAudio();
  showToast("SOS canceled. Status secured.", "success");
}

// Click trigger handles
function handleSOSClick() {
  if (appState.sosActive) {
    cancelSOS();
    return;
  }
  
  const countdownEl = document.getElementById("sos-countdown");
  const triggerBtn = document.getElementById("sos-trigger-btn");
  
  // Immediate SOS countdown start
  countdownEl.classList.remove("hidden");
  triggerBtn.style.opacity = "0.2";
  
  let count = 3;
  countdownEl.innerHTML = count;
  
  logAgentEvent("Coordinator", `SOS button pressed. Starting countdown: ${count}s...`);

  appState.sosCountdownTimer = setInterval(() => {
    count--;
    countdownEl.innerHTML = count;
    logAgentEvent("Coordinator", `Countdown: ${count}s...`);

    if (count <= 0) {
      clearInterval(appState.sosCountdownTimer);
      appState.sosCountdownTimer = null;
      countdownEl.classList.add("hidden");
      triggerBtn.style.opacity = "1";
      triggerSOS();
    }
  }, 1000);
}

// Abort countdown if button clicked again during tick
function checkAbortCountdown() {
  if (appState.sosCountdownTimer) {
    clearInterval(appState.sosCountdownTimer);
    appState.sosCountdownTimer = null;
    document.getElementById("sos-countdown").classList.add("hidden");
    document.getElementById("sos-trigger-btn").style.opacity = "1";
    logAgentEvent("Coordinator", "SOS request aborted before dispatch.");
    showToast("SOS countdown aborted.", "info");
    return true;
  }
  return false;
}

// --- Journey Tracker Timer ---
function startJourneyTracker() {
  const durationInput = document.getElementById("tracker-duration");
  const duration = parseInt(durationInput.value) || 5;
  
  appState.journeyTimeRemaining = duration * 60;
  
  document.getElementById("active-tracker-status").classList.remove("hidden");
  document.querySelector(".tracker-controls").classList.add("hidden");
  
  logAgentEvent("Coordinator", `Journey tracker engaged. Target duration: ${duration} minutes.`);
  logAgentEvent("SOSAgent", `Journey check-in routine established. Monitoring active timeouts.`);
  
  updateJourneyTimerDisplay();
  
  appState.journeyTimer = setInterval(() => {
    appState.journeyTimeRemaining--;
    updateJourneyTimerDisplay();
    
    if (appState.journeyTimeRemaining <= 0) {
      clearInterval(appState.journeyTimer);
      appState.journeyTimer = null;
      logAgentEvent("Coordinator", "CRITICAL WARNING: Journey check-in threshold exceeded.");
      logAgentEvent("SOSAgent", "Check-in missed. Initiating forced SOS trigger.");
      triggerSOS();
    }
  }, 1000);
}

function checkInJourney() {
  if (appState.journeyTimer) {
    clearInterval(appState.journeyTimer);
    appState.journeyTimer = null;
  }
  
  document.getElementById("active-tracker-status").classList.add("hidden");
  document.querySelector(".tracker-controls").classList.remove("hidden");
  
  logAgentEvent("Coordinator", "User submitted safe check-in request.");
  logAgentEvent("SOSAgent", "Check-in validation successful. Journey metrics stored.");
  showToast("Check-in successful. Journey ended safely.", "success");
}

function updateJourneyTimerDisplay() {
  const min = Math.floor(appState.journeyTimeRemaining / 60);
  const sec = appState.journeyTimeRemaining % 60;
  
  const formattedMin = min < 10 ? '0' + min : min;
  const formattedSec = sec < 10 ? '0' + sec : sec;
  
  document.getElementById("timer-display").innerHTML = `${formattedMin}:${formattedSec}`;
}

// --- Fake Call Engine ---
function scheduleFakeCall(delaySeconds) {
  const callerName = document.getElementById("fake-call-caller").value || "Mom (Emergency)";
  
  logAgentEvent("Coordinator", `Fake Call scheduled in ${delaySeconds} seconds. Caller display: "${callerName}"`);
  showToast(`Incoming call in ${delaySeconds} seconds...`, "info");
  
  setTimeout(() => {
    triggerFakeCall(callerName);
  }, delaySeconds * 1000);
}

function triggerFakeCall(callerName) {
  document.getElementById("caller-display-name").innerHTML = callerName;
  document.getElementById("caller-status-text").innerHTML = "Incoming Call...";
  document.getElementById("fake-call-overlay").classList.remove("hidden");
  
  document.getElementById("call-incoming-actions").classList.remove("hidden");
  document.getElementById("call-active-actions").classList.add("hidden");

  // Play synthetic telephone ringback tones
  playFakeCallRingtone();
  
  logAgentEvent("Coordinator", `Incoming Fake Call interface rendered.`);
  
  // Vibration triggers if available
  if (navigator.vibrate) {
    navigator.vibrate([800, 1600, 800, 1600]);
  }
}

let activeCallTimerInterval = null;
function acceptFakeCall() {
  stopFakeCallRingtone();
  document.getElementById("call-incoming-actions").classList.add("hidden");
  document.getElementById("call-active-actions").classList.remove("hidden");
  document.getElementById("caller-status-text").innerHTML = "Connected";

  logAgentEvent("Coordinator", `Fake Call accepted by user.`);
  
  let duration = 0;
  const timerEl = document.getElementById("active-call-timer");
  timerEl.innerHTML = "00:00";
  
  activeCallTimerInterval = setInterval(() => {
    duration++;
    const min = Math.floor(duration / 60);
    const sec = duration % 60;
    const fMin = min < 10 ? '0' + min : min;
    const fSec = sec < 10 ? '0' + sec : sec;
    timerEl.innerHTML = `${fMin}:${fSec}`;
  }, 1000);
}

function terminateFakeCall() {
  stopFakeCallRingtone();
  if (activeCallTimerInterval) {
    clearInterval(activeCallTimerInterval);
    activeCallTimerInterval = null;
  }
  document.getElementById("fake-call-overlay").classList.add("hidden");
  logAgentEvent("Coordinator", "Fake call window closed.");
}

// --- Device Sensor & Fall Detection Simulator ---
function toggleDeviceSensors() {
  if (appState.sensorActive) {
    disableSensors();
  } else {
    enableSensors();
  }
}

function enableSensors() {
  appState.sensorActive = true;
  document.getElementById("toggle-fall-sensor-btn").innerHTML = `<i class="fa-solid fa-power-off"></i> Disable Sensors`;
  document.getElementById("sensor-icon").classList.add("active");
  document.getElementById("sensor-state-text").innerHTML = "Sensor Active & Calibrating";
  document.getElementById("sensor-state-text").style.color = "var(--success)";
  
  logAgentEvent("Coordinator", "Listening for Accelerometer Motion API streams...");
  logAgentEvent("LocationAgent", "Calibrating device tilt orientations.");

  if (window.DeviceMotionEvent) {
    window.addEventListener('devicemotion', handleMotion, true);
  } else {
    document.getElementById("sensor-readings").innerHTML = "API unsupported on this browser (Simulations available)";
    logAgentEvent("Coordinator", "DeviceMotionEvent unsupported. Fallback simulator override operational.");
  }
}

function disableSensors() {
  appState.sensorActive = false;
  document.getElementById("toggle-fall-sensor-btn").innerHTML = `<i class="fa-solid fa-power-off"></i> Enable Device Sensors`;
  document.getElementById("sensor-icon").classList.remove("active");
  document.getElementById("sensor-state-text").innerHTML = "Sensor Inactive";
  document.getElementById("sensor-state-text").style.color = "";
  document.getElementById("sensor-readings").innerHTML = "X: 0.0, Y: 0.0, Z: 0.0";
  
  window.removeEventListener('devicemotion', handleMotion, true);
  logAgentEvent("Coordinator", "Device Motion listeners deactivated.");
}

function handleMotion(event) {
  if (!appState.sensorActive) return;
  
  const acc = event.acceleration || event.accelerationIncludingGravity;
  if (!acc) return;
  
  const x = acc.x || 0;
  const y = acc.y || 0;
  const z = acc.z || 0;
  
  document.getElementById("sensor-readings").innerHTML = `X: ${x.toFixed(2)}, Y: ${y.toFixed(2)}, Z: ${z.toFixed(2)}`;
  
  // Calculate aggregate acceleration magnitude
  const gForce = Math.sqrt(x*x + y*y + z*z);
  if (gForce > 25.0) {
    // Registered extreme movement/shock
    triggerFallImpact();
  }
}

function triggerFallImpact() {
  logAgentEvent("Coordinator", "CRITICAL ACCELEROMETER SPIKE: Registered potential fall or crash impact!");
  logAgentEvent("SOSAgent", "Fall detection warning engaged. Initiating 3-second auto-SOS safety counter.");
  showToast("Sudden impact registered! Auto SOS in 3s.", "danger");
  
  // Dispatch SOS countdown automatically
  handleSOSClick();
}

// --- Voice Recognition Assistant ---
function toggleVoiceMonitoring() {
  if (appState.isListening) {
    stopVoiceListening();
  } else {
    startVoiceListening();
  }
}

function startVoiceListening() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  
  if (!SpeechRecognition) {
    logAgentEvent("Coordinator", "SpeechRecognition API unsupported. Try Chrome or Safari.");
    showToast("Voice Recognition is not supported by your browser.", "warning");
    return;
  }
  
  const recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = appState.language === 'hi' ? 'hi-IN' : 'en-US';
  
  recognition.onstart = () => {
    appState.isListening = true;
    document.getElementById("mic-waves").classList.remove("hidden");
    document.getElementById("mic-toggle-btn").classList.add("listening");
    document.getElementById("mic-status-label").innerHTML = "Listening for safety triggers...";
    document.getElementById("mic-status-label").style.color = "var(--primary)";
    
    // Clear transcript
    document.getElementById("transcript-console").innerHTML = "";
    logAgentEvent("Coordinator", "Voice assistant engine active. Interfacing with Microphone audio streams.");
  };

  recognition.onerror = (e) => {
    console.error("Speech Recognition Error:", e);
    stopVoiceListening();
  };

  recognition.onend = () => {
    stopVoiceListening();
  };

  recognition.onresult = (event) => {
    let interimTranscript = '';
    let finalTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      if (event.results[i].isFinal) {
        finalTranscript += event.results[i][0].transcript;
      } else {
        interimTranscript += event.results[i][0].transcript;
      }
    }

    if (finalTranscript || interimTranscript) {
      const activeText = finalTranscript || interimTranscript;
      renderTranscriptText(activeText);
      checkDistressTrigger(activeText);
    }
  };

  appState.speechRecognition = recognition;
  recognition.start();
}

function stopVoiceListening() {
  appState.isListening = false;
  document.getElementById("mic-waves").classList.add("hidden");
  document.getElementById("mic-toggle-btn").classList.remove("listening");
  document.getElementById("mic-status-label").innerHTML = "Voice monitoring is currently disabled";
  document.getElementById("mic-status-label").style.color = "";
  
  if (appState.speechRecognition) {
    appState.speechRecognition.stop();
    appState.speechRecognition = null;
  }
  logAgentEvent("Coordinator", "Voice assistant engine deactivated.");
}

function renderTranscriptText(text) {
  const consoleEl = document.getElementById("transcript-console");
  if (!consoleEl) return;

  const phraseText = text.toLowerCase();
  consoleEl.innerHTML = `<div class="transcript-bubble">"${phraseText}"</div>`;
  consoleEl.scrollTop = consoleEl.scrollHeight;
}

function checkDistressTrigger(text) {
  const cleanText = text.toLowerCase();
  const triggers = ["help me", "call emergency contacts", "i need assistance", "मदद करो", "सहायता"];
  
  const match = triggers.some(phrase => cleanText.includes(phrase));
  if (match) {
    logAgentEvent("Coordinator", `VOICE DISTRESS MATCH: Detected phrase trigger inside message "${cleanText}"`);
    logAgentEvent("SOSAgent", "Voice trigger matched. Launching immediate Emergency SOS.");
    triggerSOS();
    stopVoiceListening();
  }
}

// --- Safety Advisor Chatbot Connect ---
function handleChatSubmit(e) {
  e.preventDefault();
  
  const inputEl = document.getElementById("chat-input");
  const query = inputEl.value.trim();
  if (!query) return;

  appendChatMessage("user", query);
  inputEl.value = "";

  logAgentEvent("Coordinator", `Routing user query to SafetyAdvisorAgent: "${query}"`);
  logAgentEvent("SafetyAdvisorAgent", "Processing intent against core safety heuristics...");

  setTimeout(() => {
    const answer = querySafetyAdvisor(query);
    appendChatMessage("bot", answer);
    logAgentEvent("SafetyAdvisorAgent", "Response formulated and dispatched to UI thread.");
  }, 600);
}

function appendChatMessage(sender, text) {
  const chatMessages = document.getElementById("chat-messages");
  const time = new Date().toTimeString().split(' ')[0].substring(0, 5);
  
  const msgWrapper = document.createElement("div");
  msgWrapper.className = `chat-message ${sender}`;
  
  const content = document.createElement("div");
  content.className = "message-content";
  
  // Handle markdown-style paragraphs or bullet items
  content.innerHTML = parseMiniMarkdown(text);
  
  const timeSpan = document.createElement("span");
  timeSpan.className = "message-time";
  timeSpan.textContent = time;
  
  msgWrapper.appendChild(content);
  msgWrapper.appendChild(timeSpan);
  chatMessages.appendChild(msgWrapper);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function parseMiniMarkdown(text) {
  // Bold **text**
  let parsed = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  // Lists - bullet
  parsed = parsed.replace(/^- (.*?)$/gm, '• $1<br>');
  // Inline code `code`
  parsed = parsed.replace(/`(.*?)`/g, '<code>$1</code>');
  // Headers ### title
  parsed = parsed.replace(/^### (.*?)$/gm, '<strong style="font-size: 15px; color: var(--primary); display:block; margin: 8px 0 4px 0;">$1</strong>');
  return parsed;
}

// --- Trusted Circle Local Storage Management ---
function getContacts() {
  const store = localStorage.getItem("safeSphereContacts");
  if (!store) {
    localStorage.setItem("safeSphereContacts", JSON.stringify(DEFAULT_CONTACTS));
    return DEFAULT_CONTACTS;
  }
  return JSON.parse(store);
}

function saveContact(name, relation, phone, email) {
  const list = getContacts();
  const newContact = {
    id: Date.now(),
    name,
    relation,
    phone,
    email
  };
  
  list.push(newContact);
  localStorage.setItem("safeSphereContacts", JSON.stringify(list));
  
  logAgentEvent("Coordinator", `New contact added to Trusted Circle: ${name} (${relation})`);
  renderContactsGrid();
  showToast("Contact registered successfully.", "success");
}

function removeContact(id) {
  let list = getContacts();
  const contact = list.find(c => c.id === id);
  const name = contact ? contact.name : "Unknown Member";
  
  list = list.filter(c => c.id !== id);
  localStorage.setItem("safeSphereContacts", JSON.stringify(list));
  
  logAgentEvent("Coordinator", `Contact deleted from Trusted Circle: ${name}`);
  renderContactsGrid();
  showToast("Contact removed from circle.", "info");
}

function renderContactsGrid() {
  const grid = document.getElementById("contacts-grid-list");
  if (!grid) return;

  grid.innerHTML = "";
  const list = getContacts();

  if (list.length === 0) {
    grid.innerHTML = `<div class="card-desc" style="grid-column: span 2; text-align: center; margin-top: 20px;">No trusted circle contacts configured yet. Add members to notify them during emergency alerts.</div>`;
    return;
  }

  list.forEach(c => {
    const card = document.createElement("div");
    card.className = "contact-card";
    
    card.innerHTML = `
      <div class="contact-details">
        <div class="contact-name">${c.name}</div>
        <div class="contact-relation">${c.relation}</div>
        <div class="contact-info-row"><i class="fa-solid fa-phone"></i> ${c.phone}</div>
        <div class="contact-info-row"><i class="fa-solid fa-envelope"></i> ${c.email}</div>
      </div>
      <button class="delete-contact-btn" data-id="${c.id}"><i class="fa-solid fa-trash-can"></i></button>
    `;
    grid.appendChild(card);
  });

  // Attach delete events
  grid.querySelectorAll(".delete-contact-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.getAttribute("data-id"));
      removeContact(id);
    });
  });
}

// --- Toast System ---
function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast-alert ${type}`;
  toast.innerHTML = `
    <i class="fa-solid ${type === 'success' ? 'fa-circle-check' : type === 'danger' ? 'fa-triangle-exclamation' : 'fa-circle-info'}"></i>
    <span>${message}</span>
  `;
  
  const style = document.createElement("style");
  style.innerHTML = `
    .toast-alert {
      position: fixed;
      bottom: 24px;
      right: 24px;
      padding: 12px 20px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 13px;
      font-weight: 600;
      color: white;
      z-index: 1001;
      box-shadow: 0 4px 15px rgba(0,0,0,0.3);
      animation: slideUp 0.3s ease;
    }
    .toast-alert.success { background-color: var(--success); }
    .toast-alert.danger { background-color: var(--danger); }
    .toast-alert.info { background-color: var(--primary); }
    .toast-alert.warning { background-color: var(--warning); }
    
    @keyframes slideUp {
      from { transform: translateY(50px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
  `;
  document.head.appendChild(style);
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = "slideUp 0.3s ease reverse";
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 280);
  }, 3500);
}

// --- Tab Router / Navigation Control ---
function setupTabNavigation() {
  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.addEventListener("click", () => {
      if (checkAbortCountdown()) return;
      
      const targetView = btn.getAttribute("data-tab");
      
      // Update nav items
      document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
      btn.classList.add("active");
      
      // Switch active views
      document.querySelectorAll(".content-view").forEach(view => view.classList.remove("active"));
      document.getElementById(`view-${targetView}`).classList.add("active");
      
      appState.currentTab = targetView;
      updateHeaderTranslations();
      
      logAgentEvent("Coordinator", `Navigated viewport to view: "${targetView.toUpperCase()}". Routing logs updated.`);
      
      if (targetView === 'map') {
        setTimeout(() => {
          invalidateMapSize();
        }, 150);
      }
    });
  });
}

// --- Initialize DOM on Load ---
document.addEventListener("DOMContentLoaded", () => {
  // Initialize multi-agent logger console
  logAgentEvent("Coordinator", "SafeSphere engine online. Initializing Safety Agents...");
  logAgentEvent("Coordinator", "Language configurations calibrated. Mapping sub-agents verified.");
  
  // Set up navigation & translations
  setupTabNavigation();
  translateUI('en');
  
  // Event: Language Switcher
  const langSelect = document.getElementById("lang-selector");
  langSelect.addEventListener("change", (e) => {
    translateUI(e.target.value);
    logAgentEvent("Coordinator", `Language shifted. UI translation successfully mapped to: "${e.target.value.toUpperCase()}".`);
  });

  // Event: SOS Distress hold dispatcher
  const sosTriggerBtn = document.getElementById("sos-trigger-btn");
  sosTriggerBtn.addEventListener("click", () => {
    if (checkAbortCountdown()) return;
    handleSOSClick();
  });

  // Event: Simulate Disaster Banner
  document.getElementById("sim-disaster-btn").addEventListener("click", () => {
    const banner = document.getElementById("disaster-banner");
    const warningText = appState.language === 'hi' ? "चेतावनी: क्षेत्र में चक्रवात की घोषणा, सुरक्षित शरण स्थल खोजें।" : "CRITICAL WARNING: Cyclone Warning in Region. Please secure immediate shelter.";
    
    document.getElementById("disaster-alert-text").innerHTML = warningText;
    banner.classList.remove("hidden");
    
    logAgentEvent("Coordinator", "DISASTER BROADCAST: Received Weather Alert signal.");
    logAgentEvent("SafetyAdvisorAgent", "Formulating crisis shelter recommendations.");
    showToast("Disaster warning incoming!", "warning");
  });

  document.getElementById("close-disaster-btn").addEventListener("click", () => {
    document.getElementById("disaster-banner").classList.add("hidden");
    logAgentEvent("Coordinator", "Disaster Alert banner cleared by user.");
  });

  // Event: Journey Tracker Control
  document.getElementById("start-tracker-btn").addEventListener("click", startJourneyTracker);
  document.getElementById("checkin-btn").addEventListener("click", checkInJourney);

  // Event: Fake Call scheduler triggers
  document.querySelectorAll(".fake-call-timers .btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const delay = parseInt(btn.getAttribute("data-time")) || 0;
      if (delay === 0) {
        const callerName = document.getElementById("fake-call-caller").value || "Mom (Emergency)";
        triggerFakeCall(callerName);
      } else {
        scheduleFakeCall(delay);
      }
    });
  });

  document.getElementById("decline-call-btn").addEventListener("click", terminateFakeCall);
  document.getElementById("end-call-btn").addEventListener("click", terminateFakeCall);
  document.getElementById("accept-call-btn").addEventListener("click", acceptFakeCall);

  // Event: Fall Detection Accelerometer Simulator
  document.getElementById("toggle-fall-sensor-btn").addEventListener("click", toggleDeviceSensors);
  document.getElementById("simulate-fall-btn").addEventListener("click", triggerFallImpact);

  // Event: Voice Listener Toggle
  document.getElementById("mic-toggle-btn").addEventListener("click", toggleVoiceMonitoring);

  // Event: Chatbot Form Submit
  document.getElementById("chat-input-form").addEventListener("submit", handleChatSubmit);
  
  // Handle Chat Chip suggestions
  document.querySelectorAll(".chip-btn").forEach(chip => {
    chip.addEventListener("click", () => {
      const text = chip.getAttribute("data-query");
      document.getElementById("chat-input").value = text;
      document.getElementById("chat-input-form").requestSubmit();
    });
  });

  // Event: Add Contact Submit
  const contactForm = document.getElementById("contact-form");
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("contact-name").value;
    const relation = document.getElementById("contact-relation").value;
    const phone = document.getElementById("contact-phone").value;
    const email = document.getElementById("contact-email").value;

    saveContact(name, relation, phone, email);
    contactForm.reset();
  });

  // Render original contacts database
  renderContactsGrid();

  // Lazy Initialize Leaflet Map
  initMap(logAgentEvent);

  // Route Planning click handlers
  document.getElementById("btn-shortest-route").addEventListener("click", () => {
    drawRoute("shortest", logAgentEvent);
  });
  document.getElementById("btn-safe-route").addEventListener("click", () => {
    drawRoute("safest", logAgentEvent);
  });

  // Nearby service locate click handlers
  document.querySelectorAll(".btn-service").forEach(btn => {
    btn.addEventListener("click", () => {
      const type = btn.getAttribute("data-service");
      findNearbyServices(type, logAgentEvent);
    });
  });
});
