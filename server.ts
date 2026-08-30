import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload limit for base64 file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // API endpoint for sentence processing
  app.post("/api/process-sentence", async (req: express.Request, res: express.Response) => {
    try {
      const { pdfBase64, textContent } = req.body;
      
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "La clave API de Gemini no está configurada en el servidor." });
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      let contents: any[] = [];
      const promptText = `Analiza detenidamente este documento correspondiente a una sentencia condenatoria penal de Ecuador.
Extrae obligatoriamente la siguiente información estructurada de acuerdo al esquema especificado:
1. "numeroJuicio": El número de causa penal o juicio de 17 dígitos (ej. 09281-2024-01824, o similar). Si no tiene los guiones, formátalo adecuadamente (por ejemplo, dividiendo el código de dependencia, año y secuencial).
2. "sentenciados": Un listado con cada persona declarada culpable o sentenciada, indicando:
   - "nombre": Nombre completo (ej. JUAN CARLOS PÉREZ MORA) en mayúsculas.
   - "cedula": Cédula de identidad (número de 10 dígitos) o pasaporte de Ecuador. Si el documento no lo especifica, pon "No registrado".
3. "delito": El nombre del delito o tipo penal por el cual se condena (ej. PECULADO, ROBO, COHECHO, TRÁFICO ILÍCITO DE SUSTANCIAS, etc.).
4. "seccionResolutiva": La sección resolutiva textual EXACTA y literal del fallo judicial (no resumida, sino la sección pertinente donde se imponen las multas, interdicciones, retenciones y penas). Esto se transcribirá de forma fiel en las comillas de los oficios.

Si es un PDF en base64, procésalo directamente. Si es un texto plano, analízalo.`;

      if (pdfBase64) {
        contents = [
          {
            inlineData: {
              mimeType: "application/pdf",
              data: pdfBase64,
            },
          },
          { text: promptText }
        ];
      } else if (textContent) {
        contents = [
          { text: `${promptText}\n\nDOCUMENTO TEXTUAL DE LA SENTENCIA:\n${textContent}` }
        ];
      } else {
        return res.status(400).json({ error: "Debe proporcionar un archivo PDF en base64 o el contenido de texto." });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              numeroJuicio: { type: Type.STRING, description: "Número de juicio (ej. 09281-2024-01824)" },
              sentenciados: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    nombre: { type: Type.STRING, description: "Nombre completo del sentenciado en mayúsculas" },
                    cedula: { type: Type.STRING, description: "Cédula de identidad de 10 dígitos o número de pasaporte" }
                  },
                  required: ["nombre", "cedula"]
                }
              },
              delito: { type: Type.STRING, description: "El delito específico imputado (ej. PECULADO, ROBO, COHECHO)" },
              seccionResolutiva: { type: Type.STRING, description: "Transcripción literal exacta de la sección resolutiva de la sentencia" }
            },
            required: ["numeroJuicio", "sentenciados", "delito", "seccionResolutiva"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("No se pudo obtener una respuesta válida de Gemini.");
      }

      const parsedData = JSON.parse(text);
      res.json(parsedData);
    } catch (error: any) {
      console.error("Error al procesar la sentencia:", error);
      res.status(500).json({ error: error.message || "Error interno al procesar el documento." });
    }
  });

  // Serve Vite in development, static files in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: express.Request, res: express.Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor ejecutándose en http://0.0.0.0:${PORT}`);
  });
}

startServer();
