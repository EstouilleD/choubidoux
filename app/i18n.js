// Choubidoux - traduction de l'interface.
// La langue suit celle de Windows : francais si Windows est en francais, sinon anglais (texte d'origine).
// Les textes sont traduits a l'affichage, sans toucher au reste du code.
(function () {
  // Choix de la langue : 'auto' (celle de Windows), 'fr' ou 'en', memorise sur ce PC
  let PREF = 'auto';
  try { PREF = localStorage.getItem('choubi_lang') || 'auto'; } catch (e) {}
  const FR = PREF === 'fr' || (PREF === 'auto' && /^fr\b/i.test(navigator.language || ''));
  window.CHOUBI_LANG = FR ? 'fr' : 'en';

  // Selecteur de langue dans les reglages
  function addSwitcher() {
    const box = document.getElementById('settings');
    if (!box || document.getElementById('langOpts')) return;
    const first = box.querySelector('h3');
    const h = document.createElement('h3');
    h.textContent = FR ? 'Langue' : 'Language';
    const row = document.createElement('div');
    row.className = 'opts'; row.id = 'langOpts';
    [['auto', FR ? 'Auto (comme Windows)' : 'Auto (like Windows)'], ['fr', 'Français'], ['en', 'English']].forEach(([k, l]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = l; b.setAttribute('aria-pressed', String(k === PREF));
      b.addEventListener('click', () => {
        if (k === PREF) return;
        try { localStorage.setItem('choubi_lang', k); } catch (e) {}
        try { if (typeof window.save === 'function') window.save(); } catch (e) {}
        location.reload();
      });
      row.append(b);
    });
    if (first) { box.insertBefore(row, first); box.insertBefore(h, row); } else box.append(h, row);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addSwitcher);
  else addSwitcher();

  if (!FR) return;

  // ---------- objets trouves en exploration ----------
  const ITEM = {
    'shiny pebble': ['un', 'caillou brillant'], 'little flower': ['une', 'petite fleur'],
    'soft feather': ['une', 'plume toute douce'], 'seashell': ['un', 'coquillage'],
    'acorn': ['un', 'gland'], 'heart-shaped leaf': ['une', 'feuille en forme de cœur'],
    'tiny crystal': ['un', 'minuscule cristal'], 'spotted mushroom': ['un', 'champignon à pois'],
    'lost button': ['un', 'bouton perdu']
  };
  const item = n => ITEM[n] ? ITEM[n][1] : n;
  const itemA = n => ITEM[n] ? ITEM[n][0] + ' ' + ITEM[n][1] : n;
  const VARS = { Rainbow: 'Arc-en-ciel', Glowing: 'Lumineux', Starry: 'Étoilé', Pearl: 'Nacré' };
  const VARS_LOW = { rainbow: 'arc-en-ciel', glowing: 'lumineux', starry: 'étoilé', pearl: 'nacré' };
  const PERSO = { curious: 'curieux', cuddly: 'câlin', cheeky: 'espiègle', dreamy: 'rêveur' };
  const GROW = { 'tiny': 'tout petit', 'fluffy': 'tout doux', 'super fluffy': 'super doux' };
  const NEED = { Tummy: 'Ventre', Energy: 'Énergie', Mood: 'Humeur', Clean: 'Propreté' };
  const VDESC = {
    'a rare rainbow fluffy, every strand a different colour': 'un fluffy arc-en-ciel très rare, chaque poil d\'une couleur différente',
    'a rare glowing fluffy that softly lights up the dark': 'un fluffy lumineux très rare, qui éclaire doucement la nuit',
    'a rare starry fluffy, deep blue fur sprinkled with tiny stars': 'un fluffy étoilé très rare, au pelage bleu nuit parsemé de petites étoiles',
    'a rare pearl fluffy whose fur shimmers through every colour': 'un fluffy nacré très rare, dont le pelage chatoie de toutes les couleurs'
  };

  // ---------- textes exacts ----------
  const D = {
    // titres, boutons, interface
    'Proto, a fluffy friend': 'Choubidoux',
    'Feed': 'Nourrir', 'Play': 'Jouer', 'Dance': 'Danser', 'Bath': 'Bain', 'Sleep': 'Dodo', 'Wake up': 'Réveiller',
    'Journal': 'Journal', 'Conversation': 'Conversation', 'Reminders': 'Rappels', 'Lists': 'Listes',
    'Say something…': 'Dis quelque chose…', 'Say it': 'Envoyer', 'Say something to everyone…': 'Dis quelque chose à tout le monde…',
    'Close': 'Fermer', 'Cancel': 'Annuler', 'Copy': 'Copier', 'Copied!': 'Copié !', 'Select it': 'Sélectionne-le',
    'Done': 'Terminé', 'Open': 'Ouvrir', 'Invite': 'Inviter', 'Menu': 'Menu', 'Talk': 'Parler', 'History': 'Historique',
    'Remove': 'Supprimer', 'Forget': 'Oublier', 'Skip': 'Passer', 'Next': 'Suivant', 'Got it!': 'Compris !', 'All': 'Tous',
    'Room': 'Chambre', 'Treasures': 'Trésors', 'Self-care': 'Autonomie', 'Self-care mode': 'Mode autonomie',
    'Decorate': 'Décorer', 'Decorate the room': 'Décorer la chambre', 'Wall': 'Mur', 'Floor': 'Sol', 'Rug': 'Tapis', 'Furniture': 'Meubles',
    'Friends': 'Amis', 'Friends: visits and gifts': 'Amis : visites et cadeaux', 'Settings and privacy': 'Réglages et confidentialité',
    'Background': 'Fond', 'Time of day': 'Moment de la journée', 'Window view': 'Vue par la fenêtre', 'Seasonal decor': 'Décor de saison',
    'Taking a break? They look after themselves for a while.': 'Tu fais une pause ? Ils s\'occupent d\'eux-mêmes un moment.',
    'What they remember about you': 'Ce dont ils se souviennent sur toi',
    'Show the tutorial again': 'Revoir le tutoriel', 'Desktop app': 'Sur le bureau', 'Your data': 'Tes données',
    'Delete all data': 'Supprimer toutes les données', 'Yes, delete everything': 'Oui, tout supprimer',
    'Sure? All your fluffies, messages, reminders and memories will be gone for good.': 'Tu es sûr·e ? Tous tes fluffies, messages, rappels et souvenirs disparaîtront pour de bon.',
    'Stored: your fluffies, your last 40 messages with each, reminders and the memories above, in your personal space that only you can see. Each message is sent to Claude so it can answer; this page uses it for nothing else.': 'Ce qui est enregistré : tes fluffies, tes 40 derniers messages avec chacun, tes rappels et les souvenirs ci-dessus. Chaque message est envoyé à l\'IA pour qu\'elle puisse répondre, et il ne sert à rien d\'autre.',
    "Please don't share sensitive details (health, passwords, bank details, address). They refuse to remember that kind of thing.": 'Évite de partager des informations sensibles (santé, mots de passe, coordonnées bancaires, adresse). Tes fluffies refusent de retenir ce genre de choses.',
    'Need real help?': 'Besoin d\'une vraie aide ?',
    'Emergency: 112 in the EU, or your local emergency number': 'Urgence : 112 dans l\'UE, ou le numéro d\'urgence de ton pays',
    'In France: 3114 suicide prevention (free, 24/7) · 3919 violence against women · 119 child in danger · 3133 abuse of an adult · 114 by text for deaf people': 'En France : 3114 prévention du suicide (gratuit, 24 h/24) · 3919 violences faites aux femmes · 119 enfance en danger · 3133 maltraitance d\'un adulte · 114 par SMS pour les personnes sourdes',
    'Your fluffies are an AI: they can get things wrong and are not a replacement for people or professionals.': 'Tes fluffies sont une IA : ils peuvent se tromper et ne remplacent ni les gens ni les professionnels.',
    'Your fluffies. Rub them to pet them, tap to choose one.': 'Tes fluffies. Frotte-les pour les caresser, touche-en un pour le choisir.',
    'Window: tap to switch day and night': 'Fenêtre : touche pour passer du jour à la nuit',
    'Ask a fluffy: "add milk and eggs to my shopping list". Tick items as you go.': 'Demande à un fluffy : « ajoute du lait et des œufs à ma liste de courses ». Coche au fur et à mesure.',
    'Ask a fluffy: "remind me to water the plants tomorrow at 6pm". It tells you here while the page is open.': 'Demande à un fluffy : « rappelle-moi d\'arroser les plantes demain à 18 h ». Une notification s\'affichera à l\'heure dite.',
    'Install this app on your computer from the Claude desktop app: open it there and choose "Install as app" in its menu.': 'Le mode bureau est disponible dans l\'app.',
    'Drag furniture to move it. Tap it to remove it.': 'Fais glisser un meuble pour le déplacer. Touche-le pour l\'enlever.',
    'Tap a piece to add it, then drag it where you like. Tap a placed piece to remove it.': 'Touche un meuble pour l\'ajouter, puis fais-le glisser où tu veux. Touche un meuble posé pour l\'enlever.',
    'Pick a style and a colour.': 'Choisis un style et une couleur.', 'The room is full!': 'La chambre est pleine !',
    'Wall colour': 'Couleur du mur', 'Floor colour': 'Couleur du sol', 'Rug colour': 'Couleur du tapis',
    // eclosion
    'Pick a colour': 'Choisis une couleur', 'A new egg!': 'Un nouvel œuf !',
    'Your egg will hatch a fluffy friend in this colour. Some eggs hide a rare surprise.': 'Ton œuf donnera un fluffy de cette couleur. Certains œufs cachent une surprise rare.',
    "I'm 18 or older and I understand my fluffy friends are an AI, not people.": 'J\'ai 18 ans ou plus et je comprends que mes fluffies sont une IA, pas des personnes.',
    'Get my egg': 'Recevoir mon œuf', 'Not now': 'Pas maintenant', 'It hatched!': 'Il a éclos !',
    'What will you call it?': 'Comment vas-tu l\'appeler ?', "That's its name": 'C\'est son nom',
    'A tiny fluffy friend is on its way.': 'Un petit fluffy est en route.', '+ New egg': '+ Nouvel œuf',
    'A warm little egg': 'Un petit œuf tout chaud', 'Tap the egg to help it out.': 'Touche l\'œuf pour l\'aider à sortir.',
    'Rub it and say kind things. It hatches when it feels loved.': 'Frotte-le et dis-lui des mots doux. Il éclot quand il se sent aimé.',
    'Talk to your egg…': 'Parle à ton œuf…', 'Talking to the egg': 'Tu parles à l\'œuf',
    'Talk to your egg: it can hear you.': 'Parle à ton œuf : il t\'entend.', 'Your conversation will show up here.': 'Votre conversation s\'affichera ici.',
    "You're talking to the egg 🥚": 'Tu parles à l\'œuf 🥚',
    'Out exploring · tap its name above to call it back': 'Parti explorer · touche son nom en haut pour le rappeler',
    'Away · call': 'Absent · appeler', 'Visiting': 'En visite', 'Journal · ': 'Journal · ',
    // aide
    'You are not alone. People can help right now:': 'Tu n\'es pas seul·e. Des personnes peuvent t\'aider tout de suite :',
    'Outside France, call your local emergency number.': 'Hors de France, appelle le numéro d\'urgence de ton pays.',
    // amis
    'Your nickname': 'Ton pseudo', 'A friend': 'Un ami', 'Your visit code': 'Ton code de visite',
    'Give this code to a friend: they can invite your fluffies to visit their room.': 'Donne ce code à un ami : il pourra inviter tes fluffies dans sa chambre.',
    "Invite a friend's fluffies": 'Inviter les fluffies d\'un ami', 'Their code': 'Son code', 'Hearts received': 'Cœurs reçus',
    'No hearts yet. When your fluffies visit friends, they can send some back.': 'Pas encore de cœurs. Quand tes fluffies rendent visite à des amis, ils peuvent en recevoir.',
    'Give a treasure': 'Offrir un trésor', 'Pick a treasure from your shelf. You get a gift code to send; it leaves your shelf.': 'Choisis un trésor sur ton étagère. Tu reçois un code cadeau à envoyer ; le trésor quitte ton étagère.',
    'Open a gift': 'Ouvrir un cadeau', 'Gift code': 'Code cadeau',
    "Friends see your nickname and your fluffies' names and looks, nothing else. There is no free chat between players.": 'Tes amis voient ton pseudo, les noms et l\'apparence de tes fluffies, rien d\'autre. Il n\'y a pas de discussion libre entre joueurs.',
    'Visits and gifts work between people who have this app shared with them as Contributor.': 'Les visites et les cadeaux arriveront dans une prochaine version.',
    'Friends need the app opened on claude.ai, signed in.': 'Les amis arrivent dans une prochaine version.',
    'Gifts need the app opened on claude.ai, signed in.': 'Les cadeaux arrivent dans une prochaine version.',
    "That's your own code!": 'C\'est ton propre code !', 'Their room is empty for now.': 'Sa chambre est vide pour l\'instant.',
    'No one has that code. Check it and try again.': 'Personne n\'a ce code. Vérifie-le et réessaie.',
    "Couldn't reach your friend's room. Try again in a moment.": 'Impossible de joindre la chambre de ton ami. Réessaie dans un moment.',
    'You already opened this gift.': 'Tu as déjà ouvert ce cadeau.', 'No gift with that code. Check it and try again.': 'Aucun cadeau avec ce code. Vérifie-le et réessaie.',
    "Couldn't open it right now. Try again in a moment.": 'Impossible de l\'ouvrir pour l\'instant. Réessaie dans un moment.',
    "Couldn't save. Ask the app's owner to share it with you as Contributor.": 'Impossible d\'enregistrer pour l\'instant.',
    'Your shelf is empty. Your fluffies find treasures when they go exploring.': 'Ton étagère est vide. Tes fluffies trouvent des trésors quand ils partent explorer.',
    '♥ Heart': '♥ Cœur', 'Wave': 'Coucou', 'Bravo': 'Bravo',
    // listes, rappels
    'No lists yet. Tell a fluffy: "start a shopping list: milk, bread".': 'Pas encore de liste. Dis à un fluffy : « commence une liste de courses : lait, pain ».',
    'No reminders yet.': 'Pas encore de rappel.', 'Nothing yet.': 'Rien pour l\'instant.', 'Empty': 'Vide',
    'Clear ✓': 'Effacer ✓', 'Remove ticked items': 'Enlever les éléments cochés', 'Delete list': 'Supprimer la liste',
    'Lists & reminders': 'Listes et rappels', '⏰ Reminders': '⏰ Rappels', 'Treasures will go here': 'Les trésors iront ici',
    'Nothing yet. When a fluffy goes exploring, it brings something back for you.': 'Rien pour l\'instant. Quand un fluffy part explorer, il te rapporte quelque chose.',
    // bureau
    'Let your fluffies live on your desktop, over your other windows.': 'Laisse tes fluffies vivre sur ton bureau, par-dessus tes autres fenêtres.',
    'On my desktop': 'Sur mon bureau',
    'Your Choubidoux': 'Tes Choubidoux', 'Say goodbye': 'Dire au revoir',
    'A fluffy you say goodbye to goes off to live its life in the big meadow. It makes room for a new egg.': 'Un Choubidoux à qui tu dis au revoir part vivre sa vie dans la grande prairie. Ça fait de la place pour un nouvel œuf.',
    "Thank you for everything… I'm off to live big adventures! 💛": 'Merci pour tout… je pars vivre de grandes aventures ! 💛',
    "I'll keep all our memories. Goodbye!": 'Je garderai tous nos souvenirs. Au revoir !', 'Hatch your egg first!': 'Fais d\'abord éclore ton œuf !', 'Corner widget': 'Widget dans le coin', 'Back to the room': 'Retour à la chambre',
    'Tray icon, notifications and shortcut': 'Icône, notifications et raccourci', 'Black background? Try fix': 'Fond noir ? Essayer de corriger',
    'Open straight on my desktop': 'Ouvrir directement sur mon bureau', 'Show their needs on the desktop': 'Afficher leurs besoins sur le bureau',
    'They stay behind your work windows. Alt+Shift+F brings them to the front.': 'Ils restent derrière tes fenêtres de travail. Alt+Maj+F les fait passer devant.',
    'All set!': 'C\'est prêt !', 'Allow the floating window to use this mode.': 'Autorise la fenêtre flottante pour utiliser ce mode.',
    'Close the app and open it again to switch modes.': 'Ferme l\'app et rouvre-la pour changer de mode.',
    'They look after themselves: snacks, grooming, playing together.': 'Ils s\'occupent d\'eux-mêmes : goûters, toilette, jeux ensemble.',
    'Off': 'Désactivé', '1 day': '1 jour', '3 days': '3 jours', '1 week': '1 semaine', "Until I'm back": 'Jusqu\'à mon retour',
    'Auto': 'Auto', 'Day': 'Jour', 'Night': 'Nuit', 'Meadow': 'Prairie', 'Sea': 'Mer', 'Mountains': 'Montagnes', 'City': 'Ville',
    'Halloween': 'Halloween', 'Christmas': 'Noël', 'Valentine': 'Saint-Valentin',
    'Cloud': 'Nuage', 'Rose': 'Rose', 'Mint': 'Menthe', 'Sky': 'Ciel', 'Butter': 'Beurre',
    'Plain': 'Uni', 'Stripes': 'Rayures', 'Dots': 'Pois', 'Stars': 'Étoiles', 'Wood': 'Bois', 'Tiles': 'Carrelage',
    'Oval': 'Ovale', 'Round': 'Rond', 'None': 'Aucun',
    'Cushion bed': 'Coussin-lit', 'Plant': 'Plante', 'Lamp': 'Lampe', 'Toy box': 'Coffre à jouets', 'Pouf': 'Pouf', 'Picture': 'Tableau',
    'Strawberry': 'Fraise', 'Cupcake': 'Cupcake', 'Carrot': 'Carotte', 'Blueberries': 'Myrtilles', 'Cookie': 'Cookie', 'Apple': 'Pomme',
    'Sunny': 'Soleil', 'Peach': 'Pêche', 'Cotton': 'Coton', 'Coral': 'Corail', 'Lilac': 'Lilas',
    'Tummy': 'Ventre', 'Energy': 'Énergie', 'Mood': 'Humeur', 'Clean': 'Propreté',
    'exploring': 'en exploration', '📣 Call back': '📣 Rappeler', 'Call back': 'Rappeler', 'zzz': 'zzz',
    // tutoriel
    'Your very own egg': 'Ton œuf à toi', 'Rub it gently with your finger or mouse to keep it warm.': 'Frotte-le doucement avec ta souris pour le garder au chaud.',
    'Talk to it': 'Parle-lui', 'Say kind things here. The more love it feels, the sooner it hatches. It will even remember what you told it!': 'Dis-lui des mots doux ici. Plus il se sent aimé, plus vite il éclot. Il se souviendra même de ce que tu lui as dit !',
    'Help it out': 'Aide-le à sortir', 'When the shell cracks, tap the egg to help your friend come out.': 'Quand la coquille se fend, touche l\'œuf pour aider ton ami à sortir.',
    'Rub it with your finger to pet it. Its fur follows your hand.': 'Frotte-le pour le caresser. Sa fourrure suit ta main.',
    'Call it over': 'Appelle-le', 'Tap anywhere on the floor and it comes to that spot, near or far.': 'Touche le sol n\'importe où et il vient à cet endroit, près ou loin.',
    'Its needs': 'Ses besoins', 'Tummy, energy, mood and clean. It naps, grooms and plays by itself, but feeding is up to you!': 'Ventre, énergie, humeur et propreté. Il fait la sieste, sa toilette et joue tout seul, mais c\'est toi qui le nourris !',
    'Things to do together': 'À faire ensemble', 'Feed it, play games, dance, give it a bath or tuck it in. Or just watch it live its life.': 'Nourris-le, joue, danse, donne-lui un bain ou borde-le. Ou regarde-le simplement vivre sa vie.',
    "Ask how it's doing, tell it about your day, or ask it to remind you of something.": 'Demande-lui comment il va, raconte-lui ta journée, ou demande-lui de te rappeler quelque chose.',
    'Day and night': 'Jour et nuit', 'Tap the window to switch. Change the view and seasonal decor in the settings.': 'Touche la fenêtre pour changer. La vue et le décor de saison se règlent dans les réglages.',
    'More friends': 'Plus d\'amis', 'PULL!': 'PULL !', 'Launch and aim': 'Lance et vise', 'Ready? Launch me!': 'Prêt·e ? Lance-moi !', 'Aim well!': 'Vise bien !', "You'll never catch me!": 'Tu ne m\'auras jamais !', 'Missed me!': 'Raté !', 'Too fast for you!': 'Trop rapide pour toi !', 'Nyeh nyeh!': 'Nananère !', 'Ouch! Hahaha!': 'Aïe ! Hahaha !', 'You got me! Hihihi!': 'Touché ! Hihihi !', 'Hey! My fur! Hahaha!': 'Hé ! Mes poils ! Hahaha !', 'Bullseye! Haha!': 'En plein dans le mille ! Haha !', 'Wow, sharpshooter! Again?': 'Waouh, 5 sur 5 ! On recommence ?', 'You got me good! Hahaha!': 'Tu m\'as bien eu ! Hahaha !', "Hehe, I'm too quick for you!": 'Hihi, je suis trop rapide pour toi !', 'Ha! Not even once!': 'Ha ! Pas une seule fois !', 'Wheeeee!': 'Youhouuuu !', 'Yahoooo!': 'Yahouuu !', 'I can fly!': 'Je vole !', 'Whoa!': 'Waouh !', "Whoa, I'm dizzy!": 'Oh là là, j\'ai la tête qui tourne !', 'That was amazing!': 'C\'était génial !', 'Hihi, my fur is all messy!': 'Hihi, mes poils sont tout ébouriffés !', 'Come play with us!': 'Viens jouer avec nous !', 'Nice view from up here!': 'Quelle vue d\'ici !', 'My own little tower!': 'Ma petite tour à moi !', 'Comfy spot!': 'Bien installé !', "I'm the king of the desktop!": 'Je suis le roi du bureau !', 'Hop!': 'Hop !', 'Back down!': 'Je redescends !', 'Ouch! An icon!': 'Aïe ! Une icône !', 'Oops, a file!': 'Oups, un fichier !', 'Bonk!': 'Bonk !', 'Who put that there?': 'Qui a mis ça là ?', 'Your places': 'Tes places', 'Your fluffy family is full': 'Ta famille de choubidoux est au complet', 'To adopt one more fluffy, you need an extra egg. Eggs will soon be in the shop, and Choubidoux+ members get their 2nd fluffy for free. Got a gift code? Enter it in Settings, My account.': 'Pour adopter un choubidoux de plus, il te faut un œuf supplémentaire. Les œufs arrivent bientôt dans la boutique, et avec Choubidoux+ le 2e choubidoux est offert. Tu as un code cadeau ? Saisis-le dans Réglages, Mon compte.', 'Oh wow! A rare egg! What will you call it?': 'Oh wow ! Un œuf rare ! Comment vas-tu l\'appeler ?',
    'Self-care mode': 'Mode autonomie', 'Busy? Switch on self-care in the settings: your fluffies feed, groom, play and nap by themselves, and keep every gauge above half.': 'Occupé·e ? Active l\'autonomie dans les réglages : tes choubidoux mangent, font leur toilette, jouent et font la sieste tout seuls, et gardent toutes leurs jauges au-dessus de la moitié.',
    'Daily chats': 'Messages du jour', 'You get a number of chat messages each day, and they reload every morning. Lists and reminders never count.': 'Tu as un nombre de messages pour papoter chaque jour, et ils se rechargent tous les matins. Les listes et les rappels ne comptent jamais.',
    'On your desktop': 'Sur ton bureau', 'This button lets your fluffies roam over your desktop while you work. You can find them in the tray icon near the clock.': 'Ce bouton laisse tes choubidoux se balader sur ton bureau pendant que tu travailles. Tu les retrouves dans la petite icône près de l\'horloge.',
    'Carry them around': 'Transporte-les', 'On the desktop, double-click a fluffy to pick it up, then click to drop it. Right-click it to chat.': 'Sur le bureau, double-clique sur un choubidoux pour l\'attraper, puis clique pour le lâcher. Clic droit pour discuter avec lui.',
    'Settings': 'Réglages', 'Language, Do not disturb, self-care, and My account: add your email to find your fluffies on another computer.': 'Langue, Ne pas déranger, autonomie, et Mon compte : ajoute ton e-mail pour retrouver tes choubidoux sur un autre ordinateur.',
    "What's new!": 'Du nouveau !', 'A few new things since last time. It only takes a moment.': 'Quelques nouveautés depuis la dernière fois. Ça ne prend qu\'un instant.', 'Adopt another egg here whenever you like. Some eggs hide rare surprises!': 'Adopte un autre œuf ici quand tu veux. Certains œufs cachent des surprises rares !',
    // messages systeme
    "It's catching its breath. Try again in a moment.": 'Il reprend son souffle. Réessaie dans un moment.',
    'Still thinking about your last message…': 'Je réfléchis encore à ton dernier message…',
    'Nobody to talk to right now (pick a fluffy above).': 'Personne à qui parler pour l\'instant (choisis un fluffy en haut).',
    "I can't talk right now… (no connection to Claude)": 'Je ne peux pas parler pour l\'instant… (pas de connexion)',
    'No connection to Claude in this window. Close and reopen the app.': 'Pas de connexion à l\'IA. Ferme et rouvre l\'app.',
    'No connection to Claude in this window yet. Close the app and open it again.': 'Pas de connexion à l\'IA. Ferme l\'app et rouvre-la.',
    "Its voice isn't available here right now (no connection to Claude in this window). Try again in a moment, or open the app on claude.ai.": 'Sa voix n\'est pas disponible pour l\'instant (pas de connexion à l\'IA). Réessaie dans un moment.',
    "No answer came back within 30 seconds. If it's the first chat, a permission window may be hidden: open the room and say hi there once.": 'Pas de réponse en 30 secondes. Vérifie ta connexion internet et réessaie.',
    'Sending…': 'Envoi…',
    // repliques des fluffies
    'Sweet and juicy!': 'Sucré et juteux !', 'A cupcake! Best day ever.': 'Un cupcake ! Meilleur jour de ma vie.',
    'Crunchy! Good for my fur.': 'Croquant ! Bon pour ma fourrure.', 'Tiny and blue, like magic.': 'Toutes petites et bleues, comme par magie.',
    'Cookie! Crumbs everywhere.': 'Un cookie ! Des miettes partout.', 'Crisp! Mmh.': 'Croquante ! Miam.',
    "Tag! You're it!": 'Touché ! C\'est toi le chat !', 'Hey! Come back here!': 'Hé ! Reviens ici !', 'Wanna roll around?': 'On fait des roulades ?',
    'Roll roll roll!': 'Roule, roule, roule !', 'Bet I can bounce higher!': 'Je parie que je rebondis plus haut !', 'No way, watch me!': 'Même pas vrai, regarde-moi !',
    "Let's play hide and seek!": 'On joue à cache-cache !', 'I see your fur sticking out!': 'Je vois ta fourrure qui dépasse !',
    'Bored… play with me?': 'Je m\'ennuie… tu joues avec moi ?', 'Yes! Fluff fight!': 'Ouiii ! Bataille de fourrure !',
    'Race you to the rug!': 'Le premier au tapis !', 'Wait for meee!': 'Attends-moiii !',
    'Good morning! I slept SO well.': 'Bonjour ! J\'ai TROP bien dormi.', 'What a nap!': 'Quelle sieste !', 'Fully charged!': 'Batteries rechargées !',
    'Here I am!': 'Me voilà !', 'Dance break!': 'Pause danse !', 'Feeling groovy!': 'J\'ai le rythme !', 'Dance with me!': 'Danse avec moi !',
    'Wiggle wiggle!': 'Gigote, gigote !', 'Side hops!': 'Petits sauts de côté !', 'Squishy squash!': 'Écrase, écrabouille !', 'Oof! Hahaha!': 'Ouf ! Hahaha !', 'Hey! Hihihi!': 'Hé ! Hihihi !', 'Squish! Hahaha!': 'Écrabouillé ! Hahaha !', 'Pancake mode! Haha!': 'Mode crêpe ! Haha !', 'Hahaha! Sorry!': 'Hahaha ! Pardon !', 'Oops! Hihihi!': 'Oups ! Hihihi !', 'Soft landing! Haha!': 'Atterrissage tout doux ! Haha !', 'Boing! Hahaha!': 'Boing ! Hahaha !', 'Twirl and pose!': 'Pirouette et pose !',
    'That was fun!': 'C\'était trop bien !', 'Again! Again!': 'Encore ! Encore !', 'I have moves!': 'J\'ai du style !',
    "Everybody, let's play!": 'Tout le monde, on joue !', 'Best game ever!': 'Le meilleur jeu du monde !', 'Over here!': 'Par ici !',
    'Pass it!': 'Passe-la !', 'Nice kick!': 'Joli tir !', 'Ball time!': 'C\'est l\'heure du ballon !',
    'Ready? Here it comes!': 'Prêt ? Attention, elle arrive !', 'Hehe, my turn next!': 'Hihi, à mon tour !', "Can't catch me!": 'Tu m\'attraperas pas !', 'Too slow!': 'Trop lent !',
    'Grooming time!': 'C\'est l\'heure de la toilette !', 'Fluff, fluff, fluff.': 'Frotti, frotta.', 'Gotta stay soft.': 'Faut rester tout doux.',
    'Yawn… nap time.': 'Bâille… c\'est l\'heure de la sieste.', 'Just a little nap…': 'Juste une petite sieste…', 'My comfy bed!': 'Mon lit tout douillet !',
    'Yawn… bed time.': 'Bâille… c\'est l\'heure du dodo.', 'Self-care time is over. We missed you!': 'Fini l\'autonomie. Tu nous as manqué !',
    'My tummy is rumbling…': 'Mon ventre gargouille…', 'Snack, please?': 'Un petit goûter, s\'il te plaît ?',
    'A new friend?': 'Un nouvel ami ?', "Ooh, it's warm!": 'Oh, il est tout chaud !', 'Can I see?': 'Je peux voir ?',
    '*this egg sparkles a little…*': '*cet œuf scintille un peu…*', '*a quiet, cosy silence*': '*un silence doux et paisible*',
    '*the shell feels a bit warmer*': '*la coquille semble un peu plus chaude*', '*tap tap from inside*': '*toc toc de l\'intérieur*',
    '*a tiny hum*': '*un tout petit fredonnement*', '*wiggle wiggle*': '*gigote gigote*', '*something fluffy moves in there*': '*quelque chose de tout doux bouge là-dedans*',
    'Almost… keep going!': 'Presque… continue !', "*crrrack!* It's cracking! Tap to help it out!": '*craaac !* Il se fend ! Touche-le pour l\'aider à sortir !',
    '*the egg shivers*': '*l\'œuf frissonne*', '*it goes very still*': '*il ne bouge plus du tout*', '*it wants cuddles first*': '*il veut des câlins d\'abord*',
    '*rub me… talk to me…*': '*frotte-moi… parle-moi…*', '*not yet!*': '*pas encore !*', '*a little fluffy bit pokes out*': '*un petit bout tout doux dépasse*',
    '*crack crack!*': '*crac crac !*', 'Almost out!': 'Presque sorti !', '*push… push…*': '*pousse… pousse…*',
    '*it wiggles at your voice… now tap to help it out!*': '*il gigote en entendant ta voix… touche-le pour l\'aider à sortir !*',
    'Where are we going?': 'On va où ?', 'Hehe, that tickles!': 'Hihi, ça chatouille !', 'Ooh, right there.': 'Oh, juste là.',
    'So soft, so happy.': 'Tout doux, tout content.', 'Nice spot!': 'Bon endroit !', 'Hop hop!': 'Hop hop !',
    'Zzz… (shh, sleeping)': 'Zzz… (chut, il dort)', 'Rub me, rub me!': 'Frotte-moi, frotte-moi !', 'Hello you.': 'Coucou toi.',
    "I'm full… one more bite and I pop!": 'J\'ai trop mangé… encore une bouchée et j\'explose !', 'Self-serve snack. Yum!': 'Goûter en libre-service. Miam !',
    'I can do it myself!': 'Je peux le faire tout seul !', 'Snack time, all by myself.': 'L\'heure du goûter, tout seul comme un grand.',
    'Squeaky clean and extra fluffy!': 'Tout propre et super doux !', "But I'm not sleepy yet!": 'Mais j\'ai pas encore sommeil !',
    "Nap? I'm full of energy!": 'La sieste ? J\'ai plein d\'énergie !', 'Five more games first!': 'Encore cinq parties d\'abord !',
    'Mmh… five more minutes…': 'Mmh… encore cinq minutes…', 'Hello again!': 'Re-coucou !', 'Okay… bedtime.': 'D\'accord… au dodo.',
    'Night night!': 'Bonne nuit !', 'Everyone is asleep…': 'Tout le monde dort…', 'Play time, everyone!': 'C\'est l\'heure de jouer, tout le monde !',
    'Dance party!': 'Fête dansante !', 'Watch my moves!': 'Regarde mes pas de danse !', 'Too sleepy to play…': 'Trop fatigué pour jouer…',
    'Everyone! Catch the stars!': 'Tout le monde ! Attrapez les étoiles !', 'Catch the stars with me!': 'Attrape les étoiles avec moi !',
    'Too sleepy to dance…': 'Trop fatigué pour danser…', 'Dance party! Everyone!': 'Fête dansante ! Tout le monde !', 'Music, please!': 'Musique, s\'il te plaît !',
    'Dance time!': 'C\'est l\'heure de danser !', 'Mmmh, best hug ever.': 'Mmmh, le meilleur câlin du monde.', 'I love cuddles.': 'J\'adore les câlins.',
    "Yay, you're back!": 'Youpi, tu es revenu·e !', 'We missed you!': 'Tu nous as manqué !', "Don't worry, we've got this!": 'Ne t\'inquiète pas, on gère !',
    'Self-serve snacks? Best day ever.': 'Des goûters en libre-service ? Meilleur jour de ma vie.', "We'll look after each other!": 'On va prendre soin les uns des autres !',
    "I'm off exploring!": 'Je pars explorer !', 'Back soon!': 'À tout à l\'heure !', 'Adventure time!': 'C\'est l\'heure de l\'aventure !',
    "I'm here! I heard you!": 'Je suis là ! Je t\'ai entendu !', 'Coming, coming!': 'J\'arrive, j\'arrive !', 'You called?': 'Tu m\'as appelé ?',
    'Ooh, the stars!': 'Oh, les étoiles !', 'Night time…': 'C\'est la nuit…', 'So cosy.': 'Tout douillet.',
    'Good morning, sunshine!': 'Bonjour, rayon de soleil !', 'Daylight!': 'Il fait jour !', 'Hello sun!': 'Bonjour soleil !',
    'The room is full of guests!': 'La chambre est pleine d\'invités !', 'Knock knock! Can I play?': 'Toc toc ! Je peux jouer ?',
    'Ooh, what a cosy room!': 'Oh, quelle chambre douillette !', 'A visitor!': 'Un visiteur !', 'Wanna play ball?': 'On joue au ballon ?',
    'Thanks for having me! Bye!': 'Merci de m\'avoir accueilli ! Au revoir !', 'Time to go home. Bye bye!': 'Je rentre chez moi. Au revoir !',
    'Aww, thank you!': 'Oh, merci !', 'Yay!': 'Youpi !', 'Hi! Here I am!': 'Coucou ! Me voilà !', 'Peekaboo!': 'Coucou, me voilà !',
    'Yes?': 'Oui ?', 'Me?': 'Moi ?', 'Hi!': 'Coucou !', "We're listening!": 'On t\'écoute !', 'Huh?': 'Hein ?',
    'I found a shiny pebble!': 'J\'ai trouvé un caillou brillant !', 'I chased a butterfly. It won.': 'J\'ai couru après un papillon. Il a gagné.',
    'I napped under a big leaf.': 'J\'ai fait la sieste sous une grande feuille.', 'I made friends with a snail!': 'Je me suis fait un ami escargot !',
    'I rolled down a little hill. Twice.': 'J\'ai dévalé une petite colline en roulant. Deux fois.', 'I saw a cloud shaped like you!': 'J\'ai vu un nuage qui te ressemblait !'
  };

  // ---------- textes avec une partie variable ----------
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  function careFr(a) {
    if (a === "until you're back") return 'jusqu\'à ton retour';
    const m = a.match(/^until (.+)$/); return m ? 'jusqu\'à ' + m[1] : a;
  }
  function agoFr(a) {
    if (a === 'just now') return 'à l\'instant';
    let m = a.match(/^(\d+) min ago$/); if (m) return 'il y a ' + m[1] + ' min';
    m = a.match(/^(\d+) ?h ago$/); if (m) return 'il y a ' + m[1] + ' h';
    m = a.match(/^(\d+) ?d(?:ays?)? ago$/); if (m) return 'il y a ' + m[1] + ' j';
    return a;
  }
  const P = [
    [/^Meet (.+)!$/, (m, a) => `Voici ${a} !`],
    [/^Say goodbye to (.+)\? They'll go off to live a free fluffy life in the big meadow\. This can't be undone\.$/, (m, a) => `Dire au revoir à ${a} ? Il partira vivre sa vie de Choubidoux en liberté, dans la grande prairie. C'est définitif.`],
    [/^Say something to (.+)…$/, (m, a) => `Dis quelque chose à ${a}…`],
    [/^(.+) is just visiting$/, (m, a) => `${a} est juste en visite`],
    [/^(.+): (.+) is thinking…$/, (m, a, b) => `${a} : ${b} réfléchit…`],
    [/^(.+) is thinking…$/, (m, a) => `${a} réfléchit…`],
    [/^⏰ Reminder set for (.+)$/, (m, a) => `⏰ Rappel prévu pour ${a}`],
    [/^Psst! Don't forget: (.+)$/, (m, a) => `Psst ! N'oublie pas : ${a}`],
    [/^Something went wrong \((.*)\)\. Try again\?$/, (m, a) => `Oups, un petit souci (${a}). On réessaie ?`],
    [/^Still thinking about your last message… \((\d+)s\)$/, (m, a) => `Je réfléchis encore à ton dernier message… (${a} s)`],
    [/^Error: (.*)$/, (m, a) => `Erreur : ${a}`],
    [/^🌿 Self-care (.+)$/, (m, a) => `🌿 Autonomie ${careFr(a)}`],
    [/^On, (.+)\. They snack from the self-serve bowl, groom and play together\. Nobody gets hungry or sad\.$/, (m, a) => `Activé, ${careFr(a)}. Ils se servent au bol libre-service, font leur toilette et jouent ensemble. Personne n'a faim ni n'est triste.`],
    [/^On, (.+)\.$/, (m, a) => `Activé, ${careFr(a)}.`],
    [/^(.+)'s fluffies\. Who's visiting\?$/, (m, a) => `Les fluffies de ${a}. Qui vient en visite ?`],
    [/^Visiting from (.+)'s room · send them some love$/, (m, a) => `En visite de la chambre de ${a} · envoie-lui un peu d'amour`],
    [/^Gift code for your (.+): $/, (m, a) => `Code cadeau pour ton ${item(a)} : `],
    [/^A (.+) from (.+)! It's on your shelf\.$/, (m, a, b) => `${cap(itemA(a))} de la part de ${b} ! Il est sur ton étagère.`],
    [/^I found a (.+)! It's (?:in your treasures|on the shelf) now\.$/, (m, a) => `J'ai trouvé ${itemA(a)} ! Il est dans tes trésors.`],
    [/^(.+) And I brought you a (.+)!$/, (m, a, b) => `${tr(a)} Et je t'ai rapporté ${itemA(b)} !`],
    [/^I found that (.+)!$/, (m, a) => `C'est moi qui ai trouvé ${itemA(a)} !`],
    [/^(.+) found that (.+)!$/, (m, a, b) => `${a} a trouvé ${itemA(b)} !`],
    [/^A gift from (.+)!$/, (m, a) => `Un cadeau de ${a} !`],
    [/^A present from (.+)!$/, (m, a) => `Un cadeau de ${a} !`],
    [/^A (shiny pebble|little flower|soft feather|seashell|acorn|heart-shaped leaf|tiny crystal|spotted mushroom|lost button)!$/, (m, a) => `${cap(itemA(a))} !`],
    [/^(shiny pebble|little flower|soft feather|seashell|acorn|heart-shaped leaf|tiny crystal|spotted mushroom|lost button)$/, (m, a) => cap(item(a))],
    [/^by (.+) · (.+)$/, (m, a, b) => `par ${a} · ${agoFr(b)}`],
    [/^(just now|\d+ min ago|\d+ ?h ago)$/, (m, a) => agoFr(a)],
    [/^Welcome, (.+)!$/, (m, a) => `Bienvenue, ${a} !`],
    [/^Hi! I'm (.+), (.+) sent me!$/, (m, a, b) => `Coucou ! Je suis ${a}, c'est ${b} qui m'envoie !`],
    [/^Shh, (.+) is sleeping…$/, (m, a) => `Chut, ${a} dort…`],
    [/^I'll tell (.+)!$/, (m, a) => `Je le dirai à ${a} !`],
    [/^A rare (.+) fluffy!$/, (m, a) => `Un fluffy ${VARS_LOW[a] || a} très rare !`],
    [/^Fluffies: (\d+) · Places: (\d+)( \(server not reached\))?$/, (m, n, p, o) => `Choubidoux : ${n} · Places : ${p}${o ? ' (serveur injoignable)' : ''}`],
    [/^Lucky you: (.+)\. What will you call it\?$/, (m, a) => `Quelle chance : ${VDESC[a] || a}. Comment vas-tu l'appeler ?`],
    [/^Lucky you: (.+)\. Only about 1 egg in 30 is rare! What will you call it\?$/, (m, a) => `Quelle chance : ${VDESC[a] || a}. Seulement 1 œuf sur 30 environ est rare ! Comment vas-tu l'appeler ?`],
    [/^(?:(Rainbow|Glowing|Starry|Pearl), )?(curious|cuddly|cheeky|dreamy), (tiny|fluffy|super fluffy) · (?:(hatched today)|(\d+) days? together)$/,
      (m, v, p, g, today, d) => `${v ? VARS[v] + ', ' : ''}${PERSO[p]}, ${GROW[g]} · ${today ? 'éclos aujourd\'hui' : d + ' jour' + (+d > 1 ? 's' : '') + ' ensemble'}`],
    [/^(Tummy|Energy|Mood|Clean): (\d+)$/, (m, a, b) => `${NEED[a]} : ${b}`],
    [/^(\d+) stars? · (\d+)s$/, (m, a, b) => `${a} étoile${+a > 1 ? 's' : ''} · ${b} s`],
    [/^(\d+) hearts? and (\d+) waves? or bravos? from friends' rooms\.$/, (m, a, b) => `${a} cœur${+a > 1 ? 's' : ''} et ${b} coucou${+b > 1 ? 's' : ''} ou bravo${+b > 1 ? 's' : ''} venus de chambres d'amis.`],
    [/^Done · (.+)$/, (m, a) => `Fait · ${tr(a)}`],
    [/^(.+) · from (.+)$/, (m, a, b) => `${a} · de ${b}`],
    [/^Fix (\d) applied\.$/, (m, a) => `Correctif ${a} appliqué.`],
    [/^Couldn't switch: (.+)$/, (m, a) => `Impossible de changer : ${a}`],
    [/^Delete the list "(.+)"\?$/, (m, a) => `Supprimer la liste « ${a} » ?`],
    [/^(.+) sent me (.+) when I visited! \((\d+) new\)$/, (m, a, b, c) => `${a} m'a envoyé ${b} pendant ma visite ! (${c} nouveau${+c > 1 ? 'x' : ''})`],
    [/^(Rainbow|Glowing|Starry|Pearl)$/, (m, a) => VARS[a]]
  ];

  function tr(s) {
    if (typeof s !== 'string' || !s) return s;
    const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
    const core = s.trim();
    if (!core) return s;
    if (Object.prototype.hasOwnProperty.call(D, core)) return lead + D[core] + trail;
    for (const [re, f] of P) { const m = core.match(re); if (m) return lead + f(...m) + trail; }
    return s;
  }
  window.CHOUBI_T = tr;

  // ---------- application a la page ----------
  const ATTRS = ['placeholder', 'aria-label', 'title'];
  function doText(n) {
    const v = n.nodeValue, t = tr(v);
    if (t !== v) n.nodeValue = t;
  }
  function doAttrs(el) {
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v) { const t = tr(v); if (t !== v) el.setAttribute(a, t); }
    }
  }
  function doEl(el) {
    if (el.nodeType !== 1) return;
    const tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') return;
    doAttrs(el);
    if (tag === 'INPUT') return;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n = w.nextNode();
    while (n) {
      if (n.nodeType === 3) {
        const p = n.parentNode;
        if (!p || (p.tagName !== 'SCRIPT' && p.tagName !== 'STYLE')) doText(n);
      } else if (n.tagName !== 'SCRIPT' && n.tagName !== 'STYLE') doAttrs(n);
      n = w.nextNode();
    }
  }
  const mo = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') {
        const v = m.target.getAttribute(m.attributeName);
        if (v) { const t = tr(v); if (t !== v) m.target.setAttribute(m.attributeName, t); }
      } else m.addedNodes.forEach(n => {
        if (n.nodeType === 3) { const p = n.parentNode; if (!p || (p.tagName !== 'SCRIPT' && p.tagName !== 'STYLE')) doText(n); }
        else doEl(n);
      });
    }
    const t = tr(document.title); if (t !== document.title) document.title = t;
  });
  mo.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  // Dates et heures en francais
  const swap = loc => (loc === 'en-GB' || loc === 'en-US' || loc === 'en') ? 'fr-FR' : loc;
  for (const fn of ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString']) {
    const orig = Date.prototype[fn];
    Date.prototype[fn] = function (loc, opt) { return orig.call(this, swap(loc), opt); };
  }
  // Fenetres de confirmation
  const oc = window.confirm.bind(window);
  window.confirm = msg => oc(tr(String(msg)));
})();
