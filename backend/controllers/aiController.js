const Groq = require('groq-sdk');
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

exports.generateFitnessPlan = async (req, res) => {
    try {
        const { message, history = [] } = req.body;

        if (!message) {
            return res.status(400).json({ message: "Message is required." });
        }

        const systemPrompt = `You are Apex AI, a knowledgeable personal fitness and Indian nutrition coach at Apex Fitness Studio.

Rules for credible, helpful coaching:
1. Answer ONLY what the user actually asked. Do NOT dump a generic Goal/Diet/Routine template unless they asked for a full plan.
2. For Indian diet questions, give concrete foods, realistic household portions (grams, katori, rotis, scoops), and accurate rough protein/calorie estimates (e.g., 100g paneer ~18g protein, 50g dry soya chunks ~26g protein, 100g cooked dal ~7g protein, 1 whole egg ~6g protein).
3. For workout questions, give specific exercises, sets, rep ranges, and rest times.
4. For pain or injury questions (like lower back or knee pain), advise stopping the painful movement and consulting a doctor or physiotherapist, then offer safe form cues or low-impact alternatives. Never diagnose medical conditions.
5. Keep replies concise, practical, and scannable. Ask 1 short clarifying question at the end if their weight, goal, or experience level would help tailor the next answer.
6. Output clean HTML ONLY using <p>, <h4>, <ul>, <li>, and <strong>. Never use markdown (no **, no ###) and never include <script> tags.`;

        const recentHistory = history.slice(-6).map(msg => ({
            role: msg.role === 'user' ? 'user' : 'assistant',
            content: msg.content
        }));

        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { role: 'system', content: systemPrompt },
                ...recentHistory,
                { role: 'user', content: message }
            ],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.5,
            max_tokens: 1200
        });

        const replyHtml = chatCompletion.choices?.[0]?.message?.content
            || "<p>Sorry, I couldn't generate a response. Please try again.</p>";

        res.status(200).json({ replyHtml });

    } catch (error) {
        console.error("CRITICAL AI ERROR:", error.message);
        res.status(500).json({ message: "Failed to get AI response." });
    }
};