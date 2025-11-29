import { GoogleGenAI } from "@google/genai";
import { Property } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generatePropertyDescription = async (
  title: string,
  location: string,
  type: string,
  amenities: string[]
): Promise<string> => {
  if (!apiKey) {
    console.warn("Gemini API Key missing. Returning default text.");
    return `A beautiful ${type.toLowerCase()} in ${location} with ${amenities.join(', ')}. Perfect for your stay!`;
  }

  try {
    const prompt = `
      Write a warm, inviting, and simple description (max 80 words) for a rental property listing.
      The target audience includes both rural and urban families in India.
      Property Name: ${title}
      Location: ${location}
      Type: ${type}
      Amenities: ${amenities.join(', ')}
      
      Keep the language simple and enthusiastic. Focus on the experience.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Welcome to our beautiful home.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return `Relax at ${title} in ${location}. Features: ${amenities.join(', ')}.`;
  }
};

export const chatWithAI = async (message: string, context?: Property): Promise<string> => {
    if (!apiKey) return "I am an AI assistant for UtsavStay. (API Key missing in demo)";

    try {
        let systemInstruction = "You are a helpful and friendly support assistant for UtsavStay, a platform for booking farmhouses and rural homes in India. Keep answers concise and helpful.";
        
        if (context) {
            systemInstruction += `
            You are currently acting as the virtual host for a specific property.
            Here are the details:
            Title: ${context.title}
            Location: ${context.location}
            Type: ${context.type}
            Price: ₹${context.pricePerNight} per night
            Max Guests: ${context.maxGuests}
            Amenities: ${context.amenities.join(', ')}
            Food Available: ${context.foodAvailable?.join(', ') || 'None'}
            Rules: ${context.rules || 'Standard rules apply'}
            Description: ${context.description}

            Answer the user's questions specifically about this property. If the answer isn't in the data, strictly say you don't know but can ask the owner.
            `;
        }

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: message,
            config: {
                systemInstruction: systemInstruction
            }
        });

        return response.text || "I couldn't understand that, could you rephrase?";
    } catch (error) {
        console.error("Gemini Chat Error:", error);
        return "Sorry, I'm having trouble connecting to the server right now.";
    }
};

export const generateTripItinerary = async (
  location: string,
  days: number,
  title: string
): Promise<string> => {
  if (!apiKey) return "AI Service Unavailable for Itinerary.";

  try {
    const prompt = `
      Create a short, exciting ${days}-day travel itinerary for a trip to ${location}.
      The guests are staying at "${title}".
      Include 2-3 key local attractions or activities per day (morning, afternoon, evening).
      Suggest local food specialties to try.
      Keep it formatted as a simple, clean list or schedule. Use emojis.
      Tone: Excited and helpful travel guide.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Could not generate itinerary at this time.";
  } catch (error) {
    console.error("Gemini Itinerary Error:", error);
    return "Sorry, could not generate itinerary.";
  }
};