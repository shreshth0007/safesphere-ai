// SafeSphere AI - Safety Advisor Agent Chatbot

const SAFETY_KNOWLEDGE = {
  following: {
    title: "Action Protocol: Being Followed",
    steps: [
      "**Change direction immediately**: Cross the street or walk in a different direction to confirm if they are tracking you.",
      "**Head to public/well-lit spaces**: Target stores, supermarkets, gas stations, or cafes where crowds are present.",
      "**Make noise & draw attention**: Speak loudly on a phone call, shout for help, or blow an emergency whistle.",
      "**Call emergency contacts / police**: Use SafeSphere SOS or call emergency numbers directly.",
      "**Do NOT go home**: Avoid leading the follower to your residence. Navigate to a police station or public area instead."
    ],
    deescalation: "If confronted: Maintain eye contact, stand tall, make noise, and keep your hands visible. Shout 'BACK OFF!' instead of screams, as it asserts control."
  },
  cpr: {
    title: "First Aid Protocol: CPR (Cardiopulmonary Resuscitation)",
    steps: [
      "**Check responsiveness**: Tap shoulders and shout, 'Are you okay?'",
      "**Call for help**: Instruct someone specifically: 'You, call emergency services and find an AED.'",
      "**Check breathing**: Look at the chest for 5-10 seconds to see if it rises and falls.",
      "**Perform chest compressions**: Place hands in center of chest. Push hard and fast (100-120 compressions per minute at 2 inches depth). Use the beat of the song 'Stayin' Alive'.",
      "**Rescue breaths**: If trained, deliver 2 rescue breaths after every 30 compressions. If untrained, perform hands-only CPR until help arrives."
    ]
  },
  intrusion: {
    title: "Action Protocol: Home Intrusion",
    steps: [
      "**Secure your location**: Lock yourself inside a bathroom or bedroom with heavy furniture barricading the door.",
      "**Silence your device**: Keep SafeSphere active, but turn sound/vibrations off immediately so you aren't located by noise.",
      "**Contact police immediately**: Share your location, address, and any sounds you hear.",
      "**Prepare self-defense**: Arm yourself with a heavy household item (flashlight, fire extinguisher) as a last resort.",
      "**Escape if safe**: If there is a clear window or door escape path away from the entry point, flee immediately."
    ]
  },
  earthquake: {
    title: "Disaster Protocol: Earthquake Action",
    steps: [
      "**DROP, COVER, AND HOLD ON**: Drop to your hands and knees. Cover your head and neck under a sturdy table. Hold on until shaking stops.",
      "**Stay indoors**: Do not run outside during shaking, as falling debris from building facades is highly hazardous.",
      "**Avoid hazards**: Move away from windows, glass, heavy light fixtures, and tall cabinets.",
      "**If outdoors**: Move to an open area away from buildings, power lines, bridges, and sinkholes."
    ]
  },
  numbers: {
    title: "Official Emergency Directories",
    contacts: {
      "India": "National Emergency: 112 | Police: 112/100 | Ambulance: 102 | Fire: 101 | Women Helpline: 1091",
      "USA": "Emergency Services: 911 | Suicide & Crisis Lifeline: 988",
      "UK": "Emergency Services: 999 | Non-Emergency Police: 101",
      "Generic Helpline": "Access SafeSphere Trusted Contacts via the lateral tab."
    }
  }
};

export function querySafetyAdvisor(message) {
  const query = message.toLowerCase();
  
  // Keyword matching
  if (query.includes("follow") || query.includes("stalk") || query.includes("behind me")) {
    return formatResponse(SAFETY_KNOWLEDGE.following);
  }
  if (query.includes("cpr") || query.includes("heart") || query.includes("chok") || query.includes("breath")) {
    return formatResponse(SAFETY_KNOWLEDGE.cpr);
  }
  if (query.includes("intruder") || query.includes("break-in") || query.includes("robber") || query.includes("burglary")) {
    return formatResponse(SAFETY_KNOWLEDGE.intrusion);
  }
  if (query.includes("earthquake") || query.includes("quake") || query.includes("disaster") || query.includes("flood")) {
    return formatResponse(SAFETY_KNOWLEDGE.earthquake);
  }
  if (query.includes("number") || query.includes("helpline") || query.includes("call") || query.includes("phone") || query.includes("police")) {
    return formatResponse(SAFETY_KNOWLEDGE.numbers);
  }

  // Fallback AI recommendation response
  return `**Safety Advisor Agent Evaluation:**
  
  I've analyzed your query: *"${message}"*. 
  
  **General Emergency Guidelines:**
  1. Assess your immediate surroundings for risk level.
  2. If in danger, use the **SOS distress beacon** to alert your Trusted Circle.
  3. Locate the nearest police station or hospital by switching to the **Safe Routes** page.
  4. Ensure your voice activator settings are enabled for hands-free assistance.
  
  Would you like details on self-defense, medical CPR, or emergency contacts? Specify one of these keywords for automated procedures.`;
}

function formatResponse(data) {
  let response = `### ${data.title}\n\n`;
  
  if (data.steps) {
    response += "**Recommended Immediate Actions:**\n";
    data.steps.forEach((step, idx) => {
      response += `${idx + 1}. ${step}\n`;
    });
  }
  
  if (data.deescalation) {
    response += `\n**De-escalation Technique:**\n${data.deescalation}\n`;
  }
  
  if (data.contacts) {
    response += "**National Assistance Lines:**\n";
    for (const [region, num] of Object.entries(data.contacts)) {
      response += `- **${region}**: ${num}\n`;
    }
  }

  return response;
}
