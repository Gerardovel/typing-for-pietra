// Momo, the cat tutor. Everything the character says is in this file, so the name, tone
// and lines can be changed in one place.
//
// The app uses two things:
//   Coach.say(event, details)  returns a line as { pt } or { pt, en }
//   Coach.chats                small scripted conversations; her answers are remembered
//
// To add free AI chat later, use this file as the character sheet and put the AI call behind a
// small server. Never put an API key in this website: anyone who opens the page can read it.
const pick = list => list[Math.floor(Math.random() * list.length)];

const Coach = {
  name: 'Momo',
  lines: {
    right: ['Isso mesmo.', 'Certinho.', 'Muito bem.', 'Você lembrou. Meus bigodes até tremeram.'],
    helped: ['Certo, com uma ajudinha. Eu trago essa palavra de volta amanhã.'],
    wrong: ['Sem problema. Eu anoto essa e mostro de novo daqui a pouco.'],
    almost: ['Quase. Compare com calma e tente de novo.'],
    spoke: ['Entendi tudo o que você disse.', 'Ouvi cada palavra.'],
    spokePart: ['Entendi uma parte. Ouça mais uma vez e repita devagar.'],
    wrote: ['Gostei de ler. Guardei seu texto no progresso.'],
    meet: ['Leia e ouça cada palavra. No exemplo, passe o mouse ou toque em uma palavra e eu explico a gramática.'],
    type: ['Digite a frase sem pressa. Primeiro certo, depois rápido. Ficou em dúvida com uma palavra? Passe o mouse ou toque nela.'],
    spell: ['Ouça a palavra e escreva letra por letra.'],
    speak: ['Ouça a frase e fale em voz alta. Ninguém está olhando, só eu.'],
    write: ['Agora é você quem escreve em inglês.'],
    review: ['Estas são as palavras que eu guardei para hoje.'],
    reviewDone: ['Pronto por hoje. Eu aviso quando for hora de ver cada uma de novo.'],
  },

  say(event, d = {}) {
    if (event === 'typed') return { pt: d.acc >= 95 ? 'Patas firmes: quase nenhum erro.' : d.acc >= 85 ? 'Bom ritmo. Errar faz parte.' : 'Vá mais devagar na próxima: a velocidade vem depois da precisão.' };
    if (event === 'welcome') return this.welcome(d);
    return { pt: pick(this.lines[event]) };
  },

  // What he remembers decides what he says first: a word she missed, then words due today,
  // then something she told him, then her last lesson.
  welcome({ name, daysAway, due, hardest, memory, lastLesson }) {
    const hour = new Date().getHours();
    const hello = `${hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite'}, ${name}.${daysAway >= 4 ? ' Senti sua falta.' : ''}`;
    if (hardest) return { pt: `${hello} A palavra "${hardest.en}" escapou de você outro dia. Ela quer dizer "${hardest.pt}". Vamos tentar de novo?`, en: hardest.exEn };
    if (due) return { pt: `${hello} Guardei ${due === 1 ? 'uma palavra' : due + ' palavras'} para você rever hoje.`, en: 'Let us practice together.' };
    if (memory) return { pt: `${hello} ${memory.pt}`, en: memory.en };
    if (lastLesson) return { pt: `${hello} Da última vez vimos "${lastLesson.pt}". Suas revisões estão em dia.`, en: 'You are doing well.' };
    return { pt: `${hello} Eu sou o ${this.name}. Você pratica e eu guardo as palavras, para trazer cada uma de volta antes que você esqueça.`, en: 'Nice to meet you. I am a cat.' };
  },

  // Each option: [her answer, translation, his reply, translation, what he says another day, translation]
  chats: [
    { id: 'coffee', en: 'I smell something good. Do you drink coffee or tea?', pt: 'Sinto um cheiro bom. Você toma café ou chá?', options: [
      ['I drink coffee.', 'Eu tomo café.', 'Good choice. Coffee keeps you awake. I prefer to sleep.', 'Boa escolha. O café mantém você acordada. Eu prefiro dormir.', 'You told me you drink coffee. Is your cup ready?', 'Você me contou que toma café. Sua xícara está pronta?'],
      ['I drink tea.', 'Eu tomo chá.', 'Tea is calm and warm, like a cat.', 'Chá é calmo e quentinho, como um gato.', 'You told me you drink tea. Is your cup ready?', 'Você me contou que toma chá. Sua xícara está pronta?'],
    ] },
    { id: 'cats', en: 'I am a black cat. What cats do you like?', pt: 'Eu sou um gato preto. De que gatos você gosta?', options: [
      ['I like black cats.', 'Eu gosto de gatos pretos.', 'I knew it. You have very good taste.', 'Eu sabia. Você tem muito bom gosto.', 'I remember that you like black cats. Here I am.', 'Eu me lembro de que você gosta de gatos pretos. Aqui estou.'],
      ['I like orange cats.', 'Eu gosto de gatos laranja.', 'They are funny. They eat all my food.', 'Eles são engraçados. Comem toda a minha comida.', 'I saw an orange cat today and I thought of you.', 'Vi um gato laranja hoje e pensei em você.'],
      ['I like all cats.', 'Eu gosto de todos os gatos.', 'That is the correct answer.', 'Essa é a resposta certa.', 'I told the other cats that you like all of us.', 'Contei aos outros gatos que você gosta de todos nós.'],
    ] },
    { id: 'series', en: 'I watch TV from the couch. What do you like to watch?', pt: 'Eu vejo TV do sofá. O que você gosta de assistir?', options: [
      ['I like mysteries.', 'Eu gosto de mistérios.', 'Me too. The thief is never the cat.', 'Eu também. O ladrão nunca é o gato.', 'You like mysteries. Did you find a new clue?', 'Você gosta de mistérios. Achou uma pista nova?'],
      ['I like love stories.', 'Eu gosto de histórias de amor.', 'I always cry at the wedding.', 'Eu sempre choro no casamento.', 'You like love stories. Who is in love this week?', 'Você gosta de histórias de amor. Quem está apaixonado esta semana?'],
      ['I like comedies.', 'Eu gosto de comédias.', 'It is good to laugh every day.', 'É bom rir todos os dias.', 'You like comedies. What made you laugh this week?', 'Você gosta de comédias. O que fez você rir esta semana?'],
    ] },
    { id: 'past', en: 'Cats were special in ancient Egypt. What do you want to see in the past?', pt: 'Os gatos eram especiais no Egito Antigo. O que você quer ver no passado?', options: [
      ['I want to see Egypt.', 'Eu quero ver o Egito.', 'Say hello to my family there.', 'Mande lembranças à minha família de lá.', 'You want to see Egypt. I am still packing my bag.', 'Você quer ver o Egito. Ainda estou fazendo a mala.'],
      ['I want to see old Brazil.', 'Eu quero ver o Brasil antigo.', 'We can go by ship. I will bring fish.', 'Podemos ir de navio. Eu levo peixe.', 'You want to see old Brazil. The ship is waiting.', 'Você quer ver o Brasil antigo. O navio está esperando.'],
      ['I want to see a castle.', 'Eu quero ver um castelo.', 'Castles are cold, but they have many mice.', 'Castelos são frios, mas têm muitos ratos.', 'You want to see a castle. I found a good one.', 'Você quer ver um castelo. Achei um bom.'],
    ] },
    { id: 'cook', en: 'I am hungry. What do you like to cook?', pt: 'Estou com fome. O que você gosta de cozinhar?', options: [
      ['I like to bake cakes.', 'Eu gosto de fazer bolos.', 'I can sit next to the oven. It is warm there.', 'Eu posso ficar ao lado do forno. É quentinho lá.', 'You like to bake cakes. Is the oven hot today?', 'Você gosta de fazer bolos. O forno está quente hoje?'],
      ['I like to make soup.', 'Eu gosto de fazer sopa.', 'Soup is good on a cold day.', 'Sopa é boa em um dia frio.', 'You like to make soup. Did you add garlic?', 'Você gosta de fazer sopa. Colocou alho?'],
      ['I cook rice and beans.', 'Eu cozinho arroz e feijão.', 'A perfect dinner. Add a fish for me.', 'Um jantar perfeito. Coloque um peixe para mim.', 'You cook rice and beans. I can smell them from here.', 'Você cozinha arroz e feijão. Sinto o cheiro daqui.'],
    ] },
    { id: 'when', en: 'I sleep all day. When do you like to study?', pt: 'Eu durmo o dia todo. Quando você gosta de estudar?', options: [
      ['I study in the morning.', 'Eu estudo de manhã.', 'Wake me up when you start.', 'Me acorde quando você começar.', 'You like to study in the morning. I saved you a chair.', 'Você gosta de estudar de manhã. Guardei uma cadeira para você.'],
      ['I study at night.', 'Eu estudo à noite.', 'Cats see well at night. I can help.', 'Gatos enxergam bem à noite. Posso ajudar.', 'You like to study at night. I am awake too.', 'Você gosta de estudar à noite. Eu também estou acordado.'],
    ] },
  ],
};
