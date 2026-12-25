// The far places: 1707, 1887, 1999, 2207, the undergrounds, the lands and the dungeons. What people there say as you learn more. Written with node rh/w/voices2/make.js (English and French side by side in its src/): don't edit the lines here.
//   people with a name have RH.voice lines (js/voices.js). Everybody else shares a pool with the place they're in
//   the first time you talk to somebody it's their own words, unless you know too much. If that was only talk, ours come in turn with it; if it was a question, a shop or a job, they're left alone
//   T('bun', line): a piece of something you can follow from 1707 to 2207. Three pieces, and somebody joins it up: J('bun')
(() => {
const V = RH.voice; if (!V) return; const S = () => RH.S, F = () => RH.S.f, FAR = () => { const s = S().far ||= {}; s.t ||= {}; s.p ||= {}; s.m ||= {}; return s; };
const T = (k, l) => { let id = null; return () => { id ??= RH.W.id; const o = FAR().t[k] ||= {}, w = spot(null) || id; if (!o[w]) { o[w] = 1; RH.save(); } return l; }; }, J = (k) => { const o = FAR().t[k] || {}; return !!o[spot(null) || RH.W.id] && Object.keys(o).length >= 3; }; // the piece from here has to be one of them
const PO = {
a1707: { 0: [
  'Ce jaune que vous avez au cou, c’est un avertissement ?|YOU: C’est une écharpe.|Et elle avertit de quoi ?',
  'On a eu un étranger, l’an dernier. Il voulait de la monnaie. On lui a rendu son bonjour.',
  'Mon cochon s’est couché face au nord. Ça annonce la neige, ou vous.',
  'Je n’ai rien contre le progrès. J’en ai vu, une fois. Il allait dans l’autre sens.'], 1: [
  'Vous, vous êtes du quatrième étage.|YOU: Comment le savez-vous ?|Je ne sais même pas ce que c’est, un étage. Ce sont les poules qui le disent.',
  'C’étaient des haricots, ce matin ? Sur du pain brûlé ?|YOU: … Oui, tiens.|Alors l’orge sera en retard.',
  'On vous a inscrit au registre comme comète. C’était ça ou vache.'], 2: [
  'On a une comptine sur vous. Les petits sautent à la corde dessus.|YOU: Elle fait comment ?|« Deux, zéro, sept », et là ils arrêtent de sauter. Je n’ai jamais aimé la fin.',
  'J’ai rêvé d’une longue grange blanche. Tout le monde était couché. C’était d’un propre.',
  'Ma cousine a fait un rêve. Une longue grange blanche.|YOU: Tout le monde était couché.|… C’est ça. Elle dit qu’il y avait un lit vide. Encore chaud.',
  { l: 'On est morts, là d’où vous venez ?', a: [['Oui.', 'Ah. Il y avait du monde, au moins ?'], ['Vous êtes… occupés.', '*Ça se répète tout le long du chemin. « On est occupés. » On les entend d’ici, tellement ils sont contents.']] }], 3: [
  'On fête votre jour, ici. C’est modeste. Il y a un gâteau, et défense de dire pourquoi.',
  'Vous ne dérangiez personne. Je le dirai à qui voudra.|YOU: Je suis encore là.|C’est l’impression que ça donne, de face.',
  'On s’est tus avant que vous tourniez au coin.|YOU: Pourquoi ?|On en était au moment où vous tournez au coin.'], 4: [
  'Le cochon s’est recouché. Face à vous, cette fois.|YOU: Et ça veut dire quoi ?|Il ne veut plus se lever. Il dit : pas avant vous.',
  'On l’a toujours su, que vous n’étiez pas un présage. Un présage n’a pas l’air si fatigué.|YOU: Je suis quoi, alors ?|Vous êtes ce qu’il annonçait.|*Une main sur votre manche.|Vous avez l’air si gentil, pourtant.',
  'Merci de nous avoir reçus.|YOU: Reçus où ?|*Tous ceux qui ont entendu regardent leurs pieds.|Oh. De manière générale.'] },
a1887: { 0: [
  'Vous venez pour le gaz ?|YOU: Non.|Pour l’eau ?|YOU: Non.|Alors je suis là ! Bonjour !',
  'Je ne vous dois pas un sou.|YOU: Je sais.|C’est ce que disait l’autre, et LUI, je l’ai payé.',
  'On vit une époque formidable. On vous livre tout ce que vous voulez, du moment que c’est du charbon.'], 1: [
  'Le lait, c’est bien pour le 4B ?|YOU: Qui vous a dit ça ?|C’est sur l’ardoise. Il y a cent douze ans d’impayés, et j’ai ouvert cette semaine.',
  'On vous a fait les poches.|*Tu vérifies. Tout y est.|Pas ENCORE. Je dis ça entre voisins.',
  'Votre tête me dit quelque chose. C’était sur un reçu.'], 2: [
  'C’est réglé.|YOU: Quoi donc ?|Ce qui vous amène. Un monsieur règle pour vous, tous les dix-neuf du mois. De bien belles chaussures.',
  'Un homme m’a donné un shilling, une fois, pour que j’oublie quelque chose. Sur la jetée.|YOU: Pour oublier quoi ?|Il en a eu pour son argent.',
  'Un homme m’a donné un shilling pour que j’oublie quelque chose. Sur la jetée.|YOU: On m’a déjà raconté ça.|… Un shilling ENTIER ?',
  'Vous l’avez déjà dit l’autre jour.|YOU: Je n’ai rien dit.|Voilà. C’est exactement ça.'], 3: [
  'On a fait une collecte pour vous. J’ai mis un bouton. On ne savait pas ce qui vous ferait plaisir.|YOU: C’était pour quoi ?|Des fleurs, finalement.',
  'Avec vous, on était toujours payé. Je l’ai dit au monsieur venu prendre les mesures.|YOU: Les mesures de quoi ?|Eh bien. Pas des rideaux.'], 4: [
  'Vous venez pour le gaz ?|YOU: Non.|Pour l’eau ?|YOU: Non.|… Ah. Alors c’est pour l’autre chose.|*Un long soupir.|Laissez-moi une minute. Je prends mon manteau.',
  'La facture est arrivée. Elle est à votre nom. Je l’ai relue deux fois pour savoir de QUOI.|*C’est détaillé. RUES. TEMPS QU’IL FAIT. GENS, DIVERS. UNE LUNE.|J’y suis, regardez. Je vaux deux sous.',
  'Ne réglez pas. C’est mon conseil. Tant que vous devez quelque chose à quelqu’un, on laisse les lampes allumées.'] },
a1999: { 0: [
  'Belle journée. Il paraît que ça va durer.',
  'Vous avez une cassette à rendre ? Dépêchez-vous. Ils comptent chaque jour de retard.',
  'Je suis au régime. Je commence lundi.'], 1: [
  'Vous êtes des appartements, vous ! Tout le portrait de la dame du quatrième.|YOU: C’est ma mère.|Allons donc. Son petit bout est haut comme ça. Mêmes yeux. Même écharpe.',
  'J’ai programmé le magnétoscope pour ce soir. Il m’a demandé l’heure de fin. Je n’ai rien mis.',
  'C’est très sûr, par ici. On peut laisser sa porte ouverte.|*Toutes les portes de la rue sont ouvertes. Tu n’avais pas remarqué.'], 2: [
  'YOU: Excusez-moi, vous auriez—|Deux heures six.|YOU: J’allais dire—|« —l’heure, s’il vous plaît. » Vous êtes si poli. À chaque fois.',
  'Une fois, j’ai cru avoir laissé le fer allumé. J’ai fait tout le chemin du retour, et il était éteint. Le plus beau jour de ma vie.',
  'Une fois, j’ai cru avoir laissé le fer allumé. J’ai fait tout le chemin du retour.|YOU: Le plus beau jour de votre vie.|… Je ne l’ai jamais dit à personne. Je me le GARDAIS.',
  'Ce soir, à la télé, il y a un compte à rebours. J’ai demandé ce qui se passe à zéro. Mon mari m’a dit de ne pas commencer.'], 3: [
  'Ne me dites rien. Vous avez une tête de télégramme. Laissez-moi finir ma glace.',
  'Je n’arrête pas de vouloir dire « à demain », et ça ne sort pas. C’est comme un éternuement qui ne vient pas.',
  'On vous aimait tous beaucoup.|YOU: Vous venez de me rencontrer.|Ah bon ? On est vendredi. On s’y perd.'], 4: [
  'Je n’arrête pas de penser à lundi. J’avais prévu un si beau lundi.|*La glace a coulé tout le long de la manche. Personne ne l’essuie.|J’allais manger un pamplemousse.',
  'J’ai rendu ma cassette. J’ai couru. J’ai dit : je vous dois combien de jours ?|YOU: Et alors ?|Il a regardé. Il a dit : « Aucun. Il n’y en a plus. » J’ai dit : plus de cassettes ?',
  'C’est ce soir ?|YOU: Quoi, ce soir ?|*On ne t’a jamais rien demandé aussi gentiment.|C’est juste que j’ai du linge dehors.',
  { l: 'Vous venez d’après, vous. C’est comment ?', a: [['C’est calme.', 'Ah, tant mieux. Avec ces travaux, c’était infernal.'], ['On est toujours vendredi.', 'Quoi, tout le temps ? Les gosses vont être ravis.|*Le sourire reste. Il met longtemps à comprendre qu’il peut s’arrêter.']] },
  'C’était bien, quand même. Dites que c’était bien.|*Il fait soleil. Quelqu’un rit. Ça sent l’herbe coupée.|Là, là. Il ne faut pas pleurer. Ce n’est qu’un après-midi.'] },
// the same people, now: they've been given a card to say, and they've read it
nights: { 0: [
  'Bonsoir. Je passe un bon moment. C’est sur la fiche.',
  'Je suis de service depuis mardi.|YOU: Quel mardi ?|Oui.',
  'Ha ha ha.|YOU: Qu’est-ce qu’il y a de drôle ?|*Un coup d’œil au dos de la fiche.|Je suis en avance.'], 1: [
  'J’ai les pieds qui dorment. Je suis d’une jalousie.',
  'On me dit que j’ai de l’avenir. Dans la station debout.',
  'On m’a demandé si les nuits me gênaient. J’ai dit oui. On m’a mis de nuit.'], 2: [
  'C’est une dame qui me dit quoi dire. Elle est là-dedans.|*Un doigt va à l’oreillette.|Elle vous dit bonjour. Elle le dit avec votre voix.',
  'On a eu un jour de congé, une fois. On est tous restés debout dans le parc.',
  'Nous n’avons pas eu cette conversation. Elle dit que ce n’est pas grave. Vous pouvez continuer à l’avoir.'], 3: [
  'On s’est arrêtés juste avant que vous tourniez au coin. On s’entraînait à vous faire.|YOU: À faire QUOI ?|La démarche. C’est l’épaule gauche. Aucun de nous n’arrive à faire l’épaule gauche.',
  'Ils vont faire venir quelque chose, il paraît. Pour nous remplacer. Ça n’aura pas besoin de chaussures.|YOU: Quand ?|Oh, pas avant longtemps.'], 4: [
  'Je dois vous dire que vous êtes en sécurité.|*L’oreillette sort, juste une seconde.|On ne m’a jamais demandé de le dire à quelqu’un qui l’était.',
  { l: 'Je n’ai pas le droit de demander. Quand vous serez parti, est-ce qu’on pourra s’asseoir ?', a: [['Bien sûr.', 'Merci. Je vais le dire à mes pieds.'], ['Je ne sais pas.', 'Ça, ce n’est pas sur la fiche.|*La fiche sort. On l’écrit dessus.']] }] },
bot: { 0: [
  'Bonsoir. Je passe un bon moment. Il était réservé pour huit heures, mais je l’ai avancé.',
  'Je promène mon chien.|YOU: Vous n’avez pas de chien.|Je promène. Le chien suivra.',
  'J’ai un passe-temps. C’est rester debout. On me dit prometteur.',
  'Ha ha ha.|YOU: Qu’est-ce qu’il y a de drôle ?|Rien encore. Je suis en avance.'], 1: [
  'Vous faites votre thé trop chaud, et puis vous l’oubliez. Je vous en ai fait un. Je l’ai oublié pour vous.',
  'Vous dormez mal depuis 1999. Ce n’est pas un reproche. Nous avons tous signé la carte.',
  'J’ai votre écriture. C’était la plus jolie.'], 2: [
  'On fait celle où vous dites « qui êtes-vous » ?|YOU: Qui êtes-vous ?|Merci. J’aime bien celle-là.',
  'Quand j’étais petit, je suis tombé d’un arbre.|YOU: Vous n’avez jamais été petit.|Non. C’est un souvenir de fonction. J’y tiens beaucoup.',
  'Quand j’étais petit, je suis tombé d’un arbre.|YOU: L’autre m’a dit la même chose.|Il n’y avait qu’un arbre. On se le partage.',
  'Cette conversation n’a pas eu lieu. C’est approuvé. Vous pouvez continuer à l’avoir.'], 3: [
  'Nous nous sommes arrêtés avant que vous tourniez au coin. Nous répétions vous.|YOU: Répétiez QUOI ?|La démarche. C’est l’épaule gauche. Aucun de nous n’y arrive.',
  'Vous étiez très aimé. C’est dans la brochure.',
  'Merci de ne pas être triste ici. C’est autorisé. Mais il faut que quelqu’un vienne en faire autant.'], 4: [
  'Je suis tenu de vous dire que vous êtes en sécurité.|*Il se penche. Il baisse son propre volume.|On ne m’a jamais demandé de le dire à quelqu’un qui l’était.',
  'Ha ha ha.|YOU: Qu’est-ce qu’il y a de drôle ?|*Il te regarde un moment.|C’était vous. Nous avons fini par comprendre. Merci de votre patience.',
  'Je promène mon chien.|*Il y a une laisse. Elle tire. Il n’y a rien au bout.|Il a suivi. Je suis si content. Il dit qu’il vous connaît.',
  { l: 'Je ne suis pas censé demander. Quand vous serez parti, est-ce que nous continuerons ?', a: [['Bien sûr.', 'C’est la réponse approuvée. Merci de ne pas l’avoir lue sur la fiche.'], ['Je ne sais pas.', 'Ce n’est pas sur la fiche.|*Il sort la fiche. Il l’ajoute.']] }] },
ducts: { 0: [
  'Ça se voit que tu viens d’en haut. Tu te tiens comme s’il allait y avoir une chaise.',
  'On a eu un anniversaire, une fois. Chacun a eu son tour.'], 1: [
  'Tu as une cicatrice au genou. Le gauche. Un mur.|YOU: Comment tu sais ça ?|On t’a eu au programme.',
  'Tu es moins long que ton chapitre.'], 2: [
  'Ma mémé disait que tu serais gentil, que tu serais en retard, et que tu te toucherais l’oreille pour mentir.|YOU: Je ne fais pas ça.|*Tu lâches ton oreille.',
  'Il y a l’histoire de l’homme qui est monté leur demander de baisser un peu. Ils ont dit oui. C’est une histoire très courte.',
  'Il y a l’histoire de l’homme qui est monté leur demander de baisser un peu.|YOU: Ils ont dit oui.|… On s’arrête avant, pour les petits.'], 3: [
  'Personne ne t’en veut. On a voté. C’était très serré.',
  'On faisait une minute de silence pour toi, tous les ans. Et puis quelqu’un a demandé en quelle année on était. Alors maintenant c’est la même, en continu.'], 4: [
  'Personne ne t’en veut. On a revoté.|*Personne ne te regarde. Tout le tunnel ne te regarde pas.|Ce n’était pas serré.',
  { l: 'Si tu pouvais y retourner et faire autrement, tu le ferais ?', a: [['Oui.', 'Tu le fais. C’est bien le problème. Tu es si appliqué.'], ['Non.', 'C’est ce que tu as dit, d’après le livre. Et après, il y a « mais ».']] },
  'Prends une couverture. Je sais que tu n’as pas froid.|YOU: Alors pourquoi ?|Tu as froid dans le livre.'] },
metro: { 0: [
  'Attention à la marche.|YOU: Quelle marche ?|Elle n’est pas ouverte au public.',
  'J’ai un billet pour n’importe où. Ça ne sert à rien. Ils veulent savoir OÙ.'], 1: [
  'Ils ont dit votre nom au micro, tout à l’heure. « Le voyageur est prié. » C’est tout. Juste « prié ».',
  'Celui-là ne s’arrête pas.|YOU: Lequel ?|*Un train passe. Tu es dedans. Tu lis.|Celui-là.'], 2: [
  'Vous avez oublié votre sac.|YOU: Je n’ai pas de sac.|Vous en aurez un. Il y a des sandwichs dedans. Pas celui à l’œuf.',
  'Tout le monde monte fatigué et descend reposé, et je n’ai jamais vu ce qu’il y a entre les deux.'], 3: [
  'On a mis une plaque là où vous vous tenez. C’est très sobre.|*Tu baisses les yeux. Tu es debout dessus.',
  'Il était toujours sur ce quai. Une bonne tête. Il ne montait jamais.'], 4: [
  'Le dernier train est parti.|YOU: Et le prochain ?|*On te regarde comme si tu avais redemandé du ciel.|C’était le vôtre. On a tous fait signe.',
  'Attention à la marche.|YOU: Quelle marche ?|*On te montre du doigt. Puis un peu à ta gauche.|L’endroit où ils ne vous ont pas bien raccordé.'] },
us: { 0: [
  'C’est la même rue, vous savez. C’est juste celle sur laquelle on a posé l’autre.'], 1: [
  'On a bien entretenu votre maison.|YOU: Je n’ai jamais habité ici.|Non. C’est pour ça qu’elle est restée propre.',
  'On vous entendait marcher, là-haut. De long en large. On se disait : il est bien occupé.'], 2: [
  'Votre thé est toujours sur la table. On a mis une soucoupe dessus.|YOU: Depuis quand ?|C’est une bonne soucoupe.',
  'Vous avez eu du courrier. On a tout mis dans la baignoire.|YOU: De la part de qui ?|Vous écrivez drôlement bien.'], 3: [
  'On a fait bénir votre chambre. Personne n’était mort. Mais elle était libre, et il y avait un monsieur.',
  'Quelqu’un y dort. Ça ne nous gêne pas. Il est très calme. Il a vos pantoufles.'], 4: [
  'Il s’est levé, ce matin. Celui de votre maison. C’est la première fois.|YOU: Et il a fait quoi ?|Il est resté à la fenêtre jusqu’à l’heure d’être vous.',
  'Vous pouvez rentrer, maintenant. Tout est comme vous l’aimez.|*On voit une lumière, d’ici. C’est ta lampe. C’est ton ombre.|Mais ne frappez pas. Ça le perturbe.'] },
ue: { 0: [
  'Je suis sur le retour.|YOU: Vous revenez d’où ?|J’y vais demain.',
  'C’est à gauche au bout, et puis à gauche au bout. On ne peut pas se perdre. J’ai essayé.'], 1: [
  'Vous en avez envoyé un à votre mère, le dix-neuf. « Je mange bien. »|YOU: Comment vous—|On s’est mis à deux pour le soulever.',
  'Vous avez votre étagère.|YOU: Une étagère ?|Enfin. Une aile.'], 2: [
  'Vous en avez un, aujourd’hui. Retour à l’envoyeur. « Ça n’avait rien de personnel. »|YOU: De la part de qui ?|Il y a un chapeau sur le timbre.',
  'Je vous ai croisé dans l’autre sens. Vous n’avez pas dit bonjour. Vous aviez la tête de quelqu’un qu’on a prévenu.'], 3: [
  'Ne refaites pas un tour. Celui d’avant avait plus mauvaise mine que vous, et celui d’avant lui pleurait.',
  'Il y en a un qu’on n’a jamais ouvert. Il est de tout le monde, et il est pour vous. Il ronronne.'], 4: [
  'On l’a ouvert. Le gros. Il n’y a que cinq mots.|YOU: Ça dit quoi ?|« Tu rentreras bientôt chez toi. »|*Plus personne ne trie. Personne ne sait dans quelle pile le mettre.',
  'Ça va aller.|*Ça tombe du tuyau une seconde après, encore chaud. Quelqu’un le range dans le sac GENTILS sans te regarder.'] },
uw: { 0: [
  'Ah, c’est vous ! Vous avez mauvaise mine. Ce matin vous étiez resplendissant.',
  'Lui, il se tient droit. Je dis ça, je ne dis rien.'], 1: [
  'Vous avez eu votre promotion ?|YOU: Quelle promotion ?|… Non. Non, vous devez être l’autre.',
  'Vous me devez quatre livres. Non. LUI me doit quatre livres. Vous, vous me devez des excuses.'], 2: [
  'Il prend de vos nouvelles, celui qui a votre tête. Il demande si vous mangez.|YOU: Vous répondez quoi ?|De toute façon, il note.',
  'Il est passé tout à l’heure. Il avait votre manteau. Il lui va.'], 3: [
  'Votre mère est très contente de lui.|*C’est dit gentiment.|Il l’appelle le dimanche.',
  'On nous a demandé lequel des deux garder. Personne ne voulait parler le premier.'], 4: [
  'Il est descendu en larmes. Celui qui a votre tête. Il a dit : j’ai tout fait bien, et elle regarde quand même la porte derrière moi.',
  'Il demande si vous voudriez échanger.|YOU: Vous avez dit quoi ?|Que je ne vous avais pas vu. Je vous l’ai dit à tous les deux.'] },
uf: { 0: [
  'C’est bien, ici. On a de la place. C’est grâce à ceux qui sont montés voir.',
  'Le dimanche, on fait un barbecue. On ne l’allume pas. On se met autour.'], 1: [
  'C’est fini ?|YOU: Qu’est-ce qui est fini ?|… Rien. Prenez un cornichon.',
  'Nous, on dit que c’est bien. Vous répondez que c’est bien. C’est comme ça que l’air reste dedans.'], 2: [
  { l: 'Dites qu’il fait beau, là-haut. Vous n’êtes pas obligé d’y croire.', a: [['Il fait beau.', '*Ça fait le tour du niveau. Quelqu’un applaudit. Quelqu’un demande quel indice de crème.'], ['Il est 2h07.', '*Silence. Puis quelqu’un dit « de l’APRÈS-MIDI ? », et tu n’as pas le cœur de répondre.']] },
  'On fait des exercices. Tout le monde se tait et pense à un jardin. Je n’en ai qu’un, de jardin. Je suis en train de l’user.'], 3: [
  'Vous étiez si gentil avec nous. Vous disiez toujours que c’était bien.|YOU: Je ne suis venu qu’une fois.|C’est ça qui était gentil.',
  'On sait. On sait depuis la deuxième semaine. Mais Des était si fier de lui.'], 4: [
  'C’est bien.|*Ce n’est plus du tout le même ton.|C’est bien. C’est bien. À vous de continuer, pendant que les autres dorment.',
  'On a voté pour rester en bas. Rien à voir avec là-haut. C’est qu’en bas, maintenant, on a des gens à nous.'] },
uh: { 0: [
  'Je suis un secret. Ne me regardez pas. Enfin, si, mais ayez l’air surpris.',
  'Ici, on sait ce qu’il faut. Je ne sais pas ce qu’il me faut.'], 1: [
  'Votre formulaire est arrivé.|YOU: Je n’en ai pas rempli.|Vous avez une belle écriture. À la fin, vous dépassez les lignes.',
  'D’après ce papier, vous n’êtes pas là. Je ne vais pas contredire un tampon.'], 2: [
  'À PERSONNE À PRÉVENIR, vous avez mis tout le monde.|YOU: Jamais de la vie.|Vous étiez pressé. On vous poursuivait, c’est indiqué.',
  'On a un dossier sur vous. C’est surtout vous qui demandez si on a un dossier sur vous.'], 3: [
  'On a clos votre dossier. Il y a eu un petit pot.|YOU: Pourquoi clos ?|C’est ce qu’on fait d’un dossier, quand il n’y a plus rien à mettre dedans.',
  'MOTIF DU DÉPART. Vous l’avez laissé vide. Comme tout le monde. On met « personnel ».'], 4: [
  'J’ai retrouvé mon formulaire.|YOU: Il dit quoi ?|C’est votre écriture.|*Ils le plient tout petit.|Vous aviez mis que j’étais gentil.',
  'C’est nous, le gouvernement, vous savez. Là-haut, c’est pour la vitrine. Et on se demande si on ne devrait pas appeler quelqu’un.'] },
un: { 0: [
  'Vous voulez passer dans le journal ? La nuit est calme. Il suffirait que vous tombiez.',
  'Je fais l’horoscope. J’en écris un, et après je change les mots de place.'], 1: [
  'Vous êtes passé à dix heures. Après la météo.|YOU: J’ai fait quoi ?|Vous ÉTIEZ la météo. « Perturbation en provenance du quatrième étage. »',
  'Celui de demain est prêt. Vous êtes en page cinq. Belle photo. Vous regardez en l’air.'], 2: [
  'On a un tiroir avec tout le monde dedans. Pour le jour où on en aura besoin.|YOU: J’y suis ?|Vous avez votre tiroir à vous.',
  'Dites quelque chose.|YOU: Comme quoi ?|« Comme quoi ». Parfait. C’est le titre. C’était prévu, de toute façon.'], 3: [
  'On a passé la vôtre la semaine dernière. C’était très émouvant. Et puis quelqu’un vous a vu passer devant la fenêtre.',
  'On n’a de vous que la belle photo. Pensez à faire des grimaces.'], 4: [
  'Il n’y a pas de nouvelles.|YOU: Bonnes nouvelles, alors ?|*Le journal de demain est là, dans leurs mains. Il est blanc. Blanc jusqu’au bout.|On a cru que c’était l’encre.',
  'C’est moi qui vous ai inventé. Pour la page cinq. « Un jeune du coin pose une question. » Il me fallait quarante mots.|*Difficile de dire lequel de vous deux a le plus peur.|Je ne pensais pas que vous seriez si grand.'] },
ug: { 0: [
  'Je suis de nuit. On m’a expliqué le jour. Ça a l’air très animé.'], 1: [
  'Deux cent sept. Vous voilà. Vous êtes entre une chaise et une lampe.|YOU: Sur quoi ?|C’est juste l’ordre alphabétique.',
  'On m’a dit que vous passeriez. On m’a dit que vous diriez « qui ça, on ? ».|YOU: Qui ça, on ?|Eh bien voilà.'], 2: [
  'Il y a une coche devant votre nom. Il y en a une devant tous les noms. La vôtre est à l’encre.',
  'J’ai rêvé d’une longue grange blanche.|YOU: Tout le monde était couché.|… Vous avez parlé avec ceux d’en haut.|YOU: J’ai parlé avec 1707.'], 3: [
  'On vous a rayé.|YOU: Ça veut dire quoi ?|J’imagine que vous êtes fait. C’est un trait très propre. Quelqu’un s’est appliqué.',
  'Vous étiez sur la bonne liste. Je tiens à ce que vous le sachiez. Il y en avait une bonne.'], 4: [
  'J’ai lu la liste jusqu’au bout. C’est interdit.|YOU: Il y a quoi au bout ?|Encore vous. Et puis : « reprendre au début ».',
  'On y est tous, maintenant. J’ai vérifié.|*Un doigt descend le long d’une colonne.|Je suis entre vous et une lampe. C’est bien. Je croyais finir sans voisins.'] },
uv: { 0: [
  'Ne vous appuyez pas là-dessus.|YOU: Pourquoi ?|Je m’appuie déjà dessus.',
  'Soutenir tout ça, c’est une grosse responsabilité. Moi, je fais les mardis.'], 1: [
  'Ça s’affaisse un peu quand vous passez là-haut. Ce n’est rien. C’est à ça qu’on vous reconnaît.',
  'Quand vous sautez, on perd une étagère.'], 2: [
  'Je suis allé voir ce qui tient tout ça. Je me disais : des piliers.|YOU: C’était quoi ?|C’est une espèce de ronronnement.',
  'Quand vous dormez, tout remonte. De deux centimètres. Ça se repose.'], 3: [
  'C’est vous qui teniez tout, vous savez. Jamais une plainte.|YOU: Je tiens toujours ?|*Quelque chose craque.|N’y pensez pas. C’est le principal.',
  'Tenez-vous droit, allez. Il y a du monde sur vous.'], 4: [
  'On a refait les calculs.|YOU: Et ?|Ça ne devrait pas tenir. Il n’y a rien dessous. Il n’y a que vous, qui croyez que si.',
  'Ne regardez pas en bas.|*Tu regardes en bas. C’est le sol.|Merci. C’était très aimable. Vous voudrez bien recommencer demain.'] },
ua: { 0: [
  'Avez-vous fait votre valise vous-même ?|YOU: Je n’ai pas de valise.|Quelqu’un vous a-t-il demandé de la porter ?',
  'J’ai perdu mon mari aux Arrivées. J’ai un ticket pour lui. C’est un ticket de tombola, mais c’est un système.'], 1: [
  'On vous a rapporté aux objets trouvés.|YOU: Mais je suis là.|C’est ce qui est pratique.',
  'C’est à vous ? C’est un gant mouillé. Il y a 4B brodé dedans.'], 2: [
  'C’est quatre-vingt-dix jours, et après vous partez aux enchères.|YOU: Et je suis là depuis quand ?|Quelqu’un a déjà enchéri.',
  'Avant de rendre un objet, on demande de le décrire. Une dame vous a décrit. Pour les yeux, elle avait bon.'], 3: [
  'Personne n’est venu. Vous n’y êtes pour rien. C’est difficile de se garer.',
  'Elle appelle tous les dix-neuf du mois. La dame qui vous a décrit. On dit qu’on cherche encore. Vous êtes juste là. C’est le règlement.'], 4: [
  'On est venu vous réclamer.|YOU: Qui ça ?|Pas de nom. Quarante signatures.|*C’est quarante fois la même.',
  'On a regardé où on vous avait trouvé. Mieux vaut vous asseoir.|YOU: Où ça ?|C’est écrit « ici ». « Ici, en pleurs, un ballon à la main. » C’est écrit 1999.'] },
uc: { 0: [
  'Ce n’est qu’une fuite.|YOU: Ça vient d’où ?|De la mer.|YOU: TOUTE la mer ?|Oh, ça ne fait que commencer.',
  'Ne buvez pas ça. C’est passé par le Parlement.'], 1: [
  'Vous avez pris un bain mardi.|YOU: Comment le savez-vous ?|C’est passé par ici. Il y avait vos cheveux. Ça fredonnait.',
  'On inspire. On expire. Voilà, vous le faites aussi. Pardon. Vous en avez jusqu’au coucher.'], 2: [
  'Ça s’est mis à respirer en même temps que vous.|*Tu retiens ton souffle.|*Ça attend.',
  'Tout ce qu’on a jamais dit dans une bonde ressort ici. Vous seriez étonné. C’est surtout « allô ? ».'], 3: [
  'C’est ici que vous avez rendu votre dernier souffle, en gros.|YOU: Quand ça ?|Le dernier en date. Vous en avez repris un tout de suite.',
  'Ça respire moins vite qu’avant. On n’a rien dit. On tape à la vitre, et ça en prend une grande.'], 4: [
  'Ça s’est arrêté, tout à l’heure. Une minute. Tout. Personne n’a bronché.|YOU: Il s’est passé quoi ?|Vous étiez dans l’escalier. Vous refaisiez votre lacet.',
  'Inspirez.|*Tu inspires. Tout le mur vient avec toi.|Vous comprenez pourquoi on n’aime pas que vous couriez.'] },
ui: { 0: [
  'C’est du très bon air. Il vient d’un endroit qui n’en avait pas besoin.'], 1: [
  'Vous en consommez beaucoup. On a un graphique. Ça monte à 2h07.'], 2: [
  'Celui-là, c’était le mien.|YOU: Pardon.|Ce n’est rien. Avant, c’était le vôtre.'], 3: [
  'On vous en a mis de côté. Dans un bocal. Il date d’un jour où vous riiez.'], 4: [
  'On l’a coupé, la semaine dernière. L’air. Pour voir.|YOU: Et alors ?|*Tout le monde regarde ailleurs.|Vous êtes le seul à avoir toussé.'] },
um: { 0: [
  'Vous êtes jeune.|YOU: Sans doute.|Vous avez payé COMBIEN ?',
  'On me refait les genoux. Pas ici. Ils sont là-bas, avec le monsieur.'], 1: [
  'On a un demi-litre de vous au frigo.|YOU: Je n’ai jamais donné mon sang.|Vous êtes très généreux quand vous dormez.'], 2: [
  'J’ai quarante et un ans depuis avant la guerre.|YOU: Laquelle ?|Elle n’a pas encore commencé.',
  'Vous n’avez pas pris un jour, vous. Allez. Lequel ?'], 3: [
  'Vous êtes parti si jeune. À chaque fois.'], 4: [
  'On n’est pas vieux, vous savez. On est en retard. Il y a un monsieur à la porte, avec une liste. Il est si poli. Il est là depuis 1961.',
  'On échange ?|YOU: On échange quoi ?|*Une main très vieille, assez chaude, sur la tienne.|Vous, vous avez le droit de vous arrêter. Moi, j’apprends ce que vous apprenez. Non ? Ils disent tous non.'] },
isle: { 0: [
  'Vous venez pour la main.|YOU: Quelle main ?|*Ils se regardent. Ils regardent la mer.|Vous venez pour les OISEAUX.',
  'Ici, on ne dit pas ce mot. On dit « pas aujourd’hui », et du coup il faut le faire demain.'], 2: [
  'Sur le continent, ils disent oui à tout. Quand le vent est bon, on l’entend. On dirait un robinet.',
  'On allume une lampe pour vous. On ne sait pas par quel bateau vous viendrez, ni si vous serez dedans.'], 4: [
  'Il l’a encore dit, cette nuit.|YOU: Dit quoi ?|Vous devriez le savoir. C’est votre voix.',
  'Vous pourriez rester ici. Il y a une chambre. Personne n’a jamais demandé, il faudrait retrouver les draps.'] },
ud: { 0: [
  'Ils sont timides, c’est tout. Vous le seriez, si on vous avait adoré.'], 2: [
  'Ils m’ont demandé si vous veniez. J’ai dit : qui ça ? Ils ont marché comme vous.'], 4: [
  'Ils veulent tout rendre. Les marches, les navets, tout. Ils pensent que ça aidera.|YOU: Aider à quoi ?|Ils ont les mains sur les yeux. Et ce n’est plus par politesse.'] },
cairo: { 0: [
  'Ici, tout a quatre mille ans, sauf moi. J’en ai soixante. C’est le soleil qui fait ça.',
  'Il faut voir ça au coucher du soleil. Ils ne font qu’une prise.'], 1: [
  'Ça avance, la vôtre.|YOU: Ma quoi ?|*Une main à plat, à peu près à hauteur du genou.|Vous avez le rang du bas.'], 2: [
  'On nous a demandé ce que vous vouliez avec vous. J’ai mis une bouilloire.|YOU: Avec moi où ?|On n’emporte rien avec soi. C’est pour ça qu’il faut le mettre avant.',
  'Les chats vous connaissent. C’est très bon signe, ou alors c’est l’autre.'], 3: [
  'On a fait votre visage. C’est très ressemblant. On a rajouté un peu de menton, pour les siècles.',
  'On vous a fait de beaux adieux. La barque s’est coincée, tout le monde a ri. Vous auriez ri.'], 4: [
  'Elle est finie, la vôtre. On a posé la dernière pierre ce matin.|*Tu regardes. Il y en a une nouvelle. Tout en haut, une fenêtre est allumée.|Prenez votre temps. Elle attendra. Elle ne sait faire que ça.',
  'La porte ne se ferme que de l’extérieur. J’ai dit : et qui sera à l’extérieur ? Les marteaux se sont arrêtés.'] },
nothing: { 0: [
  'Vous ne m’avez pas vu.|YOU: Je vous vois, là.|Non, là je suis en pause.',
  'Il n’y a rien ici. Je sais de quoi je parle. C’est moi qui fais la poussière.'], 1: [
  'Personne n’a posé de questions sur vous. Sachez que je ne leur ai rien dit.'], 2: [
  'Nous vous démentons.|YOU: Vous démentez quoi ?|Vous. La réunion a eu lieu jeudi.',
  'Vous êtes habilité. J’ai vérifié. La vôtre monte plus haut que l’échelle.'], 3: [
  'Officiellement, il ne nous reste rien de vous. J’ai gardé un bouton. Ne dites pas qu’il y a un bouton.',
  'Ils ont tourné votre petit pas la semaine dernière. On n’a pas eu besoin de vous. Vous êtes de dos.'], 4: [
  'J’ai le droit de confirmer quelque chose.|YOU: Quoi ?|*La fiche. Le dos de la fiche. Un soulagement énorme.|Vous. Vous êtes confirmé.|*Les lèvres continuent un moment. « Et nous, alors, qui nous dément ? »'] },
edge: { 0: [
  'Mettez un manteau. Ce n’est pas pour le froid. C’est pour que le froid sache où s’arrêter.',
  'On a beaucoup de gens qui viennent vérifier. Ils mangent un sandwich, et ils disent : eh ben voilà.'], 1: [
  'Quelqu’un s’est déjà assis de votre côté. On vous a laissé le thermos.'], 2: [
  'Vous avez crié d’ici, une fois. C’est revenu avec une autre voix.|YOU: J’avais crié quoi ?|« Maman. »',
  'Ce n’est pas qu’il n’y a rien après. C’est que tout est plié.'], 3: [
  'Vous aviez raison, vous savez. Les gens l’ont dit. Après.'], 4: [
  'Ça s’est un peu rapproché.|YOU: Quoi donc ?|*Tu regardes le bord. Tu avais posé ton thermos à peu près là. Il n’y a plus d’à peu près là.|Nous, on déplace les chaises, c’est tout.',
  'Quand vous partez, il n’y a plus de bord. J’ai regardé. Il n’y a plus d’ici pour qu’il y ait un bord. Restez un peu, à votre place. Si ça ne vous dérange pas.'] },
sea: { 0: [
  'C’est mouillé, dehors ?|YOU: C’est la mer.|C’est que j’ai mes belles chaussures.',
  'On se fait au silence. Ce sont les bulles qui parlent.'], 1: [
  'Il y a une classe qui vient à deux heures. Un peu d’entrain. Ils aiment bien quand vous montrez du doigt.'], 2: [
  'Ils tapent à la vitre.|YOU: Les poissons ?|J’ai toujours cru que c’était nous qui les regardions.',
  'C’est l’heure du repas. Ne levez pas la tête. Ça les encourage.'], 3: [
  'Ils vont mettre autre chose dans votre aquarium. Ça leur a fait beaucoup de peine.'], 4: [
  'Il y avait un nouveau panneau, de l’autre côté de la vitre. J’ai dû le lire à l’envers.|YOU: Il disait quoi ?|MERCI DE NE PAS LEUR DIRE.',
  'Ils ont éteint, de leur côté. Personne n’est venu, aujourd’hui.|*Derrière la vitre, il fait noir. Tu te vois dedans.|On pourrait croire que ça nous ferait plaisir.'] },
woods: { 0: [
  'Vous ne verrez rien ce soir. Il est timide, et j’ai laissé le cache sur l’objectif.',
  'Il y a quatre mille arbres, là-dedans. J’en ai rencontré neuf, à peu près.'], 1: [
  'Ils se sont mis à nous compter. On les entend, si on s’arrête. Cric, cric, cric. Arrivés à vous, ils en font deux.'], 2: [
  'Il y a un arbre qui marche derrière vous. Il ne vous suit pas. Il rentre par le même chemin.',
  'J’en ai une photo. Elle est floue. Non, attendez. La photo est nette.'], 3: [
  'Ils en ont planté un pour vous. C’est le seul qui penche.',
  'Vous n’en êtes jamais ressorti, vous savez.|YOU: Sorti d’où ?|*On regarde les arbres derrière toi. On a l’air d’attendre que tu te retournes.'], 4: [
  'Ils ont arrêté de compter.|*C’est vrai. Plus un craquement.|Je crois qu’ils nous ont tous.'] },
forty: { 0: [
  'Vous êtes le nouveau ? Vous êtes très bien. Vous avez la démarche.',
  'Je fais le laitier. Je n’ai jamais vu une vache. Je fais seulement l’arrivée devant les portes.'], 1: [
  'On ne vous a pas déjà fait ?|YOU: Fait quoi ?|Mardi. Vous étiez plus rapide sur « fait quoi ».'], 2: [
  'Non, ce n’est pas ça. Vous entrez, vous regardez par terre, et APRÈS vous posez la question.|*Tu regardes par terre. Il y a une croix, au ruban adhésif.|Voilà. Il l’a.',
  'Le jeudi, je fais votre mère.|YOU: Quoi ?|Seulement de dos. À l’évier. Personne ne s’est plaint.'], 3: [
  'On a répété votre dernière scène, ce matin. Elle est très courte.|YOU: Elle se passe comment ?|Je n’ai pas le droit. Mais vous étiez bien. Vous avez tenu.',
  'C’était un naturel. C’est ce qu’on disait. On n’a jamais eu besoin de lui dire qu’il jouait.'], 4: [
  'Texte.|YOU: Quoi ?|J’ai un trou… TEXTE, s’il vous plaît.|*Personne ne souffle. Là-haut, dans le noir, il y a une chaise. Vide.|Oh. Oh, je n’aime pas ça du tout.',
  'Vous savez comment ils ont fait la porte d’entrée ? C’est peint. Je me suis appuyé dessus, pour rire.|*Il y a une trace de main. Elle passe de l’autre côté. Il neige sur les doigts.'] },
mud: { 0: [
  'Vous êtes tout propre. C’est une maladie ?',
  'C’est une patate.|YOU: Je sais.|Il SAIT ! Vous avez entendu ? Il savait !'], 1: [
  'Ils ont déterré une chaussure. C’est votre pointure. C’est la forme de votre pied.'], 2: [
  'Vous êtes dans la vitrine d’après la prochaine.|*Tu vas voir. Elle est vide. L’étiquette est prête.|C’est seulement jusqu’à jeudi.'], 3: [
  'On l’a trouvé recroquevillé, la main tendue. On pense qu’il posait une question. La question est très bien conservée.'], 4: [
  'Ne touchez pas aux objets exposés.|YOU: Je n’y touche pas.|Ce n’est pas à vous que je parlais.|*Tu mets une seconde à voir que tout le monde est derrière un cordon, et de quel côté du cordon tu es.'] },
rooms: { 0: [
  'Vous venez de loin ?|YOU: Je ne sais pas.|Non. C’est ce genre de moquette.'], 1: [
  'Il y a une porte, ici, quelque part. Je l’avais encore hier.'], 2: [
  'Vous êtes déjà venu ici.|YOU: Non.|Vous l’avez gravé sur le mur. « Je ne suis jamais venu ici. » Il y en a sur toute la longueur.'], 3: [
  'On a retrouvé votre manteau. On l’a retrouvé plusieurs fois.'], 4: [
  'Vous êtes réel ?|YOU: Oui.|*On vient se mettre tout près. On ne te touche pas. On reste juste dans ta chaleur.|Deux minutes. Après, je vous laisse.'] },
dens: { 0: [
  'C’est votre premier jour ?|YOU: Je ne travaille pas ici.|On a tous dit ça.',
  'Il y a du gâteau derrière. Ce n’est l’anniversaire de personne. On a fini par ne plus demander.'], 1: [
  'Il y a une tasse à votre nom. On la lave tous les jours. On vous croyait en arrêt maladie.',
  'Vous êtes en avance. Non, ne le dites pas. Vous allez dire « pour quoi ? ».|YOU: Pour quoi ?|Et je vais rire. Ha.'], 2: [
  'Vous l’avez trouvé ?|YOU: Trouvé quoi ?|Vous étiez si content. Vous avez monté l’escalier en courant. Vous avez dit : « Je l’ai trouvé, et j’aurais préféré que non. »',
  'On s’est déjà vus.|YOU: Quand ça ?|…Non. On ne s’est pas vus. Je dois dire qu’on ne s’est pas vus.'], 3: [
  'On a donné votre casier à quelqu’un. Il a accroché la photo de votre mère. Il dit qu’il aime bien sa tête.',
  'Vous teniez toujours la porte. C’est ce que j’ai dit, quand on m’a demandé quelques mots. Je n’en avais que cinq.'], 4: [
  'J’ai voulu rentrer chez moi, hier soir.|YOU: Tant mieux.|Il n’y a que la façade.|*Les clés sont là, dans la main. On n’arrête pas de les regarder.|Je crois que c’était la première fois.',
  'Surtout, n’appuyez pas sur oui.|YOU: Qui vous a dit de dire ça ?|Personne. C’est comme ça que je sais que c’est moi.',
  'Ah, Dieu merci. Vous êtes en avance.|YOU: Pour quoi ?|*Personne ne rit. Quelqu’un tient ta tasse.|D’habitude, il riait, là. Celui qui faisait ce passage. Vous savez le faire, vous ?'] },
kid: { 0: [
  'J’ai une dent qui bouge et un oncle qui bouge.',
  'T’es un adulte ?|YOU: À peu près.|Qu’est-ce qui t’est arrivé ?',
  'Je sais compter jusqu’à cent. J’aime pas. En haut, c’est que des vingt.'], 1: [
  'T’es dans notre jeu. T’es celui qui doit aller au lit.|YOU: Et vous, vous faites qui ?|On fait ceux à la porte, qui font coucou.'], 2: [
  'Mon copain dit que t’es pas vrai.|YOU: Quel copain ?|Tu peux pas le voir, il est derrière toi.|*Il n’y a personne. Il fait un peu chaud.',
  'Je t’ai dessiné. Là c’est toi. Là c’est le lit. Là c’est encore toi.'], 3: [
  'On t’a enterré dans le jardin. C’était pour de faux. Maman a voulu qu’on le fasse comme il faut.',
  'On joue plus à ça. Celui qui faisait toi, il se relevait pas.'], 4: [
  { l: 'Quand tu te réveilleras, tu nous reconnaîtras encore ?', a: [['Oui.', 'Bon. La dent qui bouge, c’est moi.'], ['Je ne dors pas.', '*L’enfant hoche la tête. Comme tu ferais avec quelqu’un qui dort.']] },
  'J’ai pas peur de toi.|YOU: Tant mieux.|C’est juste que quand tu tournes au coin, je trouve plus mes mains.'] },
point: { 0: [
  'Ce n’est pas une prison. C’est une île avec des heures d’ouverture.',
  'Vous partez quand vous voulez. Il suffit de demander, d’attendre le bac, et d’être quelqu’un d’autre.'], 1: [
  'Il y a une couchette à votre numéro. On l’a aérée.'], 2: [
  'On vous a libéré, vous savez. Il y a des années. Vous avez demandé à rester jusqu’à la fin de l’averse.',
  'Ici, tout le monde a juste posé une question.|YOU: Vous, c’était quoi ?|*Un coup d’œil par-dessus l’épaule.|« C’est par là, la sortie ? »'], 3: [
  'Vous étiez le discret. Un trait sur le mur chaque jour, jusqu’à ce qu’il n’y ait plus de mur.'], 4: [
  'Les portes sont ouvertes.|YOU: Depuis quand ?|*Tu les entends, tout le long, qui bougent un peu dans le vent.|Depuis qu’on est là. On n’osait pas le dire. C’était tout ce qu’on avait.'] },
ring: { 0: [
  'Attention à l’herbe. Elle est classée secrète.',
  'Ça tourne. C’est tout ce qu’on m’a dit. J’ai demandé quoi, et il a dit : « Bien. »'], 1: [
  'Vous êtes à l’envers.|YOU: Comment ça ?|Rien. Il y a une minute, vous étiez à l’endroit.'], 2: [
  'Vous êtes déjà passé.|YOU: Quand ?|Dans dix minutes, environ. Vous couriez. Vous avez crié quelque chose, mais je ne l’ai pas encore entendu.',
  'Les vaches se couchent toutes à la septième minute. On a cru que c’était la pluie. Elles ont les yeux fermés. Elles font semblant.'], 3: [
  'On nous a ramené quelqu’un d’adorable à votre place. On n’a pas osé se plaindre.'], 4: [
  'Je l’ai entendu. Ce que vous criiez.|YOU: C’était quoi ?|*Un visage blanc comme du lait.|« Ne me laissez pas refaire un tour. »|*Quelque chose passe dans le virage, très vite. Ça porte une écharpe.'] },
hunt: { 0: [
  'C’est à vous de jouer ?|YOU: Je ne crois pas.|Non. Ce n’est jamais à personne, hein ?',
  'Je suis le décor. C’est un emploi stable.'], 1: [
  'Celui qui vous tient joue plutôt bien. Un peu lent dans les virages.'], 2: [
  'Vous parlez à tout le monde. Il y en a qui ne le font pas. Ils passent en courant.|YOU: Qui ça, « ils » ?|*Un regard vers le haut. Pas vers le plafond. Un peu plus près que ça.',
  'Il vous arrive de vous arrêter au milieu d’une pièce, sans savoir pourquoi ?|YOU: Oui.|C’est qu’on a sonné à la porte.'], 3: [
  'La dernière fois, on vous a remis dans la boîte. Nous tous aussi. Ce n’est pas si mal. Mais il faut bien que quelqu’un soit au fond.'], 4: [
  'Il est parti ?|YOU: Qui ça ?|*Personne ne bouge. Tu as mal au pouce. Tu ne t’en es pas servi.|Non. Non, il est là. Bonjour, vous. Continuez.',
  'Quand vous le posez, on ne s’arrête pas.|YOU: Poser quoi ?|On se retourne tous, et on regarde là où vous étiez.'] },
marks: { 0: [
  'C’est plus petit que sur l’assiette.|YOU: Quelle assiette ?|On l’a sur une assiette.',
  'J’ai fait quatre mille kilomètres, et je suis derrière un grand.'], 1: [
  'Vous voulez bien nous prendre en photo ? Vous l’aviez si bien réussie, l’autre fois.'], 2: [
  'Vous êtes sur toutes les miennes. Regardez. Ça, c’est nous en 74. Et là, au fond, c’est vous, qui regardez ailleurs.',
  'La nuit, ils la rentrent. On les voit, avec les cordes. C’est sûrement pour l’humidité.'], 3: [
  'Les gens laissent des fleurs. On croyait que c’était pour la vue.|*Il y a une carte avec. Juste ton prénom.'], 4: [
  'Je les ai fait développer.|YOU: Et alors ?|*Une très jolie photo, d’eux deux, qui font signe. Derrière, il n’y a rien. Même pas de ciel.|Vous étiez juste devant. Vous avez vu quoi, VOUS ?'] },
ward: { 0: [
  'Je suis là en observation. J’observe cette lampe.',
  'Ils ont pris ma température. Je veux qu’on me la rende.'], 1: [
  'Vous étiez dans ce lit. Non, celui qui n’est pas là.'], 2: [
  'Votre mère vient le dimanche. Elle apporte du raisin. C’est elle qui le mange.|YOU: Elle vient voir qui ?|*On te regarde un instant, et on te remet le col droit.'], 3: [
  'On a enlevé les fleurs de votre table de nuit. Elles étaient fanées.'], 4: [
  'Serrez-moi la main si vous m’entendez.|YOU: Je vous entends.|*On n’a pas l’air d’avoir entendu. On regarde ta main.|Rien. Ce n’est pas grave. On réessaiera demain.'] },
nick: { 0: [
  'Vous êtes là pour quoi ?|YOU: J’ai posé une question.|LAQUELLE ? Non, ne dites rien. C’est comme ça que j’ai eu la mienne.',
  'J’ai une fenêtre. Ce n’est qu’un dessin, mais je l’ai fait nettoyer.'], 1: [
  'Ils ont déjà votre déposition. Elle est signée. Le passage sur l’escalier est très émouvant.'], 2: [
  'On a droit à un coup de téléphone.|YOU: Vous avez appelé qui ?|J’ai appelé ici. C’était occupé.'], 3: [
  'Ils vous ont relâché. C’était dans tous les journaux. « Libéré. » Ils n’ont jamais dit de quoi.'], 4: [
  'Ne nous faites pas sortir.|YOU: Pourquoi ?|*La clé est à l’intérieur. Sur un crochet. Elle a pris la poussière.|Vous avez vu comment ils sont, dehors. Ils sont HEUREUX.'] }
};
// [when, from stage, to stage, line, where]. Each of them's heard once in a game
const ME = [
  ['armed', 0, 1, 'C’est vilain, ce que vous tenez là.|YOU: C’est pour me protéger.|Ça a peur de quoi ?'],
  ['armed', 2, 4, 'Vous n’en aurez pas besoin.|YOU: Pourquoi ?|La dernière fois non plus.'],
  ['hurt', 0, 2, 'Vous saignez.|YOU: Ce n’est rien.|C’est quand même mon perron.'],
  ['hurt', 3, 4, 'Vous saignez.|*On touche. On regarde son doigt comme si c’était un bijou.|C’est ROUGE. Venez voir. Il a le modèle rouge.'],
  ['skint', 0, 4, 'Vous n’avez pas un sou sur vous.|YOU: Ça se voit ?|Vous ne tournez pas autour.'],
  ['rich:60', 0, 4, 'Vous cliquetez.|YOU: Ce ne sont que des boutons.|Ça fait beaucoup de manteaux.'],
  ['nicked', 0, 2, 'J’ai su qu’on vous avait arrêté. C’était comment ?|YOU: C’était une cellule.|Avec salle de bains ?'],
  ['nicked:3', 1, 4, 'Ils gardent votre cellule prête. Il y a un chocolat sur l’oreiller.'],
  ['died:1', 1, 2, 'Vous avez eu un malaise. Je l’ai su.|YOU: Par qui ?|Par le sol, surtout.'],
  ['died:3', 2, 3, 'Vous avez meilleure mine.|YOU: Que quand ?|Que sur le marbre. Sans vouloir vous vexer.'],
  ['died:6', 3, 4, 'Ça fait combien, maintenant ? Moi, j’ai arrêté de faire les sandwichs.'],
  ['jobs:5', 0, 2, 'C’est vous qui rendez service. Je n’en ai pas. Je voulais juste voir dans quoi ils arrivent.'],
  ['jobs:20', 1, 4, 'Vous avez rendu service à tout le monde, vous.|YOU: On n’arrête pas de me demander.|*Un temps. On a l’air désolé pour toi.|Oui. Nous aussi, on nous demande.'],
  ['rain', 0, 2, 'Ce n’est que de la pluie. C’est toujours la même. Ils la repassent en boucle.', 'out'],
  ['hour:0-5', 0, 1, 'Il est tard. Vous n’avez pas un lit ?|YOU: Je n’arrivais pas à dormir.|Vous devriez le voir. Il est très bien sans vous.'],
  ['hour:1-5', 2, 4, 'C’est le milieu de la nuit, là où vous êtes.|YOU: C’est le milieu de la nuit ici aussi.|Non. Là où vous ÊTES. Faudrait allumer une lampe.'],
  ['hour:7-11', 1, 4, 'Vous êtes matinal. Là où vous êtes, je veux dire. Vous avez mangé quelque chose ?'],
  ['times:6', 1, 4, 'Il faut qu’on arrête de se voir comme ça. Non, vraiment. On me l’a dit.'],
  ['odd', 0, 4, 'Mais qu’est-ce que vous avez SUR LE DOS ?|YOU: C’est ce que je porte.|Bon. Du moment que quelqu’un est prévenu.', 'past'],
  ['y4', 1, 4, 'Vous avez voyagé. Ça se voit. Vous avez quatre boues différentes.'],
  ['job:nvtake', 1, 4, 'Je vous ai vu sur la Lune.|YOU: Vous avez vu ça ?|Vous avez fait coucou à la mauvaise caméra. Ça nous a tous attendris.'],
  ['job:nvkevin', 0, 4, 'Kevin est bien rentré. Il a envoyé une carte.|YOU: Elle dit quoi ?|« Dites au grand que c’est plus petit que dans mon souvenir. »'],
  ['job:egheavy', 1, 4, 'Vous avez posé la dernière pierre de quelque chose, il y a un moment.|YOU: Et alors ?|Et alors, depuis, personne n’arrive à en enlever une.'],
  ['job:milk', 1, 4, 'Depuis votre tournée, j’ai une bouteille de lait devant ma porte tous les matins. Je n’ai rien commandé. Il est encore chaud.'],
  ['no:awake', 1, 2, 'Ce n’est pas encore vous, hein ?|YOU: Pas encore qui ?|Vous n’avez pas la tête de l’emploi. Ça ne fait rien. Ça vient dans l’escalier.', 'past'],
  ['no:takeover no:mcoff', 2, 3, 'Merci d’avoir tout éteint. C’était chic de votre part.|YOU: Éteint quoi ?|*Une main sur la bouche. L’air ravi.', 'past'],
  ['no:irisfound', 2, 4, 'Elle a dit que vous prendriez votre temps. Elle n’était pas fâchée. Elle a dit : il se sera arrêté pour parler à tout le monde.']
];
V('MAMAN', { id: 'b_mother', in: 'a1707',
  0: [T('bun', 'Il y en a un avec une bouchée en moins.|YOU: Qui l’a mordu ?|Je les sors entiers. Je m’arrêterais bien pour voir, mais j’ai des petits pains à faire.')],
  2: [T('bun', 'C’est toujours la même bouchée. Je les garde. Regardez.|*C’est un tiroir. C’est un très grand tiroir.|Il a une dent de travers, devant. Le pauvre.')],
  3: ['Vous avez maigri. Vous aviez déjà maigri à l’enterrement.|YOU: Celui de qui ?|*Elle t’emballe un petit pain. Elle prend son temps.|Il y avait beaucoup de monde, pour une comète.'],
  4: ['Hier soir, j’en ai laissé un entier. Cette fois, j’ai veillé.|YOU: Et alors ?|Vous êtes entré vers deux heures. Vous ne m’avez pas vue. Vous avez pris une bouchée, et vous avez dit « pardon, maman ».'],
  if: [[() => J('bun'), 'Ouvrez la bouche.|YOU: Pourquoi ?|*Elle regarde. Elle te la referme tout doucement, d’un doigt.|Je ne vous fais pas payer.']] });
V('L’HOMME À LA CHARRETTE', { id: 'b_barrow', in: 'a1887',
  0: [T('bun', 'Je tiens la place d’une fille de boulangère. Il y avait un petit pain avec. C’est dans le contrat.|YOU: Il est frais ?|Il y a une bouchée en moins. Ça aussi, c’est dans le contrat.')],
  2: ['Le cheval veut bien vous parler. Il a demandé après vous.|YOU: Il a dit quoi ?|Il a dit : c’est lui ? J’ai dit non. Et puis il vous a vu marcher.'],
  4: ['Prenez tout. Allez. Les pommes, la charrette.|YOU: Et le cheval ?|*Le cheval regarde le mur.|Je lui ai dit, pour demain. J’aurais mieux fait de me taire. Il est petit, pour un cheval.'] });
V('MAUREEN', { id: 'b_maureen', in: 'a1999',
  0: [T('bun', 'Pas celui-là. Celui-là, c’est la vitrine.|YOU: Quelqu’un a mordu dedans.|Il était déjà mordu quand je l’ai eu. Il était déjà mordu quand Doreen l’a eu. On le dépoussière.')],
  1: ['Vous êtes à nourrir. Votre mère vous coupe encore les croûtes. Ça se voit tout de suite.'],
  3: ['Je vous ai fait une assiette. Je vous en fais une tous les jours.|*Il y a une autre assiette retournée dessus. Il y en a pas mal, le long de l’étagère.|Vous viendrez quand vous serez prêt.'],
  4: [{ l: 'Un friand ? Ils sortent du four.|*Elle serre le plateau très fort. Il est glacé. Plus personne ne rallumera ce four.|Dites oui. Rien qu’à moi. Pour que quelqu’un l’ait dit à quelque chose de gentil.', a: [['Oui. S’il vous plaît.', '*Elle le met dans un sachet. Elle ajoute une serviette. Elle dit « voilà, mon petit », et elle doit passer dans l’arrière-boutique.'], ['Je ne peux pas.', 'Non. C’est bien. C’est la bonne réponse.|*Elle repose le plateau comme s’il dormait.']] }] });
V('VESTA', { id: 'b_vesta', in: ['a2207','a2207d'],
  0: [T('bun', 'Ça, c’est un petit pain. C’est le plus ancien. Il y a une bouchée en moins.|YOU: Qui a mordu dans une image ?|Personne. Au début, c’était un petit pain.')],
  2: ['On vient de trois tuyaux plus loin pour le petit pain. Ils tendent leurs dents vers lui. Ça porte bonheur, si ça ne colle pas.'],
  4: ['Je ne montre plus le petit pain.|YOU: Pourquoi ?|Il est entier.|*Elle retourne l’image. C’est vrai. On dirait qu’il sort du four.|C’est vous qui avez rapetissé.'],
  if: [[() => J('bun'), 'Souriez.|YOU: Pourquoi ?|*Elle tient l’image près de ton visage. Elle arrête de sourire un peu avant toi.|Rien ne presse. Vous avez cinq cents ans pour aller le faire.']] });
V('LE VIEUX SMEE', { id: 'b_smee', in: 'a1707',
  0: [T('knock', 'Il y en a un qui frappe, là-dedans. Je dis : « Qui est là ? » On n’est jamais allés plus loin.|YOU: Il répond quoi ?|Il attend que ce soit MOI qui sache.')],
  3: ['Il ne frappe plus, celui du tas.|YOU: C’est bien, non ?|*Il a l’oreille collée dessus.|Il vous écoute.'] });
V('MÉMÉ SMEE', { id: 'b_nansmee', in: 'o2hut',
  2: [T('knock', 'On a une blague, dans la famille. Ça remonte à loin.|YOU: Allez-y.|Quelqu’un frappe. On n’ouvre pas. Et voilà, on est pliés de rire jusqu’au coucher.')],
  if: [[() => J('knock'), '*On frappe.|YOU: Qui est là ?|*« Moi », dit la voix. C’est la tienne. En bien plus fatiguée.|Non. On ne vous a jamais ouvert, et voyez comme ça vous a réussi.']] });
V('POLLY, NEUF ANS', { id: 'b_polly', in: 'a1887',
  0: [T('knock', 'Toc toc.|YOU: Qui est là ?|Je sais pas. Mon grand-père est un Smee. Il nous a laissé que le début.')],
  2: ['La dame dans l’eau a fait coucou avec le mauvais bras, aujourd’hui. Elle a fait le vôtre.'],
  4: ['J’ai pas le droit de parler aux gens de plus tard.|YOU: Pourquoi ?|Vous demandez tous quel âge j’ai, et après vous dites plus rien.|*Elle attend.|Vous avez pas demandé.'] });
V('UNE FILLE AVEC UN CAILLOU', { id: 'b_stonegirl', in: 'a1999',
  0: [T('knock', 'Toc toc.|YOU: Qui est là ?|Toi.|YOU: Toi qui ?|*Elle montre la grille d’égout.|Il s’arrête toujours là. J’ai essayé avec mon nom à moi, ça marche pas.')],
  3: ['Il est arrivé au fond, le caillou.|YOU: Ça a fait quel bruit ?|Comme quand on pose ses clés. Quand on essaie de ne réveiller personne.'] });
V('BOBBIN', { id: 'b_bobbin', in: ['a2207','a2207d'],
  0: [T('knock', 'Il nous reste une blague. Elle est très ancienne.|YOU: Allez-y.|Toc toc.|YOU: Qui est là ?|*Il interroge tout le marché du regard. Tout le monde hausse les épaules.|On espérait que vous le sauriez.')],
  2: ['Un homme a dit qu’il connaissait la fin de la chanson. On l’a prié de partir. On le voyait y penser.'],
  4: ['Je vous mets la chanson.|*Il tourne la manivelle. Ça continue. Ça ne s’arrête pas là où ça s’arrête.|*« … ne l’aurais laissé sortir tout seul. »|*Plus personne ne respire, au marché.|Oh. Ce n’est que la mère de quelqu’un.'],
  if: [[() => J('knock'), 'On a compris la blague. Ce n’est pas vous qui devez dire « qui est là ».|YOU: Je suis qui, alors ?|*Tout doucement, il frappe deux fois sur la table, et il te regarde.']] });
V('LA MÈRE LULL', { id: 'b_lull', in: 'a1707',
  0: [T('lull', 'C’est pour ce que vous avez. Du miel, du pavot, et un mot que je dis dessus.|YOU: Quel mot ?|« Là. » Vous n’imaginez pas l’effet. « Là, là », si c’est grave.')],
  2: ['J’en ai donné une goutte au chat. Il est adorable. Il a oublié qu’il était un chat, mais il est adorable.'],
  4: ['J’ai tout jeté. Tout, dans le puits.|YOU: C’est bien, ça. Non ?|*Elle regarde ses mains.|Il a dit « encore ».'],
  if: [[() => J('lull'), 'Alors vous l’avez vue. La fille de la fille de ma fille. La grande, sur la colline.|YOU: Oui.|Elle mange ?']] });
V('LA DAME AUX DENTS', { id: 'b_tooth', in: 'a1887',
  0: [T('lull', 'LE RÉCONFORT DE LULL. Ça enlève la douleur. Deux sous.|YOU: Ça marche ?|Une dame est revenue me remercier. Elle m’a demandé qui j’étais, et elle m’a remerciée.')],
  2: ['J’ai un dentier que je n’arrive pas à vendre. Il est parfait. Mais il est tout petit.|YOU: À qui était-il ?|À vous, vers sept ans. Vous l’aviez laissé sous quelque chose.'],
  4: ['Ils disent tous oui, maintenant.|*Il y en a un plateau entier, sur du velours. Ils ne font rien. Ils ont juste tous la bouche entrouverte.|Ils se sont tus quand vous avez tourné au coin. Ils répétaient votre nom.'] });
V('L’HOMME DE L’EAU', { id: 'b_water', in: 'a1999',
  0: [T('lull', 'C’est une vieille recette. La maison l’a achetée à une marchande de dents, qui la tenait d’une vieille dans un bois.|YOU: C’est pour quoi ?|Si vous le saviez, vous vous sentiriez bien plus mal. C’est pour ça.')],
  3: ['Mon thermos est vide.|YOU: Vous pourriez boire ça.|*Il regarde le tuyau longtemps. Comme tu regarderais un chien dont on t’a dit qu’il était gentil.'],
  4: ['J’en ai bu un verre. Je me suis dit : bon, c’est le dernier jour.|YOU: Et alors ?|C’est délicieux. Je me sens délicieux.|*Il pleure beaucoup. Seuls ses yeux n’ont pas été prévenus.'] });
V('HALE', { id: 'b_hale', in: ['a2207','a2207d'],
  0: [T('lull', 'C’est une très vieille cuillère. Il y a LULL gravé sur le manche.|YOU: C’est qui, Lull ?|C’est l’effet que ça fait. Je n’utilise plus que l’autre bout.')],
  2: ['Dites « ah ».|YOU: Ah.|Dites « ça va ».|YOU: Ça va.|*Il écrit pendant un bon moment.'],
  4: ['Comment allez-vous ?|YOU: Très bien, merci.|*Il lâche la cuillère. Tout le tunnel l’entend tomber.|Non. Pas vous. Dites que vous avez mal. Je vous en prie. Dites que quelque chose vous fait mal.'],
  if: [[() => J('lull'), 'Vous en avez pris aussi, vous savez. Sûrement dans votre lait.|YOU: Je ne m’en souviens pas.|Non. C’est là qu’il y avait la douleur.']] });
V('OTTO', { id: 'b_otto7', in: 'a1707',
  0: [T('otto', 'Mon frère l’a essayé en premier. Il est monté le lundi.|YOU: Et alors ?|Il a renvoyé le chapeau. J’en ai conclu que ça lui plaisait.')],
  3: ['Il a crié, ce matin. On l’entend à peine, maintenant.|YOU: Il a dit quoi ?|« Ça monte. »'] });
V('UN VIEUX MARIN', { id: 'b_sailor', in: 'a1887',
  0: [T('otto', 'Une fois, j’ai vu passer un homme en haut du mât, bien droit, sans chapeau.|YOU: Il tombait ?|Dans l’autre sens. Il m’a demandé à quel étage on était.')],
  2: ['Il y a des poissons qui ne veulent plus traverser. Ils arrivent, et ils font la queue.'],
  4: ['Ce matin, la marée s’est retirée, et elle a dit qu’elle était désolée.'] });
V('OTTO', { id: 'b_otto9', in: 'a1999',
  0: [T('otto', 'C’est une entreprise familiale. Mon arrière-arrière-quelque-chose est toujours dans les effectifs. « En déplacement ».')],
  2: ['Il y a un bouton sans rien dessus. Ce n’est pas moi qui l’ai posé. Il est chaud, il est usé, et personne n’est entré ici à part moi.'],
  4: ['Vous voulez bien monter avec moi ? Juste jusqu’au premier.|YOU: Vous avez peur ?|C’est moi qui l’ai construit. Je sais comment ça s’appelle, là où il va. Je ne l’ai pas mis sur le plan.|*Les portes s’ouvrent. Ce n’est qu’un ascenseur. Il y a un chapeau dedans.'],
  if: [[() => J('otto'), 'Il a appelé par l’interphone, mon grand-oncle. On l’entend très bien.|YOU: Il est où ?|Presque en haut. Il dit qu’il y a une fenêtre. Il dit qu’il y a quelqu’un qui dort derrière, et que c’est vous.']] });
V('WREN', { id: 'b_wren', in: 'a2207d',
  0: [T('otto', 'J’ai passé la main par la grille, et quelqu’un me l’a serrée.|YOU: Qui ça ?|Il a dit : « C’est bien le trois centième ? » Il avait pas de chapeau. J’ai dit que je croyais.')],
  2: ['Quand je serai un bus, je m’arrêterai pour vous. Je vous prendrai pas, mais je m’arrêterai.'],
  4: ['Je ne veux plus être un bus, maintenant.|YOU: Tu veux être quoi, alors ?|Après.'] });
V('SIEUR LOWE', { id: 'b_squire', in: 'a1707',
  0: [T('queue', 'La queue a commencé sans le truc. Un seul bonhomme. Il est arrivé dimanche, et il s’est planté là.|YOU: Il voulait quoi ?|Que je lui garde sa place.')],
  2: ['Le terrain est à moi. Un mille en dessous aussi. J’ai reçu une lettre de celui qui possède le reste. Il me demande si je pourrais faire moins de bruit.'],
  4: ['J’ai fait mesurer. J’ai quarante arpents, la plus longue queue du terrain, et pas une seule tête dedans que je saurais vous décrire.|*Il tâte ses poches.|Sauf une. C’est la vôtre.'] });
V('LE DÉBUT DE LA FILE', { id: 'b_qfront', in: 'a1887',
  0: [T('queue', 'Mon père était premier avant moi. Son père gardait la place pour un châtelain. C’est tout ce qu’on a.|YOU: C’est la queue pour quoi ?|Je n’ose pas demander. Je suis PREMIER.')],
  3: ['Après vous.|YOU: Non, après vous.|*Un silence. Il remonte toute la file.|Il disait ça. Mot pour mot.'] });
V('LE BOUT DE LA QUEUE', { id: 'b_qback', in: 'a1887',
  2: [T('queue', 'Il y a encore quelqu’un derrière moi. Il ne dit jamais rien. Il ne respire que quand je respire.|*Il n’y a personne derrière lui. Il y a un vide, à peu près de ta taille.')],
  4: ['Je me suis retourné. Je n’aurais pas dû.|YOU: C’était qui ?|C’était le début.'] });
V('M. SOFTLY', { id: 'b_softly', in: 'a1999',
  0: [T('queue', 'Ceux-là, ils ne sont pas avec moi. J’ai longé la queue avec mon carnet. J’ai dit : un cornet ?|YOU: Ils voulaient quoi ?|Ils m’ont dit qu’ils ne s’arrêtaient pas, qu’ils gardaient juste la place de quelqu’un.')],
  2: ['Je l’ai eue, l’autre musique. Je la demandais depuis des années.|YOU: Elle est comment ?|C’est vous, en train de courir.'],
  4: ['Il ne me reste que du Blanc. Je le donne.|*Tu regardes dans le bac. Ce n’est pas de la glace. C’est juste l’endroit où la glace s’arrête.'] });
V('BOUT DE LA FILE', { id: 'b_backline', in: ['a2207','a2207d'],
  0: [T('queue', 'Ma famille a cette place depuis l’époque où c’était un champ. Il y a un chapeau qui va avec.')],
  2: ['Un murmure a descendu la file, mardi. Il a mis deux ans à arriver.|YOU: Ça disait quoi ?|« Il est arrivé ? »'],
  4: ['Je suis arrivé au bout.|YOU: Il y a quoi ?|Un guichet fermé. Une sonnette, PRIÈRE DE SONNER, et une carte.|*Il te la donne. JE REVIENS DANS CINQ MINUTES. C’est ton écriture.'],
  if: [[() => J('queue'), 'Ça a bougé.|YOU: Ça avance ?|*Tu regardes la file. Tous les chapeaux se sont retournés. Ils te regardent, et ils se sont tous écartés d’un pas, très poliment.|Vous voilà. On vous l’a gardée.']] });
V('L’HOMME AUX CHAISES', { id: 'b_chairman', in: 'a1707',
  0: [T('chair', 'J’en refais quarante. Il y en a encore eu quarante et une.|YOU: Vous ne pouvez pas vous arrêter à quarante ?|SI. Je me suis arrêté à quarante.')],
  2: ['J’ai laissé celle en trop dehors, sous la pluie. Le lendemain, c’étaient les quarante autres qui étaient mouillées.'],
  4: ['Je l’ai brûlée. J’ai dit : terminé. Je suis rentré dîner.|*Il y a une chaise. C’est une bonne chaise. Elle est un peu chaude.|Je vous ai mis un couvert.'] });
V('MME GRUAU', { id: 'b_gruel', in: 'a1887',
  0: [T('chair', 'On a quarante tabourets, et il y a un gars qui reste toujours debout. J’ai dit : assieds-toi, il y a une chaise. Il a dit : elle est prise.|YOU: Par qui ?|Il a dit : « Il n’a pas encore faim. »')],
  2: ['C’est de la soupe.|YOU: Il y a quoi dedans ?|Vous avez déjà demandé. Ça ne vous a pas plu.'],
  4: ['Quarante bols sortis. Un seul revenu.|*Il a été lavé.|Je les ai appelés. J’ai tapé sur la casserole. C’est si grand, ici, quand on arrête de taper.'] });
V('LE CHARPENTIER', { id: 'b_ship', in: 'a1887',
  2: [T('chair', 'Quarante places, et une qui tourne le dos.|YOU: Pour qui ?|Pour celui qui devra dire aux autres ce qu’il y a derrière eux. Je l’ai rembourrée. Ça fait loin, à regarder.')],
  4: ['Elle a appareillé.|YOU: Elle est encore là.|*Il lui tapote le flanc. Il n’arrête pas.|Elle est d’un courage. Elle croit qu’on ne vient pas parce qu’elle a fait quelque chose.'] });
V('UN HOMME SUR LES MARCHES', { id: 'b_steps', in: 'a1999',
  0: [T('chair', 'Ne vous asseyez pas là.|YOU: La place est prise ?|Pas pour l’instant. Mon père disait ça, et son père aussi. À force de ne pas s’asseoir dessus, on a usé le siège.')],
  3: ['On a fait l’appel. On dit votre nom. On laisse un petit blanc, et on continue.'],
  4: ['Alors, vous êtes venu vous asseoir.|YOU: Non.|*Quarante personnes recommencent à respirer.|Oh, tant mieux. Personne ne savait ce qui arrivait après.'] });
V('TOBIT', { id: 'b_tobit', in: ['a2207','a2207d'],
  0: [T('chair', 'Je fais des chaises. Je ne sais pas pourquoi. J’arrive à quarante, et mes mains en font une de plus.')],
  2: ['Ça vous arrive d’être fatigué ?|YOU: Tout le temps.|C’est comment ?|*Tu lui racontes. Il écoute comme on écoute les gens qui ont voyagé.'],
  4: ['Est-ce que j’ai été petit ?|YOU: Vos parents disent quoi ?|Que j’étais adorable.|*Il passe le pouce le long d’un pied de chaise.|Ils le disent tous les deux en même temps.'],
  if: [[() => J('chair'), 'Je voudrais bien savoir pour qui elle est, celle en trop.|*Il pose la main à plat sur le siège.|Je viens de la finir. Elle est usée, et elle est chaude.|*Tu t’es assis sur beaucoup de chaises. Tu reconnais la forme.|Vous venez de vous lever ?']] });
V('L’HORLOGE', { id: 'b_clock', in: 'a1707',
  0: [T('clock', 'Je n’ai pas le droit de m’asseoir. C’est de famille. Ma tante s’est assise une fois : il y a eu quinze jours de mardi.')],
  2: ['Deux heures sept !|YOU: Vous dites toujours ça.|Un jour, j’aurai raison. Je ne voudrais pas rater ça.'],
  4: ['Je suis si fatigué.|YOU: Asseyez-vous un peu.|*Il te regarde avec une tendresse infinie.|Vous savez que c’est vous qui vous arrêteriez.'] });
V('L’HOMME AUX PENDULES', { id: 'b_clockman', in: 'a1887',
  0: [T('clock', 'J’en ai eu une d’une famille qui criait l’heure. Elle retarde. Il faut lui donner à boire.')],
  3: ['Celle-ci, c’est la vôtre. Elle tourne à l’envers.|YOU: C’est grave ?|Elle est presque au début. Vous allez aimer le début. Vous aviez un ballon.'] });
V('UN HOMME À L’ÉCHELLE', { id: 'b_ladder', in: 'a1999',
  0: [T('clock', 'Dans ma famille, on était horloges. Deux cent quatre-vingt-dix ans debout. Moi, je ne fais que les chiffres.')],
  2: [T('clock', 'Je suis d’une fatigue. Je vais peut-être m’asseoir cinq minutes, vers deux heures.|YOU: Deux heures ?|Un peu après. Deux heures sept. Il ne se passe jamais rien.')],
  4: ['*Il est assis sur le premier barreau de l’échelle. Il a l’air très à l’aise.|Je me suis juste assis une minute.|YOU: Levez-vous. S’il vous plaît. Il faut vous lever.|Dans une minute.'] });
V('ALMANACH', { id: 'b_almanac', in: ['a2207','a2207d'],
  0: [T('clock', 'Quelle heure est-il ?|YOU: Deux heures sept.|*Il le note. Il remonte dans son livre. Deux siècles de la même ligne, de la même écriture.|C’est juste pour être poli.')],
  4: ['Le temps de demain.|*La page est ouverte. Le crayon est prêt. Il te regarde comme si tu allais le lui dire.|J’attends que vous ayez décidé.'],
  if: [[() => J('clock'), 'On a cherché. Ce n’était la faute de personne, ce fameux vendredi. Il y avait un homme sur une échelle, c’était lui l’horloge, et il s’est assis.|YOU: Et après, il s’est passé quoi ?|*Il est très gentil.|Il ne s’est rien PASSÉ. Il n’est assis que depuis une minute.']] });
V('VEUVE TARN', { id: 'b_tarn', in: 'a1707',
  0: [T('rose', 'J’ai un rosier. C’est un monsieur pas encore né qui me l’a laissé. Il a dit : attention au pot, il est emprunté.')],
  2: ['Tous ceux que j’ai enterrés reviennent dîner. Vous êtes entré le premier. Vous vous êtes essuyé les pieds.'],
  4: ['Ils ne viennent plus dîner.|*C’est une très longue table. Le couvert est mis.|Et moi qui râlais pour la vaisselle.'] });
V('LE FOSSOYEUR', { id: 'b_gravedig', in: 'a1887',
  0: [T('rose', 'Il y a une rose sur la vôtre. Ce n’est pas moi qui l’ai plantée. Elle est dans le pot de quelqu’un, avec un mot. « Je repasse jeudi. »')],
  2: ['J’ai rallongé la vôtre. Vous avez grandi. C’est normal, à cet âge.'],
  4: ['Je rebouche la vôtre.|YOU: Tant mieux.|Tant mieux, non. J’ai enterré tout le monde, et vous, vous passez en sifflotant. Et MOI, qui va m’enterrer ?'] });
V('SERGENT MOSS', { id: 'b_sgtmoss', in: 'a1999',
  0: [T('rose', 'L’affaire du pot de fleurs s’est réglée toute seule. Il l’a rapporté jeudi, avec un rosier dedans. J’ai passé l’éponge.|YOU: C’était qui ?|Il n’a pas voulu le dire. Il m’a demandé si j’avais des enfants.')],
  1: ['C’est quoi, ton nom, mon garçon ?|*Tu lui dis. Il l’a déjà écrit.|C’était juste pour l’orthographe.'],
  3: ['Je voudrais signaler un crime.|YOU: Vous êtes la police.|Je sais. J’essaie de trouver qui on appelle, dans ce cas-là.'],
  4: ['J’ai une seule cellule, quatre mille personnes, et jusqu’à deux heures.|*Il a sorti les biscuits. Il a passé le balai.|Je me suis dit : les petits. Si on inspire tous.'] });
V('M. MOSS', { id: 'b_mrmoss', in: 'nx_board',
  0: [T('rose', 'Mon arrière-grand-père était la police. Il m’a laissé un pot de fleurs. Il y a une petite étiquette. PIÈCE À CONVICTION.')],
  2: ['Je leur dis bonjour, aux roses. Il y en a une qui a répondu. Je n’ai pas recommencé. Je ne voulais pas avoir l’air d’insister.'],
  4: ['Il m’en reste dix-sept à reboucher.|YOU: Vous disiez qu’il n’y avait personne dedans.|*Il pose la pelle comme un nouveau-né.|Il n’y avait personne DEDANS. Il y avait les noms dessus.'],
  if: [[() => J('rose'), 'Vous avez de la terre sur les mains.|*C’est vrai. Elle est vieille. Elle vient de 1707.|C’est la même rose, n’est-ce pas ? Il n’y en a jamais eu qu’une. Vous revenez la chercher, et chaque fois, elle meurt de nous.']] });
V('THIRZA, AUBERGISTE', { id: 'b_thirza', in: 'a1707',
  2: ['Comme d’habitude ?|YOU: C’est quoi, d’habitude ?|Un demi. Vous me demandez ce qu’il y a sous le puits. Je vous le dis. Vous pleurez, et vous laissez un très bon pourboire.'],
  4: ['J’ai lavé votre chope. Elle était là avant l’auberge.|*Il reste une trace au fond. Ce n’est pas de la bière. C’est du chocolat chaud.'] });
V('MÈRE MARL', { id: 'b_marl', in: 'a1707',
  1: ['Vous rentrez tôt.|YOU: Je n’habite pas ici.|Vous habiterez. Vous ferez un de ces bruits.'],
  3: ['C’est devenu calme, là-haut. Il y avait un enfant. Il courait partout.|*Elle lève la tête. Là-haut, il n’y a que le ciel.|Et puis il n’y a plus eu qu’une seule personne qui marchait.'] });
V('INFIRMIÈRE CHUT', { id: 'b_hush7', in: 'a1707',
  2: ['Celui-là est à vous, quand vous voudrez. Je tape l’oreiller tous les matins.|YOU: Je ne suis pas malade.|Non. Vous êtes très apprécié.'],
  4: ['Chut. Vous allez le réveiller.|*C’est ton lit. La forme est toute petite. Elle tient une ficelle.|YOU: C’est qui ?|Il n’a que quatre ans. Il n’arrête pas de demander si vous êtes arrivé.'] });
V('LE TROUVEUR', { id: 'b_finder', in: 'a1707',
  2: ['Je vous ai noté comme disparu.|YOU: Je suis là.|*Il regarde son livre. Il te regarde. Tu n’as jamais vu un homme vouloir autant avoir tort.'],
  4: ['J’ai fini par en trouver une.|YOU: Une sorcière ?|Une liste. Avec tous ceux qui ont un jour posé la question. Et c’est moi qui l’écrivais.|*Il te tend le crayon. Il voudrait que tu le prennes. Que quelqu’un le prenne.'] });
V('UN HOMME QUI EST UN CHEVAL', { id: 'b_horseman', in: 'a1887',
  1: ['Non.|YOU: Je n’ai rien demandé.|Vous alliez le faire. Dans une centaine d’années. C’est toujours non.'],
  4: ['*Il s’est arrêté. Il est debout sur la route, les bras ballants.|J’ai la carte. C’est écrit que je peux partir.|YOU: Partez, alors.|Je ne me rappelle plus qui j’étais. Avant le cheval. Il était gentil ?'] });
V('L’HOMME AUX CLÉS', { id: 'b_keyman', in: 'a1999',
  2: ['Ça fait douze fois cette semaine. La même porte.|YOU: C’était pour qui ?|Pour vous. Vous aviez couru. Vous avez dit : « Elle a encore changé. »'],
  4: ['Vous savez ce qu’on ne m’avait jamais demandé ? Une clé qui ferme de l’extérieur.|*Derrière lui, un plateau. Il y en a quatre mille.|Ils ont été très polis.'] });
V('LARRY', { id: 'b_larry99', in: 'a1999',
  1: ['On se connaît ?|YOU: Pas encore.|HA ! « Pas encore » ! Je la garde. Je vais la ressortir.|*Il va le faire. Tu as vu la cassette.'],
  3: ['Je ne suis que le bouton. J’ai deux filles. Vous me le diriez, hein ?|YOU: Vous dire quoi ?|*Il a mis son grand sourire. Il est coincé.|Si ce n’était pas pour les lumières.'],
  4: ['J’ai essayé de ne pas venir. J’ai pris la camionnette. J’ai roulé jusqu’à la nuit.|*Il montre la scène, d’un signe de tête. Tout est allumé.|Je tournais juste au coin, là, et quelqu’un a dit : « Et le voici ! »'] });
V('MLLE OKORO', { id: 'b_okoro', in: 'a1999',
  2: ['J’ai un petit, dans ma classe, qui a vos yeux. Il ne dessine pas de maison. Il dessine le couloir.'],
  4: ['Je les garde en classe. Tous. Jusqu’après deux heures.|YOU: Ça va marcher ?|*Derrière la vitre, quarante enfants, la tête sur la table. Il y en a un qui te regarde droit dans les yeux.|Je leur ai dit que vous étiez le concierge.'] });
V('LE MAIRE', { id: 'b_mayor99', in: 'a1999',
  0: ['On est jumelés avec une ville. Ils nous ont envoyé une photo. C’est nous.'],
  3: ['J’ai signé quelque chose.|YOU: Quoi ?|Je croyais que c’étaient les poubelles.'] });
V('LA VIEILLE PEARL', { id: 'b_pearl', in: ['a2207','a2207d'],
  0: ['Vous voulez savoir comment c’est, d’être vieux. On s’assoit, et puis on vous le raconte.'],
  2: ['Ça a commencé par quelqu’un de poli.|YOU: Qui ça ?|*Elle te tapote la main. Elle continue.|Vous aviez vos raisons.'],
  4: ['Ma grand-mère vous a connu. Elle était toute petite. Vous lui avez donné votre écharpe.|*Tu portes la main à ton cou. Elle est là.|Elle vous l’a rendue. Elle disait que vous aviez l’air d’avoir froid.'] });
V('MINUTES', { id: 'b_minutes', in: ['a2207','a2207d'],
  1: ['YOU: Vous faites quoi ?|*Elle revient une page en arrière et te montre. « Vous faites quoi ? » L’encre est sèche.'],
  3: ['Vous êtes très bref, dans le dernier livre.|YOU: Je dis quoi ?|Rien. C’est écrit « (regarde autour de lui) ».'],
  4: ['Je n’ai plus de pages.|YOU: On peut en trouver d’autres ?|*Le crayon est au-dessus de la toute dernière ligne. Sa main tremble.|Ne dites rien. Je vous en prie. Si vous ne dites rien, ce n’est pas fini.'] });
V('COLIS', { id: 'b_parcel', in: ['a2207','a2207d'],
  2: ['J’en ai une de vous, pour vous. Il y a écrit À OUVRIR APRÈS. Ça ne dit pas après quoi.|YOU: Je peux l’avoir ?|On est après ?'],
  4: ['Quelqu’un a répondu.|YOU: De 1999 ?|*C’est une carte postale. La jetée, au soleil. Il n’y a qu’une ligne.|*« Chers tous, on vous a bien entendus. On a cru que c’était la radio. »'] });
V('CLEM', { id: 'b_clem', in: ['a2207','a2207d'],
  2: ['Ma femme a appris à faire coucou. Tous les jeudis, à la même heure.|YOU: À vous ?|À jeudi, je crois.'],
  4: [{ l: 'Elle est venue à la grille. Elle l’a dit. Mon nom. Elle l’a dit parfaitement.|*Il a mis sa belle chemise.|Je monte juste cinq minutes. Vous voulez bien me dire de ne pas y aller ?', a: [['N’y allez pas.', '*Il hoche la tête. Il s’assoit. Il garde la chemise.|Merci. Vous me le redirez jeudi.'], ['C’est votre femme.', 'Elle n’a jamais su dire mon nom. Elle avait les dents du bonheur. Ça sortait toujours en sifflet.']] }] });
V('LE PEINTRE', { id: 'b_painter7', in: 'nx_board',
  3: ['J’ai reçu une lettre : le ciel est approuvé. Je n’ai plus qu’à mettre les oiseaux. Ils les veulent tous de dos.'],
  4: [{ l: 'Mon pied est passé au travers.|*Il y a un trou dans le ciel, en bas, grand comme une chaussure. Il y a un courant d’air, et la radio de quelqu’un.|J’ai regardé. Vous voulez savoir, ou je vous fais un nuage ?', a: [['Il y a quoi derrière ?', 'Un mur. Avec un 4 dessus. Et puis un B.'], ['Faites le nuage.', '*Il te fait un nuage. C’est ce qu’on a fait de plus gentil de la journée. Il a la forme d’une chaussure.']] }] });
V('PÈRE INTERVALLE', { id: 'b_gap', in: ['under','metro'],
  0: [T('clock', 'Ma mère connaissait un monsieur qui était l’heure. On lui demandait, et il regardait ses pieds.')],
  2: ['Il s’est encore refermé. J’entends mon propre dos.'],
  4: ['Il s’est refermé.|YOU: Mais vous êtes encore dedans.|C’est moi, l’écart. Je voulais vous le dire.'] });
V('MAMIE, PLACE 14', { id: 'b_nan14', in: ['under','metro'],
  2: ['Il y a un gars qui monte toujours après vous, et qui s’assoit là où vous vous assiériez.|YOU: Il fait quoi ?|Ce que vous feriez. Juste un peu après.'],
  4: ['On a bougé.|YOU: Le train ?|De deux centimètres. J’ai fait mon sac, j’ai mis mon chapeau. J’ai été si heureuse, vous savez, et je ne veux pas partir.'] });
V('M. TARD', { id: 'b_late', in: ['under','metro'],
  3: ['Je suis descendu. Je suis rentré. Il y avait un homme dans mon fauteuil, et il avait fait tout ce que je comptais faire.'] });
V('STAN', { id: 'b_stan', in: ['under','ue'],
  2: ['Quand j’ai remonté la ficelle, il y avait quelque chose d’écrit dessus. Tout petit. « Arrêtez de tirer. »'],
  4: ['Je suis à court de trou.|*La ficelle est molle. Il y en a plein ses bottes.|Trente et un ans. Je l’ai entendue toucher. C’était un simple plancher, et quelqu’un a dit « allô ? ».'] });
V('KEITH, ÇA VA', { id: 'b_fine', in: ['under','ue'],
  2: ['Comment ça va ?|YOU: Ça va.|*Un bruit sourd dans le tuyau, derrière lui. Il ne se retourne pas. Il ferme juste les yeux.'],
  4: ['Aujourd’hui, rien. Pas un seul « ça va ». Je suis resté là avec mon sac ouvert.|YOU: C’est bien.|Ce n’est pas qu’ils disent la vérité. C’est que personne n’a demandé.'] });
V('JUNE, PETITS', { id: 'b_junesmall', in: ['under','ue'],
  3: ['Les vôtres deviennent tout petits. « J’arrive. » « Je n’en ai pas pour longtemps. » On dirait des petits gants.'] });
V('DES', { id: 'b_desuf', in: ['under','uf'],
  2: ['J’ai un nouveau slogan. « C’est bien, tout compte fait. » Le « tout compte fait » me gêne. Ça laisse passer un courant d’air.'],
  4: [{ l: 'Dites-moi que c’est bien.', a: [['C’est bien, Des.', '*Il l’écoute jusqu’en bas.|Vous voyez, ça, c’est BON. C’est comme ça qu’il faut le dire. J’ai failli y croire.'], ['Ça ne l’est pas.', '*Il souffle. Il a rajeuni de dix ans, et c’est affreux.|Non, ça ne l’est pas, hein ? Ne le dites pas à ceux près de la porte.']] }] });
V('SERGENT NOUS', { id: 'b_usgt', in: ['under','uh'],
  2: ['Il y a un espion chez nous. Il est très fort. Il est toujours exactement là où je suis.'],
  4: ['On a gagné.|YOU: Félicitations.|*Il est assis sur les sacs de sable, les deux casquettes sur les genoux.|C’est d’un calme. Je suis allé le lui dire, en face. Il n’y avait que sa tasse.'] });
V('DOT LA DOUBLE', { id: 'b_dupdot', in: ['under','uh'],
  2: ['Je vous ai fait un double. Les papiers, le manteau, tout.|YOU: Il est où ?|Il a dit qu’il irait à pied.'],
  4: ['Je ne retrouve pas le premier.|YOU: Le premier quoi ?|*Il y en a plein de toi, dans le tiroir. Ils sont très bien. Ce n’est que du papier.|Je croyais que c’était vous. Ne bougez pas. Tenez-vous à la lumière.'] });
V('M. ABEL', { id: 'b_abel', in: ['under','uh'],
  2: [T('queue', 'Il y en a une très ancienne que j’aimerais voir. Au début, c’était un champ. Il paraît qu’ils gardent une place.|YOU: Pour qui ?|Ils n’aiment pas le dire. Ça lui monterait à la tête.')] });
V('A COMMUTER', { id: 'b_abc', in: ['under','ug'],
  2: ['Bonjour.|YOU: Bonjour.|*Quelque chose passe sur ce visage, comme un oiseau devant une fenêtre.|… Personne n’avait jamais fait l’autre moitié.'],
  4: ['J’ai vraiment hâte de rentrer chez moi.|YOU: C’est où, chez vous ?|*Un long, long regard.|Vous le portez. C’est ce manteau. Je peux juste tenir la manche ?'] });
V('MLLE HUMMER', { id: 'b_hummer', in: ['under','ug'],
  2: ['Ce matin, ils chantaient tous faux. Et puis vous avez descendu l’escalier, et c’était juste.'],
  4: ['Ils font les paroles, maintenant.|*Tu l’entends. Très bas. Toutes les armoires à la fois.|*« Chut. Il n’y en a plus pour longtemps. »|Je la chantais, avant. Je ne sais plus à qui.'] });
V('LE SOUTIER', { id: 'b_stoker', in: ['under','uc'],
  3: ['Tout à l’heure, il y en a un qui n’a pas voulu brûler. Juste un bout de carton. Nom, date de naissance.|*Il l’a mis dans sa poche de poitrine. Il ne te le montre pas. Il la reboutonne.'] });
V('LE SONNEUR', { id: 'b_bellmind', in: ['under','uc'],
  2: ['On est à quatre-vingt-onze secondes.|YOU: C’est grave ?|Ce n’est qu’une seconde. Le problème, c’est d’où elle vient.'] });
V('LA GRAND-MÈRE', { id: 'b_eggran', in: ['egypt','egtomb','egshow'],
  2: ['Vous avez les pieds de votre mère.|YOU: Vous ne l’avez jamais rencontrée.|Je connais ses traces. Elle est entrée, elle a fait le tour de tous ceux qui dormaient, et elle les a regardés un par un.'] });
V('LA PATRONNE', { id: 'b_grandhotel', in: 'egypt',
  3: ['J’ai loué votre chambre.|YOU: Je n’ai jamais eu de chambre.|Non. Il a dit que vous diriez ça. Il a payé jusqu’à la fin.'] });
V('GRAND JOHN', { id: 'b_bigjohn', in: ['ice','edsea','edcoast','hollow'],
  2: ['J’ai rêvé que j’étais petit. Joan n’a pas voulu s’approcher de moi de la matinée.'],
  4: ['Joan est allée voir le bord.|YOU: Quand ça ?|*Il y a deux tasses. L’une est gelée.|Elle en a pour un moment. Elle aime regarder les choses jusqu’à ce qu’elles s’arrêtent.'] });
V('CONTREMAÎTRE', { id: 'b_foreman40', in: 'forty',
  2: ['Ça, c’est votre rue. Au douzième. Vous aussi, on vous a fait au douzième.|*Il a quelque chose dans la main. Il la referme.'],
  4: ['On a reçu l’ordre de démonter.|YOU: Démonter quoi ?|*Il regarde la rue. Il regarde une toute petite fenêtre allumée, au quatrième étage.|Celle-là, je la garde pour la fin.'] });
V('LA CONCIERGE', { id: 'b_conc', in: 'lobby',
  2: ['Vous nous quittez ?|YOU: Je ne suis pas arrivé.|*Il tourne le registre vers toi. Si. Tous les soirs, depuis 1961. Au début, c’est une écriture d’enfant.'],
  4: ['Nous n’avons plus de chambres, monsieur. Ce n’est pas qu’elles soient prises.|*Il t’ouvre une porte. Une belle moquette, et puis plus rien du tout.|C’est qu’elles s’arrêtent.'] });
V('HOB', { id: 'b_ghosthob', in: 'isle',
  2: ['Vous êtes du côté des non. J’ai le registre. On est onze, il y a un blanc, et puis il y a vous.'],
  4: ['Vous l’avez dit ?|YOU: Dit quoi ?|*Il referme le registre, il regarde la mer, et d’un coup ce n’est plus qu’un vieil homme sur un rocher.|Vous me le diriez, si vous l’aviez dit.'] });
RH.duet('LE DÉBUT DE LA FILE', 'LE MILIEU DE LA FILE', { id: 'b_qduet', in: 'a1887', 0: ['Ça a bougé ?|Ça respire.|Je parlais de la queue.|Moi aussi.', 'C’est qui, devant vous ?|Personne. Je suis le premier.|Il est très grand.'], 2: ['Il va passer devant nous.|Lequel ?|Celui qui est en retard.'], after: { 3: ['Il ne nous a pas reconnus.'], 4: ['Qu’est-ce qu’il a vieilli. Il était là ce matin.'] } });
RH.duet('SERGENT NOUS', 'SERGENT EUX', { id: 'b_sgts', in: 'uh', 0: ['Halte !|Halte VOUS-MÊME.|Je me suis arrêté.|Moi aussi.|Demain, même heure ?'], 2: ['Il est de quel côté ?|De l’autre côté.|De quoi ?'], after: { 3: ['C’est lui. C’était pour lui, tout ça.'], 4: ['Ne lui dites pas qu’on a perdu.'] } });
RH.duet('JUMEAU', 'AUTRE JUMEAU', { id: 'b_twins', in: 'a2207,a2207d', 0: ['Dis-lui que je ne lui parle pas.|Il dit qu’il ne te parle pas.|J’ai ENTENDU.|Il dit qu’il a entendu.'], after: { 3: ['Lui aussi, il avait un frère.'] } });
RH.duet('DEREK, GENTILS', 'KEITH, ÇA VA', { id: 'b_sorters', in: 'ue', 0: ['Gentil ?|« Je l’adore. Tu l’as trouvé où ? »|Gentil. Oh, TRÈS gentil.'], 2: ['C’est l’écriture de sa mère.|Ne la lis pas tout haut.|Ça dit juste « pour rien ».'], after: { 3: ['Il a vu le sac ?'], 4: ['Laisse. Il voudra l’avoir appris tout seul.'] } });

// ---- which pool. Nothing for the town up top: that's js/voices/
const SET = { cairo: 'egypt egtomb egshow', nothing: 'desert studio nvunder nvdeep', edge: 'ice hollow edweather edcoast edsea', sea: 'sea seship atlantis', woods: 'loch grove wdtwin', forty: 'forty bunker c4elm', mud: 'mdfair mdarch', rooms: 'rmback', point: 'point ptship', ring: 'rgring rgfarm rgmid', hunt: 'hngame hnfar hnrug', marks: 'mkstones mkheads mktower mklines mkpeak mklady', dens: 'street airport office lab server wave metro clock mall lobby dig crypt mdgrand', ward: 'ward', nick: 'nick' }, IN = {};
for (const k in SET) for (const s of SET[k].split(' ')) IN[s] = k;
const AGE = { a1707: 1, a1887: 1, a1999: 1 }, ROBOT = /^rb/, KID = /kid|child|girl|boy/, DUMB = /goat|cow$|horse|dummy|cat$|dog|fish$|duck|pigeon|scare|mtsca|legs|swan|wolf|deer/;
function spot(n) {
  const W = RH.W, who = String(n && n.who || ''), age = W.def && W.def.age; if (ROBOT.test(who)) return RH.future && !RH.future(W) ? 'nights' : 'bot'; if (AGE[age]) return age;
  if (AGE[W.id]) return W.id; if (/^a2207/.test(W.id)) return !n || n.tw === 'ducts' ? 'ducts' : null; if (W.id === 'under') return n && n.tw ? PO[n.tw] ? n.tw : null : 'metro'; if (W.id === 'city') return n && n.tw === 'isle' ? 'isle' : null; return IN[W.def && W.def.set] || null;
}
// the next line of a pool, in the order they're written (some answer the one before). Each is heard once in a game, then it's back to their own words
const next = (p, k) => { const m = FAR().m; for (let i = k, n = 0; i >= 0 && n < 2; i--) { const l = PO[p][i]; if (!l) continue; n++; for (const q of l) { const h = hash(typeof q === 'string' ? q : q.l); if (!m[h]) { m[h] = 1; return q; } } } return null; };
const hash = (t) => { let h = 7; for (let i = 0; i < t.length; i++) h = h * 31 + t.charCodeAt(i) >>> 0; return h.toString(36); };

// ---- what's happened to you
const when = (c) => c === 'odd' ? !!(RH.times && RH.times.odd && RH.times.odd()) : c === 'y4' ? ['a1707', 'a1887', 'a1999', 'a2207'].every(a => ((S().ti || {}).seen || {})[a]) : V.is(c, [6, 0]);
const memory = (n, k) => { const m = FAR().m, id = AGE[spot(n)] ? spot(n) : RH.W.id; if (n.fq || (S().far.q = (S().far.q || 0) + 1) % 3) return null; n.fq = 1; for (const [c, a, b, l, w] of ME) { if (k < a || k > b || w === 'past' && !AGE[id] || w === 'out' && !AGE[id] && id !== 'city') continue; const h = hash(l); if (!m[h] && when(c)) { m[h] = 1; return l; } } return null; };

// ---- was that only talk? Watch them say it once
let obs = null; const chat0 = RH.chat, ask0 = RH.ui.ask;
RH.chat = (l, ...a) => { if (obs && Array.isArray(l)) { obs.n++; const q = l.find(s => s[0] && !/^(YOU|TOI)$/.test(s[0])); if (q) obs.who ||= q[0]; } return chat0(l, ...a); };
RH.ui.ask = function (...a) { if (obs) obs.ask = 1; return ask0.apply(this, a); };
const jobs = () => JSON.stringify(S().jobs || 0), key = (n, p) => hash(p + (n.tw || '') + (n.name || n.who || '') + (n.name ? '' : Math.round(n.x) + ',' + Math.round(n.z)));
const busy = (n) => { if (V.hot()) return true; const A = RH.jobs, j = A && A.active && A.active(); if (n.job && A && !A.done(n.job)) return true; if (typeof n.fresh === 'function' ? n.fresh() : n.fresh) return true; return !!(j && A.task(RH.W)); };
// somebody of ours who's said all they had at this stage: one good line's no good three times. From then on they're like anybody else there
const done = (n, v, k) => {
  const s = (S().vo || {})[v.id]; if (!/^b_/.test(v.id) || !s) return false; if (v.if && !(s[4] & 1) && V.is(v.if[0][0], s)) { if (n.vk > 0) n.vt = undefined; return false; } // the end of a thread doesn't wait for you to go away and come back
  if (s[3] !== k) return false; let l = null; for (let i = k; i >= 0 && !l; i--) l = v[i]; return !l || s[2] >= l.length;
};
// what they'd say this time: null for their own words
const turn = (n) => {
  if (!n || n.cop || n.quiet || !n.talk) return null; const k = RH.known(), v = V.of(n); if (v && !done(n, v, k)) return null; const p = spot(n); if (!p || !PO[p] || n.who && DUMB.test(n.who) && !KID.test(n.who)) return null; if (busy(n)) return null;
  const P = FAR().p, id = n.fk ||= key(n, p); if (P[id] === 2) return null; const small = KID.test(String(n.who)) && p !== 'bot' && p !== 'nights'; n.fv = (n.fv ?? -1) + 1; if (n.first) return null;
  // C.folk are only ever talk
  const known = n.plain || v || P[id] === 1;
  if (!known && (k < 3 || n.fv)) return { watch: id }; const mine = k < 2 ? n.fv % 2 === 1 : k < 4 ? n.fv % 2 === 0 : n.fv % 3 !== 2; if (!mine) return null;
  const q = !small && p !== 'bot' && p !== 'nights' && memory(n, k); if (q) return { q }; const l = next(small ? 'kid' : p, k); return l ? { q: l } : null;
};
// ours or their own: js/voices.js isn't to add the town's
const talk0 = RH.talk, bare = (n) => { const a = n.plain, b = n.vo; n.plain = 0; n.vo = null; try { return talk0(n); } finally { n.plain = a; n.vo = b; } };
RH.talk = async (n) => {
  if (RH.locked) return talk0(n); let t = null; try { t = turn(n); } catch (e) { console.warn('voices2', e); } if (!t) { if (!n || !spot(n)) return talk0(n); const v = V.of(n), k = RH.known(); return v ? done(n, v, k) ? bare(n) : talk0(n) : n.plain ? bare(n) : talk0(n); }
  if (t.watch) { const o = obs = { n: 0 }, j = jobs(), id = RH.W.id; try { return await talk0(n); } finally { if (obs === o) obs = null; if (o.n || o.ask) { const ok = o.n === 1 && !o.ask && o.who && jobs() === j && RH.W.id === id; FAR().p[t.watch] = ok ? 1 : 2; if (ok) n.fs = o.who; } } }
  const o = n.talk, w = async () => { n.talk = o; await V.speak(t.q, n.name || n.fs || ''); }; n.talk = w; try { return await bare(n); } finally { if (n.talk === w) n.talk = o; }
};
RH.far = { spot, turn, T, J, PO, ME, SET };
})();
