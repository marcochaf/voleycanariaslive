// Escapado de texto para atributos HTML y XML
export const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export const xmlEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
