// backend/routes/chat.js (Updated with extensive symptom mapping)

const express = require('express');
const { protect } = require('../middleware/auth');
const router = express.Router();

// --- EXTENSIVE SYMPTOM MAPPING DATASET (Approx. 20 symptoms, 100+ keywords) ---
const SYMPTOM_DATASET = [
    {
        keywords: ['headache', 'migraine', 'pounding head', 'throbbing head'],
        response: "I understand you're experiencing a headache. For severe pain, rest in a dark room and stay hydrated. If it persists for more than 48 hours or is accompanied by fever, please consult your physician immediately."
    },
    {
        keywords: ['fever', 'temperature', 'hot', 'high temp', 'febrile', 'chills'],
        response: "A fever (above 100.4°F or 38°C) is often the body's way of fighting infection. Use an over-the-counter pain reliever like Paracetamol/Acetaminophen. If the fever is very high or lasts over three days, seek medical advice."
    },
    {
        keywords: ['sore throat', 'cough', 'phlegm', 'hoarse', 'laryngitis', 'cold'],
        response: "Sore throat and cough often indicate a common cold or flu. Try warm salt water gargles and lozenges. If you have difficulty breathing or chest pain, please visit an emergency clinic."
    },
    {
        keywords: ['stomach ache', 'vomiting', 'nausea', 'tummy pain', 'sickness', 'queasy'],
        response: "Stomach issues can be varied. Try a bland diet (like BRAT: bananas, rice, applesauce, toast) and rehydration salts. If pain is sharp, localized, or involves blood, seek immediate medical attention."
    },
    {
        keywords: ['diarrhea', 'loose stools', 'runs', 'bathroom a lot', 'dehydration'],
        response: "Diarrhea requires hydration. Drink plenty of fluids with electrolytes (like ORS). Avoid dairy and greasy foods. If it lasts more than two days or you see blood, please call a doctor."
    },
    {
        keywords: ['constipation', 'hard stool', 'difficulty pooping', 'bloating'],
        response: "Increase your fiber intake (fruits, vegetables, whole grains) and drink more water. Light exercise can also help. If no relief in three days, consider a mild laxative or contact a professional."
    },
    {
        keywords: ['joint pain', 'knee pain', 'shoulder pain', 'arthritis', 'stiffness', 'swelling'],
        response: "For acute joint pain, apply ice and rest the joint (R.I.C.E.). Over-the-counter NSAIDs can help with inflammation. If swelling is severe or you cannot bear weight, see a medical provider."
    },
    {
        keywords: ['rash', 'hives', 'itchy skin', 'eczema', 'dermatitis'],
        response: "Rashes can be due to allergies or irritation. Avoid scratching, use a cool compress, and apply a mild moisturizing cream. If the rash spreads rapidly, blisters, or you have difficulty breathing, seek urgent care."
    },
    {
        keywords: ['chest pain', 'tightness in chest', 'heartburn', 'acid reflux'],
        response: "Chest pain needs immediate attention. While it could be heartburn (try an antacid), if it is severe, radiating, or accompanied by shortness of breath, **call emergency services immediately**."
    },
    {
        keywords: ['shortness of breath', 'can\'t breathe', 'wheezing', 'asthma'],
        response: "If you have severe shortness of breath, use your prescribed inhaler (if you have one). If breathing doesn't improve quickly, or lips turn blue, **seek emergency help immediately**."
    },
    {
        keywords: ['insomnia', 'can\'t sleep', 'trouble sleeping', 'restless'],
        response: "Improve sleep hygiene: ensure a dark, cool room and avoid screens an hour before bed. Try relaxation techniques. Persistent insomnia should be discussed with your primary care physician."
    },
    {
        keywords: ['dizziness', 'lightheaded', 'vertigo', 'fainting'],
        response: "If dizzy, sit or lie down immediately. Hydrate well. If the dizziness is sudden, severe, or causes loss of consciousness, it requires medical evaluation."
    },
    {
        keywords: ['fatigue', 'tired all the time', 'low energy', 'lethargy'],
        response: "Persistent fatigue can have many causes (diet, stress, anemia). Focus on balanced nutrition and consistent sleep. If it dramatically impacts your daily life, speak with a doctor for blood tests."
    },
    {
        keywords: ['back pain', 'lower back', 'sciatica', 'slipped disc'],
        response: "Apply heat or ice. Gentle stretching and over-the-counter pain relievers can help. If the pain radiates down the leg, causes numbness, or affects bladder control, seek urgent care."
    },
    {
        keywords: ['eye irritation', 'red eye', 'pink eye', 'conjunctivitis'],
        response: "Red eyes could be viral (highly contagious) or allergic. Avoid touching your eyes, use artificial tears, and wash hands frequently. If vision is affected, see an eye doctor."
    },
    {
        keywords: ['urinary pain', 'burning pee', 'UTI', 'frequent urination'],
        response: "These symptoms suggest a UTI. Drink plenty of water and cranberry juice. If you have fever or back pain, see a doctor quickly as the infection may be spreading."
    },
    {
        keywords: ['runny nose', 'sneezing', 'nasal congestion', 'sinus'],
        response: "This is typical of allergies or a cold. Use saline nasal spray and decongestants (if no medical contraindications). Humidifiers can also provide relief."
    },
    {
        keywords: ['menstrual pain', 'cramps', 'period pain', 'dysmenorrhea'],
        response: "Use heat packs on the abdomen and take NSAIDs (like ibuprofen). If the pain is debilitating, sudden, or much worse than usual, consult your gynecologist."
    },
    {
        keywords: ['anxiety', 'panic attack', 'stress', 'worried'],
        response: "Try deep, slow breathing exercises to calm the nervous system. If anxiety is frequent or debilitating, speaking with a mental health professional is highly recommended."
    },
    {
        keywords: ['swollen glands', 'neck lump', 'lymph nodes'],
        response: "Swollen glands usually mean your body is fighting an infection (cold/flu). If the swelling is large, hard, painful, or lasts more than two weeks, please see a doctor."
    },
    // You can add many more entries here using the same object structure.
];
// --- END OF DATASET ---


// Helper function to find the best response
const getMockAIResponse = (message) => {
    const lowerMessage = message.toLowerCase();

    // 1. Iterate through the dataset
    for (const symptom of SYMPTOM_DATASET) {
        // 2. Check if the message includes any of the keywords for the current symptom
        const foundKeyword = symptom.keywords.some(keyword => lowerMessage.includes(keyword));
        
        if (foundKeyword) {
            return symptom.response;
        }
    }

    // 3. Default response if no match is found
    return "Thank you for sharing your symptoms. Based on this information, I recommend keeping a detailed symptom log and speaking with a qualified medical professional for a personalized assessment and diagnosis.";
};

// @route   POST /api/chat
// @desc    Send symptom message and get AI response
// @access  Private (Requires token)
router.post('/', protect, async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ message: "Message body is required." });
    }

    // Get the dynamic mock response based on keywords
    const aiResponse = getMockAIResponse(message);

    // Simulate a brief delay for an AI response
    await new Promise(resolve => setTimeout(resolve, 500)); 

    // Return the specific JSON response
    res.status(200).json({ reply: aiResponse });
});

module.exports = router;