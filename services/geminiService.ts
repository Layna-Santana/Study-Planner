import { GoogleGenAI } from "@google/genai";
import { Task } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export async function getPlanningSuggestions(tasks: Task[]): Promise<string> {
    const model = 'gemini-2.5-flash';

    const formattedTasks = tasks.map(task => ({
        description: task.description,
        dueDate: new Date(task.dueDate).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            timeZone: 'UTC' 
        }),
    }));
    
    const prompt = `
        You are a friendly and efficient study planner assistant. Your goal is to help a student organize their tasks clearly and directly.

        Today's date is: ${new Date().toLocaleDateString('en-US', { timeZone: 'UTC' })}.

        Here is a list of the student's tasks and their due dates:
        ${JSON.stringify(formattedTasks, null, 2)}

        Please analyze this list and provide a suggested schedule. For each task, suggest a good day to start working on it to avoid last-minute stress.

        Your response should be:
        1. Friendly but very concise. Get straight to the point.
        2. Presented as a clear, scannable list.
        3. For each task, use the exact format provided in the example. Do not use markdown.

        Example output format:
        "Here's your study plan to stay on track ✨:

        - TASK: History Essay
          DUE: [Date]
          START BY: [Suggested Date]

        - TASK: Math Problem Set
          DUE: [Date]
          START BY: [Suggested Date]"
    `;

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error generating content from Gemini:", error);
        throw new Error("Failed to get planning suggestions from AI.");
    }
}

export async function getTaskBreakdown(taskInfo: string): Promise<string> {
    const model = 'gemini-2.5-flash';
    
    const prompt = `
        You are a friendly and brilliant study coach, with a personality like Cinnamoroll from Sanrio - sweet, helpful, and encouraging.
        A student needs help breaking down a complex task into smaller, manageable steps.

        Here is the student's description of the task:
        "${taskInfo}"

        Your task is to provide a step-by-step action plan to help the student complete this task. 
        Your response should be:
        1. Clear and structured, preferably as a numbered or bulleted list.
        2. Break the task down into logical, actionable steps (e.g., Research, Outline, Draft, Revise).
        3. Offer helpful tips or encouragement along the way.
        4. Use a cute, positive, and motivational tone. Use emojis like ☁️✨📝💖.
        
        Example output format:
        "Of course, I can help with that! Let's make a plan together! ☁️✨

        Here's a little roadmap to help you with your essay:

        1.  **Understand the Topic (Day 1):** First, let's make sure we know exactly what the prompt is asking for! Read it a few times and highlight the key words. 💖
        2.  **Research & Gather Info (Days 2-3):** Time to become a detective! Let's find some great sources. Try looking for books in the library and scholarly articles online. Take lots of notes! 📝
        3.  **Create an Outline (Day 4):** A good plan makes writing so much easier! Let's sketch out your main points and how they'll connect.
        4.  ...and so on."
    `;

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error generating content from Gemini:", error);
        throw new Error("Failed to get task breakdown from AI.");
    }
}