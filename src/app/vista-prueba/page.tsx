import { ResellerMessenger } from "@/components/admin/ResellerMessenger";
import { toWhatsappNumber } from "@/lib/phone";
const D: [string, string, boolean][] = [["MARIA prueba","249 15-4444444",false],["Lucia Prueba","15444444",false],["Sofía Prueba","2281 444444",false],["Activa Prueba","2281 555555",true]];
export default function P() {
  return <main className="mx-auto max-w-5xl px-4 py-6"><ResellerMessenger templates={[]} starterBody="¡Hola {nombre}! Sos la N° {numero}." resellers={D.map(([name, phone, active], i) => ({ id: "fake" + i, number: "00" + (i + 1), name, phone, active, whatsapp: toWhatsappNumber(phone), city: "Azul", code: "X" + i, lastMessageAt: null }))} /></main>;
}
