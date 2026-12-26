import type {MaterialIconName} from "./materialIcons";

// Correspondencia semántica con las áreas publicadas en catalog.json.
export const areaIcons:Record<string,MaterialIconName> = {
  "Actividades Agropecuarias": "agriculture",
  "Administración y Gestión": "business_center",
  "Ambiente": "eco",
  "Automotriz": "directions_car",
  "Comunicación Social": "campaign",
  "Construcciones": "construction",
  "Cuidados y Servicios Sociocomunitarios": "volunteer_activism",
  "Deportes": "sports_soccer",
  "Electromecánica": "precision_manufacturing",
  "Electrónica": "memory",
  "Energía Eléctrica": "electrical_services",
  "Estética Profesional": "face_retouching_natural",
  "Gastronomía": "restaurant",
  "Hotelería y Turismo": "hotel",
  "Industria Alimentaria": "food_bank",
  "Industria Gráfica": "print",
  "Industria Papelera": "description",
  "Industrias Culturales y Creativas": "palette",
  "Informática": "computer",
  "Madera y Mueble": "chair",
  "Mecánica, Metalmecánica y Metalurgia": "build",
  "Oficios Artesanales": "handyman",
  "Química": "science",
  "Salud": "medical_services",
  "Seguridad e higiene": "health_and_safety",
  "Textil e Indumentaria": "checkroom"
};
export const areaIcon=(name:string):MaterialIconName=>areaIcons[name]||"category";
