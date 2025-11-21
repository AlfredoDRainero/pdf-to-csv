import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const convertPdfToCsv = async (base64Pdf: string): Promise<string> => {
  try {
    const prompt = `
      Actúa como un experto en extracción de datos. Tu tarea es convertir el contenido de este archivo PDF a un formato CSV (Valores Separados por Comas) limpio y estructurado.
      
      REGLAS ESTRICTAS:
      1. NO MODIFIQUES NI BORRES NINGÚN VALOR. La integridad de los datos es crítica.
      2. Extrae todas las tablas y listas estructuradas que encuentres.
      3. Si el PDF contiene múltiples tablas, combínalas lógicamente si tienen los mismos encabezados, o sepáralas con una línea en blanco si son diferentes.
      4. Usa coma (,) como delimitador.
      5. Asegúrate de escapar correctamente los campos que contengan comas usando comillas dobles (ej: "Apellido, Nombre").
      6. No añadas texto introductorio (markdown, "Aquí está tu CSV", etc.), devuelve ÚNICAMENTE el contenido CSV raw.
      7. Si encuentras celdas vacías en el PDF, déjalas vacías en el CSV (ej: valor1,,valor3).
      8. Si hay fechas o números, mantenlos en su formato original exacto.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: base64Pdf
            }
          },
          {
            text: prompt
          }
        ]
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No se pudo generar el contenido CSV.");
    }

    // Clean up potential markdown code blocks if the model adds them despite instructions
    const cleanText = text.replace(/^```csv\n|^```\n|```$/gm, '').trim();
    
    return cleanText;
  } catch (error) {
    console.error("Error converting PDF to CSV:", error);
    throw error;
  }
};
