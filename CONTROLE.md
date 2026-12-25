# Suporte a controle (Gamepad API)

O `index.html` publicado já inclui o `controle.js` num `<script>` no fim da página. Ele foi feito fora do código-fonte (`src/`), então montar e publicar sem ele apaga o recurso.

Para juntar ao código-fonte:

1. Copie `controle.js` para `src/`.
2. No `montar.py`, coloque-o por último, depois do `jogo.js` e da inicialização (`Jogo.ligar`).
3. Monte e confira no menu o botão "Jogar no controle" e, sem controle ligado, a tela "Conecte o controle".

O arquivo cria sozinho o botão, a tela, o estilo e o desenho. Usa só o que os outros módulos expõem: `Jogo`, `Interface`, `Briga`, `RuaRifle`, `Combate`, `Objetos`, `Habilidade`, `Cachorro`, `Reforco`, `Cena`, `Ajustes`, `Vibra` e `Som`. Se algum deles mudar de nome, ajuste aqui também.
