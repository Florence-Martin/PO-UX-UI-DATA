import { Timestamp } from "firebase/firestore";

export interface SprintStoryResult {
  id: string;
  code: string;
  title: string;
  points: number | null;
  outcome: "delivered" | "incomplete" | "carried" | "unknown";
  destination?: string;
}

export interface SprintMeeting {
  date: string; // Date civile (AAAA-MM-JJ), sans conversion de fuseau horaire
  notes: string;
}

export interface Sprint {
  id: string;
  title: string;
  startDate: Timestamp;
  endDate: Timestamp;
  userStoryIds: string[]; // US assignées
  velocity: number; // Points livrés confirmés
  progress: number; // % de progression, à calculer dynamiquement
  status: "planned" | "active" | "done"; // Statut du sprint
  hasReview: boolean;
  hasRetrospective: boolean;
  initialPoints?: number | null;
  closureStories?: SprintStoryResult[];
  review?: SprintMeeting;
  retrospective?: SprintMeeting;
  closedAt?: Timestamp | Date;
  goal?: string; // Objectif du sprint
  isActive?: boolean; // Indique si c'est le sprint actif (pour affichage dans Sprint Board)
}
