// js/components/ai.js

export async function generateAiPlan() {
    const goal = document.getElementById('aiGoal').value;
    const diet = document.getElementById('aiDiet').value;
    const days = document.getElementById('aiDays').value;
    
    const resultBox = document.getElementById('aiResultBox');
    const outputContent = document.getElementById('ai-output-text-content');

    // Show the box and show a loading spinner
    resultBox.style.display = 'block';
    outputContent.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Apex AI is generating your custom plan...`;

    try {
        const response = await fetch('https://apex-fitness-6g0g.onrender.com/api/ai/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ goal, diet, days })
        });

        if (response.ok) {
            const data = await response.json();

            const rawAiHtml = data.planHtml;
            
            // DOMPurify scrubs the HTML of any malicious scripts or attributes
            const cleanHtml = DOMPurify.sanitize(rawAiHtml);

            // Inject the clean HTML directly into the box!
            // The 'white-space: pre-wrap' command forces the browser to keep the AI's natural line breaks!
            outputContent.innerHTML = `<div style="white-space: pre-wrap; line-height: 1.6; padding: 10px;">${cleanHtml}</div>`;
        } else {
            outputContent.innerHTML = `<span style="color: var(--danger);">Error: Failed to connect to AI Engine.</span>`;
        }
    } catch (error) {
        console.error("AI Error:", error);
        outputContent.innerHTML = `<span style="color: var(--danger);">Network error. Check if backend is running.</span>`;
    }
}

// Expose it to the browser window so your HTML button can trigger it
window.generateAiPlan = generateAiPlan;