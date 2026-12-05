# Braço vivo

**Site no GitHub Pages:** [Abrir Braço vivo](https://leoportogtr86.github.io/braco-vivo/)

Site hospedado: https://braco-vivo.leoporto.chatgpt.site

Os estudos ficam no armazenamento deste navegador. Para transferir estudos da versão local para o site, use Exportar arquivo e depois Importar arquivo.

Para executar esta cópia do repositório, use `npm install` e `npm run dev` na raiz. O Vite informa a URL local no terminal. Use `npm run build` para gerar a versão estática.

- Clique numa corda, entre dois trastes, para adicionar ou remover uma nota. A região 0 representa a corda solta.
- Arraste para girar. Use a roda do mouse ou +/− para aproximar. Arraste com o botão direito ou dois dedos para deslocar. “Vista de cima” e “Restaurar vista” reposicionam o instrumento.
- Em **Escalas**, escolha tônica, escala e região. A tônica aparece em dourado. A seleção inicial é a pentatônica menor de Lá entre as casas 5 e 8.
- Em **Acordes**, escolha uma das oito qualidades de acorde. As posições sugeridas têm uma nota por corda; cordas sem marcação não entram no acorde.
- Clique para personalizar qualquer seleção no modo **Livre**. Nesse modo, “Ouvir sequência” toca as posições na ordem de inclusão. Nos modos de escala e acorde, a sequência segue a altura das notas.
- **Editar posições por corda e casa** oferece controles de teclado para adicionar, ouvir e remover notas sem interagir com a cena 3D.
- “Ouvir acorde” toca todas as posições juntas como prévia harmônica. Se houver várias casas na mesma corda, essa combinação não corresponde a uma única posição tocável na guitarra.
- **Salvar estudo** permite guardar até 30 estudos neste navegador e exportar/importar um arquivo JSON. A seleção atual é salva automaticamente quando o navegador permite armazenamento local.

Afinação: E2 A2 D3 G3 B3 E4, referência A4 = 440 Hz. O som é uma síntese de corda dedilhada, não uma gravação de guitarra. As opções ♯/♭ são grafias enarmônicas simplificadas.

## Desenvolvimento

`npm install`, `npm run dev -- --port 5178`, `npm test`, `npm run build`.

A compilação gera um único HTML em `dist/index.html`, sem recursos externos. React + Three.js; materiais e geometria do braço são criados pelo código. O conceito visual está em `design/conceito.png`.

Verificação realizada: compilação e testes automatizados de afinação, intervalos, todas as escalas nas 12 tônicas, todos os acordes nas 12 tônicas, limites e validação de estudos. A verificação visual e os cliques no navegador não puderam ser executados nesta sessão: o navegador integrado não conseguiu validar a política de segurança administrativa.

## Sobre esta cópia

Exportação do código da versão 1 do site. Este repositório não altera nem republica o site hospedado e não inclui credenciais nem dados de produção.
