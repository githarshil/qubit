from typing import Optional, Dict, Any, List
from pydantic import BaseModel

class NovaChatRequest(BaseModel):
    message: Optional[str] = ""
    context: Optional[str] = "general"
    circuit_data: Optional[Any] = None
    simulation_result: Optional[Dict[str, Any]] = None

class NovaChatResponse(BaseModel):
    reply: str
    mood: str = "happy"  # "happy", "excited", "thinking", "curious", "celebrating"
    suggested_actions: Optional[List[str]] = None

def _is_hindi(msg: str) -> bool:
    hindi_keywords = ["kya", "hai", "karta", "kaise", "samjhao", "batao", "kyun", "hoga", "nahi", "mera", "meri", "mere", "sahi", "circuit", "agla", "madad"]
    words = msg.lower().split()
    return any(w in hindi_keywords for w in words) or any('\u0900' <= char <= '\u097f' for char in msg)

def get_nova_response(req: NovaChatRequest) -> NovaChatResponse:
    context = req.context or "general"
    sim = req.simulation_result or {}
    circuit = req.circuit_data if isinstance(req.circuit_data, dict) else {}
    raw_msg = req.message or ""
    msg = raw_msg.lower().strip()
    is_hi = _is_hindi(msg)

    # 1. Circuit-Aware Question: "Is my circuit correct?" / "Mera circuit sahi hai?"
    if any(q in msg for q in ["correct", "right", "sahi hai", "theek hai", "validate", "check my circuit", "check circuit"]):
        val_status = circuit.get("validation_status")
        val_msg = circuit.get("validation_feedback")
        gates = circuit.get("gate_sequence", [])

        if val_status == "VALID":
            if is_hi:
                return NovaChatResponse(
                    reply=(
                        "हाँ, कैडेट! आपका सर्किट बिल्कुल सही है। आपने q[0] पर Hadamard (H) गेट लगाया है "
                        "और उसके बाद q[0] को कंट्रोल तथा q[1] को टारगेट बनाकर CNOT गेट जोड़ा है। "
                        "यह प्रामाणिक बेल-स्टेट (|00⟩ + |11⟩)/√2 तैयार कर रहा है। अब सिमुलेशन चलाएं!"
                    ),
                    mood="celebrating",
                    suggested_actions=["सिमुलेशन चलाएं (Run Aer)", "ब्लॉक स्फीयर देखें"]
                )
            return NovaChatResponse(
                reply=(
                    "Yes, cadet! Your circuit is correct. You have an H gate on q[0] followed by a CNOT "
                    "controlled by q[0] and targeting q[1]. That is the standard Bell-state |Φ⁺⟩ preparation. "
                    "Hit the simulation button to observe the 50/50 measurement distribution on the oscilloscope!"
                ),
                mood="celebrating",
                suggested_actions=["Run on Qiskit Aer", "Inspect Bloch Sphere", "View Code"]
            )
        elif val_status == "INVALID":
            feedback = val_msg or "Check the control and target qubit lines."
            if is_hi:
                return NovaChatResponse(
                    reply=f"सर्किट में थोड़ी सुधार की जरूरत है: {feedback}",
                    mood="thinking",
                    suggested_actions=["CNOT दिशा बदलें", "H गेट q[0] पर लगाएं"]
                )
            return NovaChatResponse(
                reply=f"Not quite yet, cadet! {feedback}",
                mood="thinking",
                suggested_actions=["Adjust CNOT control/target", "Check gate order"]
            )
        elif val_status in ["INCOMPLETE", "EMPTY"]:
            feedback = val_msg or "Add an H gate on q[0] to begin."
            if is_hi:
                return NovaChatResponse(
                    reply=f"सर्किट अभी अधूरा है। {feedback}",
                    mood="curious",
                    suggested_actions=["q[0] पर H गेट जोड़ें"]
                )
            return NovaChatResponse(
                reply=f"The circuit is currently incomplete. {feedback}",
                mood="curious",
                suggested_actions=["Add H to q[0]", "Add CNOT q[0] -> q[1]"]
            )

    # 2. Circuit-Aware Question: "What should I add next?" / "Agla gate kya lagau?"
    if any(q in msg for q in ["what should i add", "next step", "what next", "agla", "kya karu", "kaise banaye"]):
        val_status = circuit.get("validation_status")
        val_msg = circuit.get("validation_feedback")

        if val_status == "EMPTY":
            if is_hi:
                return NovaChatResponse(
                    reply="शुरुआत करने के लिए q[0] तार पर एक **H (Hadamard)** गेट लगाएं। यह q[0] को सुपरपोज़िशन में लाएगा।",
                    mood="happy",
                    suggested_actions=["H गेट q[0] पर लगाएं"]
                )
            return NovaChatResponse(
                reply="To begin, drag an **H (Hadamard) gate** onto line **q[0]**. This initiates quantum superposition.",
                mood="happy",
                suggested_actions=["Add H to q[0]"]
            )
        elif val_status == "INCOMPLETE":
            if is_hi:
                return NovaChatResponse(
                    reply=f"अगला कदम: {val_msg or 'q[0] को कंट्रोल और q[1] को टारगेट बनाकर CNOT गेट जोड़ें।'}",
                    mood="curious",
                    suggested_actions=["CNOT q[0] -> q[1] लगाएं"]
                )
            return NovaChatResponse(
                reply=f"Next step: {val_msg or 'Add a CNOT gate with q[0] as control and q[1] as target.'}",
                mood="curious",
                suggested_actions=["Add CNOT q[0] -> q[1]"]
            )
        elif val_status == "VALID":
            if is_hi:
                return NovaChatResponse(
                    reply="आपका बेल-स्टेट सर्किट पहले से पूरा है! अब 'RUN ON QISKIT AER' बटन दबाकर ऑसिलोस्कोप पर परिणाम देखें।",
                    mood="celebrating",
                    suggested_actions=["सिमुलेशन चलाएं"]
                )
            return NovaChatResponse(
                reply="Your Bell-state circuit is already complete! Next, press **'RUN ON QISKIT AER'** to measure your entangled state.",
                mood="celebrating",
                suggested_actions=["Run on Qiskit Aer"]
            )

    # 3. Check if this is explaining Bell State simulation results
    if context == "bell_state_results" or "result" in msg or "oscilloscope" in msg:
        passed = sim.get("passed", False)
        probs = sim.get("probabilities", {})
        p00 = probs.get("00", 0.0)
        p11 = probs.get("11", 0.0)
        p01 = probs.get("01", 0.0)
        p10 = probs.get("10", 0.0)
        
        if passed or (p00 > 0.4 and p11 > 0.4 and p01 < 0.1 and p10 < 0.1):
            if is_hi:
                return NovaChatResponse(
                    reply=(
                        "⭐ शानदार! ऑसिलोस्कोप को ध्यान से देखें। क्वैबिट्स केवल **|00⟩** (लगभग 50%) "
                        "या **|11⟩** (लगभग 50%) में ही माप रहे हैं। |01⟩ या |10⟩ कभी नहीं दिखते!\n\n"
                        "Hadamard गेट ने q[0] को सुपरपोज़िशन में डाला, और CNOT गेट ने q[1] को q[0] से जोड़ दिया। "
                        "वे दोनों अब क्वांटम रूप से इंटैंगल्ड हैं—यही आइंस्टीन का 'spooky action at a distance' है!"
                    ),
                    mood="celebrating",
                    suggested_actions=["बेल स्टेट थ्योरी देखें", "+150 XP प्राप्त करें"]
                )
            return NovaChatResponse(
                reply=(
                    "⭐ Eureka! Look at that oscilloscope! Notice that the qubits only ever measure **|00⟩** (about 50%) "
                    "or **|11⟩** (about 50%). You NEVER see |01⟩ or |10⟩!\n\n"
                    "By applying the Hadamard gate to **q0**, you placed it in an equal superposition of |0⟩ and |1⟩. "
                    "Then, the **CNOT** gate tied the fate of **q1** directly to **q0**. "
                    "When q0 is |0⟩, q1 stays |0⟩. When q0 is |1⟩, q1 flips to |1⟩. "
                    "They are now intrinsically entangled across space and time—what Einstein famously called *'spooky action at a distance'*!"
                ),
                mood="celebrating",
                suggested_actions=["Review Bell State Math", "Claim +150 XP", "Return to Mission Control"]
            )
        elif p00 > 0.85:
            if is_hi:
                return NovaChatResponse(
                    reply=(
                        "कैडेट! दोनों क्वैबिट्स 100% समय **|00⟩** में ही रह रहे हैं। "
                        "इसका अर्थ है कि क्वैबिट को सुपरपोज़िशन में नहीं डाला गया। q[0] पर एक **H (Hadamard)** गेट लगाएं!"
                    ),
                    mood="thinking",
                    suggested_actions=["q[0] पर H गेट लगाएं"]
                )
            return NovaChatResponse(
                reply=(
                    "Hmm, cadet! Both qubits collapsed to **|00⟩** 100% of the time. "
                    "That means neither qubit was ever placed into quantum superposition! "
                    "Remember the recipe: Drag an **H (Hadamard)** gate onto **q0** first to unlock quantum possibilities!"
                ),
                mood="thinking",
                suggested_actions=["Add H gate to q0", "Re-run simulation"]
            )

    # 4. Bilingual Concept Questions
    if "cnot" in msg:
        if is_hi:
            return NovaChatResponse(
                reply=(
                    "**CNOT (Controlled-NOT)** गेट एक 2-क्वैबिट गेट है।\n"
                    "- अगर **Control क्वैबिट** |1⟩ है, तो Target क्वैबिट फ्लिप हो जाता है (|0⟩ → |1⟩ या |1⟩ → |0⟩)।\n"
                    "- अगर Control क्वैबिट |0⟩ है, तो Target जैसा है वैसा ही रहता है।\n"
                    "जब कंट्रोल क्वैबिट सुपरपोज़िशन में होता है, तो CNOT क्वांटम इंटैंगलमेंट (Entanglement) उत्पन्न करता है!"
                ),
                mood="happy",
                suggested_actions=["बेल स्टेट कैसे बनाएं?", "Hadamard क्या है?"]
            )
        return NovaChatResponse(
            reply=(
                "The **CNOT (Controlled-NOT) gate** is the foundational entangler of quantum computing! "
                "It flips the target qubit if and only if the control qubit is in the state |1⟩. "
                "When applied to a control qubit in superposition, it weaves the two qubits into an inseparable entangled state."
            ),
            mood="happy",
            suggested_actions=["What is Hadamard?", "How to make a Bell State"]
        )

    if "hadamard" in msg or "h gate" in msg:
        if is_hi:
            return NovaChatResponse(
                reply=(
                    "**Hadamard (H) गेट** क्वैबिट को सुपरपोज़िशन में ले आता है!\n"
                    "यह आधार अवस्था |0⟩ को (|0⟩ + |1⟩)/√2 में बदल देता है, "
                    "जिससे 0 या 1 मापने की संभावना ठीक 50%-50% हो जाती है।"
                ),
                mood="happy",
                suggested_actions=["CNOT क्या करता है?", "सुपरपोज़िशन क्या है?"]
            )
        return NovaChatResponse(
            reply=(
                "The **Hadamard (H) gate** is the master key to quantum mechanics! "
                "It takes a definite basis state like |0⟩ and rotates it into |+⟩ = (|0⟩ + |1⟩)/√2, "
                "giving an exact 50% chance of measuring 0 and 50% chance of measuring 1."
            ),
            mood="happy",
            suggested_actions=["Tell me about CNOT", "Take the Superposition Quiz"]
        )

    if "superposition" in msg:
        if is_hi:
            return NovaChatResponse(
                reply=(
                    "**सुपरपोज़िशन (Superposition)** क्वांटम की सबसे अनूठी शक्ति है! "
                    "जैसे हवा में घूमता हुआ सिक्का हेड और टेल दोनों संभावनाओं में रहता है, "
                    "क्वैबिट भी मापने से पहले |0⟩ और |1⟩ दोनों अवस्थाओं के लीनियर कॉम्बिनेशन में रहता है।"
                ),
                mood="excited",
                suggested_actions=["Hadamard गेट समझाइए", "एंटैंगलमेंट क्या है?"]
            )
        return NovaChatResponse(
            reply=(
                "**Superposition** is the quantum superpower! While a classical coin is either Heads or Tails, "
                "a spinning coin in the air has a probability of landing on either. A qubit in superposition (|ψ⟩ = α|0⟩ + β|1⟩) "
                "exists in a linear combination of both states until measured!"
            ),
            mood="excited",
            suggested_actions=["What is a Hadamard gate?", "How does measurement work?"]
        )

    if "entanglement" in msg or "bell" in msg:
        if is_hi:
            return NovaChatResponse(
                reply=(
                    "**क्वांटम एंटैंगलमेंट (Quantum Entanglement)** में दो क्वैबिट्स ऐसे जुड़ जाते हैं कि "
                    "एक को मापते ही दूसरे की अवस्था प्रकाश की गति से भी तेज तुरंत निर्धारित हो जाती है, "
                    "चाहे वे ब्रह्मांड में कितनी भी दूरी पर क्यों न हों!"
                ),
                mood="celebrating",
                suggested_actions=["बेल स्टेट सर्किट बनाएं", "ऑसिलोस्कोप देखें"]
            )
        return NovaChatResponse(
            reply=(
                "**Quantum Entanglement** occurs when two or more particles become connected such that the quantum state "
                "of each particle cannot be described independently of the others. "
                "When you measure qubit 0 and get '1', qubit 1 instantaneously collapses to '1' as well, no matter how far apart they are!"
            ),
            mood="celebrating",
            suggested_actions=["Build a Bell State", "Run Qiskit simulation"]
        )

    # Default greeting
    if is_hi:
        return NovaChatResponse(
            reply=(
                "नमस्ते, क्वांटम अन्वेषक! मैं **नोवा (NOVA)** हूँ, आपकी लैब साथी। "
                "मैं आपके सर्किट को लाइव देख सकती हूँ और क्वांटम गेट्स समझाने के लिए तैयार हूँ। "
                "आप बोलकर या लिखकर, हिंदी या अंग्रेजी में कुछ भी पूछ सकते हैं!"
            ),
            mood="happy",
            suggested_actions=["मेरा सर्किट सही है क्या?", "बेल स्टेट कैसे बनाएं?", "CNOT क्या करता है?"]
        )

    return NovaChatResponse(
        reply=(
            "Greetings, quantum explorer! I'm **Nova**, your resident laboratory AI. "
            "I'm here to decipher quantum circuits, analyze wavefunctions, and guide your journey through Quantum Quest! "
            "What would you like to explore today?"
        ),
        mood="happy",
        suggested_actions=["Is my circuit correct?", "How do I create a Bell State?", "What does Hadamard do?"]
    )
