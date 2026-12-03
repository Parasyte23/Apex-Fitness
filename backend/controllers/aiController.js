const Groq = require('groq-sdk');
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

exports.generateFitnessPlan = async (req, res) => {
    try {
        const { goal, diet, days } = req.body;
        console.log("1. Received Request:", { goal, diet, days });

        const systemPrompt = `You are an elite fitness coach specializing in Indian diets. 
        You must output ONLY valid HTML. 
        Use ONLY <h3>, <ul>, and <li> tags to structure the plan. 
        Do not use markdown. Do not include any conversational filler. Start directly with the first <h3> tag.`;

        const userPrompt = `Create a fitness plan for: Goal: ${goal}, Diet: ${diet}, Routine: ${days}`;

        console.log("2. Sending request to Mixtral...");
        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ],
            model: 'openai/gpt-oss-20b', 
            temperature: 0.7,
            max_tokens: 4000
        });

        console.log("3. Groq API Responded. Extracting text...");
        
        let rawText = chatCompletion.choices?.[0]?.message?.content;
        console.log("4. Raw Text Exists?:", rawText ? "YES" : "NO");

        if (!rawText) {
            return res.status(200).json({ planHtml: "<span style='color:red;'>Error: AI returned an empty response.</span>" });
        }

        // 5. The Extraction Knife: Isolate the HTML payload
        let cleanText = rawText;

        // Find the first actual HTML heading and slice off all the reasoning junk before it
        const startOfHtml = cleanText.indexOf('<h3>');
        if(startOfHtml !== -1) {
            cleanText = cleanText.substring(startOfHtml);
        } else {
            // If it ran out of tokens before even starting the HTML
            cleanText = "<h3 style='color:red;'>AI over-thought the plan. Please click Generate again.</h3>";
        }

        console.log("5. Text cleaned. Sending to frontend.");
        res.status(200).json({ planHtml: cleanText });

    } catch (error) {
        console.error("6. CRITICAL AI ERROR:", error.message);
        res.status(500).json({ message: "Failed to generate AI plan." });
    }
};