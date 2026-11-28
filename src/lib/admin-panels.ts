export const ADMIN_PANELS = [
  {
    id: "overview",
    label: "Vue d’ensemble",
    description: "L’état du service en un coup d’œil.",
  },
  {
    id: "config",
    label: "Configuration",
    description: "Compte on-chain, clés et variables du déploiement.",
  },
  {
    id: "price",
    label: "Prix",
    description: "Prix du certificat écrit sur Devnet.",
  },
  {
    id: "certificates",
    label: "Certificats",
    description: "Registre local et révocations on-chain.",
  },
  {
    id: "book",
    label: "Livre",
    description: "Import du PDF et accès gratuit au lecteur.",
  },
  {
    id: "session",
    label: "Session",
    description: "Ouverture et fermeture de l’accès admin.",
  },
] as const;

export type AdminPanelId = (typeof ADMIN_PANELS)[number]["id"];

export function isAdminPanelId(value: string | undefined): value is AdminPanelId {
  return ADMIN_PANELS.some((panel) => panel.id === value);
}
