// Why each word of an example sentence has the form it has. Shown when she points at or taps a word.
// GRAMMAR has one line per lesson word: every word of its example sentence, in order, as word=explanation,
// separated by " | ". @name uses a shared explanation from RULES, and @name(a; b) fills in {a} and {b}.
// Run `node scripts/check-content.mjs` after editing.
const RULES = {
  the: 'Artigo: "o, a, os, as". Em inglês é sempre "the", no masculino, no feminino, no singular e no plural.',
  a: 'Artigo: "um, uma". Usa-se "a" antes de som de consoante. Antes de som de vogal seria "an", como em "an egg".',
  adj: 'Adjetivo: "{a}". Em inglês ele vem antes do substantivo e não muda no feminino nem no plural.',
  adjbe: 'Adjetivo: "{a}". Vem depois do verbo "to be" e não muda no feminino nem no plural.',
  noun: 'Substantivo no singular: "{a}".',
  plural: 'Plural de "{a}". A maioria das palavras ganha "-s" no plural.',
  mass: 'Substantivo: "{a}". Em inglês não se conta, por isso não leva "a" nem "-s".',
  is: 'Verbo "to be" (ser, estar) no presente. Usa-se "is" com he, she e it. Aqui o sujeito é "{a}". Com "I" seria "am"; com you, we e they, "are".',
  are: 'Verbo "to be" (ser, estar) no presente. Usa-se "are" com you, we e they. Aqui o sujeito é "{a}".',
  was: 'Verbo "to be" no passado: "era, foi, estava". Usa-se "was" com I, he, she e it. Com you, we e they seria "were". Aqui o sujeito é "{a}", uma só pessoa ou coisa.',
  s: 'Presente de "{a}". O sujeito é "{b}", que equivale a he, she ou it, e por isso o verbo ganha "-s".',
  simple: 'Presente de "{a}". O sujeito é "{b}", por isso o verbo fica sem "-s". Só he, she e it pedem "-s".',
  ed: 'Passado de "{a}". Os verbos regulares ganham "-ed" no passado, igual para todas as pessoas.',
  irregular: 'Passado de "{a}". É um verbo irregular: muda de forma em vez de ganhar "-ed". É igual para todas as pessoas.',
  order: 'Instrução, como "{a}" em português. Usa-se o verbo na forma simples, sem dizer o sujeito.',
  after: 'Verbo "{a}" na forma simples, porque vem depois de "{b}".',
  to: '"To" antes de um verbo forma o infinitivo, como o "-r" de "{a}".',
  subject: 'Sujeito: "{a}". Em inglês o sujeito precisa aparecer. Em português muitas vezes ele fica escondido.',
  I: 'Sujeito: "eu". Em inglês "I" é sempre maiúsculo e não pode faltar na frase.',
  my: 'Possessivo: "meu, minha, meus, minhas". Em inglês é sempre "my".',
  her: 'Possessivo: "dela". Usa-se "her" quando a dona é mulher ou fêmea. Não importa a coisa possuída.',
  his: 'Possessivo: "dele". Usa-se "his" quando o dono é homem ou macho. Não importa a coisa possuída.',
  their: 'Possessivo: "deles, delas". Usa-se "their" para mais de um dono.',
  its: 'Possessivo para animal ou coisa: "seu, sua". Não confunda com "it\'s", que quer dizer "it is".',
  of: 'Liga duas palavras, como "de" em português.',
  in: '"Em", no sentido de "dentro de".',
  on: '"Em", no sentido de "em cima de", encostado em algo.',
  with: 'Preposição: "com".',
  at: '"Em". Usa-se "at" para {a}.',
  and: 'Liga duas ideias: "e".',
  name: 'Nome próprio, por isso começa com maiúscula.',
};
const GRAMMAR = {
  // history-renaissance
  painter: 'Leonardo=@name | was=@was(Leonardo) | a=@a | painter=@noun(pintor). Em inglês a profissão leva "a": "was a painter". | and=@and | an=Artigo: "um, uma". Usa-se "an" antes de som de vogal: "an inventor". Antes de consoante seria "a". | inventor=@noun(inventor)',
  portrait: 'The=Artigo. Nomes de quadros famosos podem levar "the": "the Mona Lisa". | Mona=@name | Lisa=@name | is=@is(the Mona Lisa) | a=@a | small=@adj(pequeno) | portrait=@noun(retrato)',
  ceiling: 'Michelangelo=@name | painted=@ed(paint) | the=@the | ceiling=@noun(teto) | of=@of | a=@a | chapel=@noun(capela)',
  sculptor: 'The=@the | sculptor=@noun(escultor) | worked=@ed(work) | with=@with | white=@adj(branco) | marble=@mass(mármore)',
  merchant: 'A=@a | rich=@adj(rico) | merchant=@noun(comerciante) | paid=@irregular(pay) | for="Por". Em inglês diz-se "pay for" alguma coisa. | the=@the | painting=@noun(quadro, pintura)',
  genius: 'People="Pessoas". É o plural irregular de "person", por isso não leva "-s". | called=@ed(call) | him="Ele, o", quando recebe a ação. Vem depois do verbo. Antes do verbo seria "he". | a=@a | genius=@noun(gênio)',
  // history-1 (retired)
  king: 'The=@the | king=@noun(rei) | lived=@ed(live) | in=@in | a=@a | big=@adj(grande) | palace=@noun(palácio)',
  queen: 'Cleopatra=@name | was=@was(Cleopatra) | a=@a | famous=@adj(famosa) | queen=@noun(rainha) | of=@of | Egypt=@name',
  pyramid: 'Workers=@plural(worker) | built=@irregular(build) | the=@the | pyramid=@noun(pirâmide) | with=@with | heavy=@adj(pesadas) | stones=@plural(stone)',
  river: 'The=Artigo. Nomes de rios levam "the": the Nile, the Amazon. | Nile=@name | is=@is(the Nile) | a=@a | very="Muito". Vem antes do adjetivo e o torna mais forte: "very long". | long=@adj(longo, comprido) | river=@noun(rio)',
  gold: 'The=@the | mask=@noun(máscara) | of=@of | Tutankhamun=@name | is=@is(the mask) | made="Feita". Particípio de "make". "Is made of" quer dizer "é feito de". | of=Faz parte de "made of": "feito de". | gold=@mass(ouro)',
  tomb: 'They=@subject(eles, elas) | found=@irregular(find) | many="Muitos". Usa-se "many" com coisas que se contam, no plural. | treasures=@plural(treasure) | in=@in | the=@the | tomb=@noun(túmulo)',
  // history-2
  ship: 'The=@the | royal=@adj(real, da realeza) | family=@noun(família) | came=@irregular(come) | to="Para, a". Mostra o destino: "came to Brazil". | Brazil=@name | by="De". Usa-se "by" para dizer o meio de transporte: by ship, by car. | ship=Sem artigo, porque depois de "by" se fala do meio de transporte em geral.',
  crown: 'The=@the | crown=@noun(coroa) | of=@of | the=@the | emperor=@noun(imperador) | is=@is(the crown) | in=@in | a=@a | museum=@noun(museu)',
  independence: 'Brazil=@name | declared=@ed(declare) | its=@its | independence=@noun(independência) | from="De", no sentido de se separar: "independence from" alguém. | Portugal=@name',
  emperor: 'Pedro=@name | the=Nos nomes de reis e imperadores, diz-se "the" antes do número: Pedro the Second. | Second="Segundo". É um número de ordem: first, second, third. | was=@was(Pedro the Second) | the=@the | last=@adj(último) | emperor=@noun(imperador) | of=@of | Brazil=@name',
  century: 'Coffee=@mass(café). | was=@was(coffee) | important=@adjbe(importante) | in="Em". Usa-se "in" com séculos, anos e meses. | the=@the | nineteenth="Décimo nono". Em inglês os séculos usam número de ordem, que quase sempre termina em "-th". | century=@noun(século)',
  war: 'The=@the | war=@noun(guerra) | ended=@ed(end) | and=@and | people="Pessoas". É o plural irregular de "person", por isso não leva "-s". | went=@irregular(go) | home="Para casa". Com "go", "home" não leva "to": go home.',
  // history-3
  letter: 'He=@subject(ele) | wrote=@irregular(write) | a=@a | letter=@noun(carta) | and=@and | waited=@ed(wait) | for="Por". Mostra quanto tempo durou: "for weeks". | weeks=@plural(week)',
  candle: 'She=@subject(ela) | read=Passado de "read". A escrita não muda, mas no passado se pronuncia como "red". Sabemos que é passado porque não há "-s" depois de "she". | a=@a | book=@noun(livro) | by="À". Aqui "by the light of" quer dizer "à luz de". | the=@the | light=@noun(luz) | of=@of | a=@a | candle=@noun(vela)',
  market: 'They=@subject(eles, elas) | sold=@irregular(sell) | fruit="Frutas". Em inglês quase sempre fica no singular, mesmo falando de várias. | at=@at(um lugar onde algo acontece) | the=@the | market=@noun(mercado, feira)',
  castle: 'The=@the | castle=@noun(castelo) | has=Presente de "have". Com he, she e it, "have" vira "has". Aqui o sujeito é "the castle". | thick=@adj(grossas) | stone="De pedra". Um substantivo pode descrever outro. Ele vem antes e fica no singular. | walls=@plural(wall)',
  horse: 'He=@subject(ele) | traveled=@ed(travel) | by="A, de". Usa-se "by" para dizer o meio de transporte. | horse=Sem artigo, porque depois de "by" se fala do meio de transporte em geral. | to="Até, para". Mostra o destino. | the=@the | next=@adj(próxima, vizinha) | town=@noun(cidade pequena)',
  clothes: 'Many="Muitas". Usa-se "many" com coisas que se contam, no plural. | families=Plural de "family". Quando a palavra termina em consoante e "y", o "y" vira "-ies". | made=@irregular(make) | their=@their | clothes="Roupas". Esta palavra só existe no plural. | at=Faz parte de "at home": "em casa". | home="Casa", no sentido de lar. Em "at home" não se usa "the".',
  // series-1
  episode: 'This="Este, esta". Usa-se para uma coisa que está perto. No plural seria "these". | episode=@noun(episódio) | is=@is(this episode) | very="Muito". Vem antes do adjetivo: "very short". | short=@adjbe(curto)',
  season: 'The=@the | new=@adj(nova) | season=@noun(temporada) | starts=Presente de "start", com "-s" porque o sujeito é "the new season" (it). O presente também serve para o que já está marcado no calendário. | on="Em". Usa-se "on" com os dias da semana. | Friday="Sexta-feira". Em inglês os dias da semana começam com maiúscula.',
  character: 'My=@my | favorite=@adj(favorito) | character=@noun(personagem) | is=@is(my favorite character) | the=@the | detective=@noun(detetive)',
  screen: 'The=@the | screen=@noun(tela) | is=@is(the screen) | too="Demais". Antes do adjetivo, "too" mostra um exagero que incomoda. "Very" é só "muito". | bright=@adjbe(clara, brilhante) | at=Faz parte de "at night": "à noite". | night="Noite". Em "at night" não se usa "the".',
  couch: 'We=@subject(nós) | sit=@simple(sit; we) | on=@on | the=@the | couch=@noun(sofá) | after="Depois de". Em inglês não se acrescenta "of". | dinner="Jantar". Os nomes das refeições normalmente não levam "the".',
  remote: 'I=@I | cannot="Não consigo, não posso". É "can" com "not", escrito junto. É igual para todas as pessoas. | find=@after(encontrar; cannot) | the=@the | remote=@noun(controle remoto)',
  // series-2
  detective: 'The=@the | detective=@noun(detetive) | asks=@s(ask; the detective) | many="Muitas". Usa-se "many" com coisas que se contam, no plural. | questions=@plural(question)',
  clue: 'She=@subject(ela) | found=@irregular(find) | a=@a | clue=@noun(pista) | under="Embaixo de". Em inglês não se acrescenta "of". | the=@the | table=@noun(mesa)',
  thief: 'The=@the | thief=@noun(ladrão). O plural é irregular: "thieves". | ran=@irregular(run) | out="Para fora". "Run out of" um lugar quer dizer "sair correndo". | of=Faz parte de "out of": "para fora de". | the=@the | back=@adj(de trás, dos fundos) | door=@noun(porta)',
  secret: 'He=@subject(ele) | has=Presente de "have". Com he, she e it, "have" vira "has". | a=@a | secret=@noun(segredo) | and=@and | nobody="Ninguém". Já é negativo, por isso o verbo não leva "not". | knows=@s(know; nobody) | it="Ele", o segredo. "It" substitui uma coisa. Em português essa palavra costuma sumir, mas em inglês precisa aparecer.',
  witness: 'The=@the | witness=@noun(testemunha) | saw=@irregular(see) | a=@a | red=@adj(vermelho) | car=@noun(carro)',
  key: 'The=@the | key=@noun(chave) | opens=@s(open; the key) | the=@the | old=@adj(antiga) | box=@noun(caixa)',
  // series-3
  wedding: 'The=@the | wedding=@noun(casamento, a festa) | is=@is(the wedding) | in=@in | a=@a | small=@adj(pequena) | church=@noun(igreja)',
  neighbor: 'Her=@her | neighbor=@noun(vizinho, vizinha) | hears=@s(hear; her neighbor) | everything="Tudo". É uma palavra só e vale como singular.',
  cry: 'I=@I | always="Sempre". As palavras de frequência vêm antes do verbo: "I always cry". | cry=@simple(cry; I) | at=Faz parte de "at the end": "no final". | the=@the | end=@noun(final, fim)',
  laugh: 'His=@his | jokes=@plural(joke) | make=@simple(make; his jokes). "Make" com pessoa e verbo quer dizer "fazer alguém" rir, chorar etc. | me="Me". Usa-se "me" depois do verbo. Antes do verbo seria "I". | laugh=Verbo "rir" na forma simples. Depois de "make me" não se usa "to".',
  argue: 'The=@the | two=Número "dois, duas". Em inglês é igual no masculino e no feminino. | sisters=@plural(sister) | argue=@simple(argue; the two sisters) | about="Sobre, por causa de". "Argue about" é discutir por algo. | money=@mass(dinheiro)',
  forgive: 'She=@subject(ela) | can="Pode, consegue". É igual para todas as pessoas: nunca leva "-s". | forgive=@after(perdoar; can) | him="Ele", quando recebe a ação. Vem depois do verbo. Antes do verbo seria "he". | but=Liga duas ideias contrárias: "mas". | she=@subject(ela) | needs=@s(need; she) | time=@mass(tempo)',
  // cooking-1
  knife: 'Cut=@order(corte) | the=@the | onion=@noun(cebola) | with=@with | a=@a | sharp=@adj(afiada) | knife=@noun(faca). O plural é irregular: "knives".',
  bowl: 'Mix=@order(misture) | the=@the | eggs=@plural(egg) | in=@in | a=@a | big=@adj(grande) | bowl=@noun(tigela)',
  pan: 'Put=@order(coloque) | some="Um pouco de". Usa-se para uma quantidade que não se diz ao certo. | oil=@mass(óleo) | in=@in | the=@the | pan=@noun(frigideira)',
  oven: 'The=@the | cake=@noun(bolo) | is=@is(the cake) | in=@in | the=@the | oven=@noun(forno)',
  spoon: 'Taste=@order(prove) | the=@the | soup=@noun(sopa) | with=@with | a=@a | spoon=@noun(colher)',
  stove: 'The=@the | pot=@noun(panela) | is=@is(the pot) | on=@on | the=@the | stove=@noun(fogão)',
  // cooking-2
  garlic: 'I=@I | cook=@simple(cook; I) | rice=@mass(arroz) | with=@with | garlic=@mass(alho)',
  onion: 'The=@the | onion=@noun(cebola) | makes=@s(make; the onion) | me="Me". Usa-se "me" depois do verbo. Antes do verbo seria "I". | cry=Verbo "chorar" na forma simples. Depois de "makes me" não se usa "to".',
  flour: 'Add=@order(adicione) | two=Número "dois, duas". Em inglês é igual no masculino e no feminino. | cups=@plural(cup) | of=@of | flour=@mass(farinha). Para contar, diz-se "cups of flour".',
  butter: 'Melt=@order(derreta) | the=@the | butter=Substantivo: "manteiga". Em inglês não se conta, por isso não leva "-s". | slowly="Devagar". Vem do adjetivo "slow" com "-ly", que funciona como o nosso "-mente".',
  bean: 'We=@subject(nós) | eat=@simple(eat; we) | rice=@mass(arroz) | and=@and | beans=Plural de "bean". O feijão do prato fica sempre no plural em inglês. | every="Todo, cada". Depois de "every" a palavra fica no singular. | day=No singular, por causa de "every". Em português dizemos "todos os dias".',
  salt: 'This="Este, esta". Usa-se para uma coisa que está perto. No plural seria "these". | soup=@noun(sopa) | needs=@s(need; this soup) | more="Mais". É igual no singular e no plural. | salt=@mass(sal)',
  // cooking-3
  recipe: 'My=@my | mother=@noun(mãe) | gave=@irregular(give) | me="Me, para mim". Depois de "give" vem primeiro a pessoa e depois a coisa. | this="Este, esta". Usa-se para uma coisa que está perto. No plural seria "these". | recipe=@noun(receita)',
  chop: 'Chop=@order(pique) | the=@the | carrots=@plural(carrot) | into="Em". Usa-se "into" quando uma coisa se transforma em outra. | small=@adj(pequenos) | pieces=@plural(piece)',
  boil: 'Boil=@order(ferva) | the=@the | water=Substantivo: "água". Em inglês não se conta, por isso não leva "-s". | before="Antes de". Depois vem uma frase com sujeito: "before you add". | you="Você". Em inglês o sujeito aparece aqui, mesmo que em português ele suma. | add=@simple(add; you) | the=@the | pasta=Substantivo: "massa, macarrão". Em inglês não se conta, por isso não leva "-s".',
  stir: 'Stir=@order(mexa) | the=@the | sauce=@noun(molho) | for="Por". Mostra quanto tempo dura: "for five minutes". | five=Número "cinco". | minutes=@plural(minute)',
  bake: 'Bake=@order(asse) | the=@the | bread=Substantivo: "pão". Em inglês não se conta, por isso não leva "-s". | for="Por". Mostra quanto tempo dura: "for forty minutes". | forty=Número "quarenta". Atenção: "four" tem "u", mas "forty" não tem. | minutes=@plural(minute)',
  taste: 'Taste=@order(prove) | the=@the | food=Substantivo: "comida". Aqui não se conta, por isso não leva "-s". | before="Antes de". Depois vem uma frase com sujeito: "before you serve". | you="Você". Em inglês o sujeito aparece aqui, mesmo que em português ele suma. | serve=@simple(serve; you) | it="Ela", a comida. "It" substitui uma coisa. Em português essa palavra costuma sumir, mas em inglês precisa aparecer.',
  // cats-1
  paw: 'The=@the | cat=@noun(gato) | washes=Presente de "wash". O sujeito é "the cat" (it), por isso o verbo muda. Como termina em "sh", ganha "-es". | its=@its | paw=@noun(pata)',
  tail: 'Her=@her | tail=@noun(rabo) | is=@is(her tail) | long=@adjbe(comprido) | and=@and | black=@adjbe(preto)',
  whiskers: 'Cats=@plural(cat). Sem "the", porque se fala dos gatos em geral. | use=@simple(use; cats) | their=@their | whiskers=@plural(whisker) | to="Para". "To" com um verbo também mostra para que serve algo. | feel=Verbo "sentir" na forma simples, porque vem depois de "to". | things=@plural(thing)',
  fur: 'His=@his | fur=@mass(pelo) | is=@is(his fur) | soft=@adjbe(macio) | and=@and | warm=@adjbe(quentinho)',
  ear: 'The=@the | cat=@noun(gato) | moves=@s(move; the cat) | one=Número "um, uma". Usa-se "one" em vez de "a" para deixar claro que é só uma. | ear=@noun(orelha) | to="Para". "To" com um verbo também mostra o objetivo: "to listen". | listen=Verbo "escutar" na forma simples, porque vem depois de "to".',
  claw: 'A=@a | claw=@noun(garra) | can="Pode, consegue". É igual para todas as pessoas: nunca leva "-s". | scratch=@after(arranhar; can) | the=@the | chair=@noun(cadeira)',
  // cats-2
  nap: 'My=@my | cat=@noun(gato) | takes=@s(take; my cat). "Take a nap" quer dizer "tirar uma soneca". | a=@a | nap=@noun(soneca) | in="Em". "In the sun" quer dizer "ao sol". | the=@the | sun=@noun(sol)',
  purr: 'Cats=@plural(cat). Sem "the", porque se fala dos gatos em geral. | often="Muitas vezes". As palavras de frequência vêm antes do verbo: "cats often purr". | purr=@simple(purr; cats) | when="Quando". Liga as duas partes da frase. | they=@subject(eles). Aqui são os gatos. | are=@are(they) | happy=@adjbe(felizes)',
  stretch: 'They=@subject(eles, elas) | stretch=@simple(stretch; they) | after="Depois de". Aqui vem seguido de uma frase com sujeito: "after they sleep". | they=@subject(eles, elas) | sleep=@simple(sleep; they)',
  hide: 'The=@the | cat=@noun(gato) | likes=@s(like; the cat) | to=@to(esconder) | hide=Verbo "esconder-se" na forma simples, porque vem depois de "to". | in=@in | a=@a | box=@noun(caixa)',
  climb: 'Cats=@plural(cat). Sem "the", porque se fala dos gatos em geral. | climb=@simple(climb; cats) | trees=@plural(tree) | to="Para". "To" com um verbo também mostra o objetivo: "to feel safe". | feel=Verbo "sentir-se" na forma simples, porque vem depois de "to". Em inglês não se diz o "se". | safe=Adjetivo: "seguros". Vem depois de "feel" e não muda no plural.',
  chase: 'The=@the | kittens=@plural(kitten) | chase=@simple(chase; the kittens) | a=@a | small=@adj(pequena) | ball=@noun(bola)',
  // cats-3
  feed: 'I=@I | feed=@simple(feed; I) | the=@the | cat=@noun(gato) | at=@at(as horas) | seven=Número "sete". Para as horas não se usa "the": "at seven". | in=Faz parte de "in the morning": "de manhã". | the=@the | morning=@noun(manhã)',
  vet: 'We=@subject(nós) | take=@simple(take; we). "Take" alguém "to" um lugar quer dizer "levar". | the=@the | cat=@noun(gato) | to="A, para". Mostra o destino: "to the vet". | the=@the | vet=@noun(veterinário) | every="Todo, cada". Depois de "every" a palavra fica no singular. | year=@noun(ano)',
  brush: 'I=@I | brush=@simple(brush; I) | her=@her | fur=@mass(pelo) | on="Em". Usa-se "on" com os dias da semana. | Sundays="Domingos". Com "-s" quer dizer "todos os domingos". Os dias da semana começam com maiúscula.',
  'litter box': 'Clean=@order(limpe) | the=@the | litter="Areia para gatos". Um substantivo pode descrever outro e vem antes: "litter box". | box=@noun(caixa) | every="Todo, cada". Depois de "every" a palavra fica no singular. | day=No singular, por causa de "every". Em português dizemos "todos os dias".',
  kitten: 'The=@the | kitten=@noun(gatinho) | is=Verbo "to be" no presente, com "the kitten" (it). Em inglês a idade usa "to be", e não "have": "is eight weeks old". | eight=Número "oito". | weeks=@plural(week) | old="De idade". Depois do tempo, "old" serve para dizer a idade.',
  stray: 'She=@subject(ela) | adopted=@ed(adopt) | a=@a | stray=@adj(de rua, sem dono) | cat=@noun(gato)',
};
const bare = s => s.replace(/[^A-Za-z']/g, '');
// Returns [{ word, text }] for an example sentence, or null when there are no explanations (her own words).
function grammarOf(id) {
  return Object.hasOwn(GRAMMAR, id) ? GRAMMAR[id].split(' | ').map(part => {
    const at = part.indexOf('='), word = part.slice(0, at);
    const text = part.slice(at + 1).replace(/^@(\w+)(?:\(([^)]*)\))?\.?/, (_, name, args) => {
      const [a, b] = (args || '').split('; ');
      if (!RULES[name]) throw new Error(`${id}: no rule called @${name}`);
      return RULES[name].replaceAll('{a}', a).replaceAll('{b}', b);
    });
    return { word, text };
  }) : null;
}
if (typeof module !== 'undefined') module.exports = { GRAMMAR, grammarOf, bare };
