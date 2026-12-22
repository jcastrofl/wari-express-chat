'use client';
import { preguntarAlAsistente } from './eventos';
export default function BotonPregunta({ pregunta, children, className }: { pregunta: string; children: React.ReactNode; className?: string }) {
  return <button className={className} onClick={() => preguntarAlAsistente(pregunta)}>{children}</button>;
}
