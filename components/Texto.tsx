import { Fragment, type ReactNode } from 'react';

// Muestra el Markdown sencillo que suele escribir el modelo (**negrita** y listas con "-")
// sin usar HTML crudo: así nada de lo que escriba el modelo se ejecuta en la página.
function negritas(linea: string): ReactNode[] {
  return linea.split(/(\*\*[^*]+\*\*)/g).map((trozo, i) =>
    trozo.startsWith('**') && trozo.endsWith('**') && trozo.length > 4
      ? <b key={i}>{trozo.slice(2, -2)}</b>
      : <Fragment key={i}>{trozo}</Fragment>,
  );
}

export default function Texto({ texto }: { texto: string }) {
  const bloques: ReactNode[] = [];
  let lista: string[] = [];
  const cerrarLista = () => {
    if (lista.length) bloques.push(<ul key={bloques.length}>{lista.map((l, i) => <li key={i}>{negritas(l)}</li>)}</ul>);
    lista = [];
  };
  texto.trim().split('\n').forEach((linea) => {
    const item = linea.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (item) { lista.push(item[1]); return; }
    cerrarLista();
    if (linea.trim()) bloques.push(<p key={bloques.length}>{negritas(linea.replace(/^#+\s*/, ''))}</p>);
  });
  cerrarLista();
  return <>{bloques}</>;
}
